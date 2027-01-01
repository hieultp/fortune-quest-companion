import {
  CHANCE_CARDS,
  CITIES,
  EVENT_CARDS,
  FLAG_COLORS,
  ITEM_CARDS,
  RENT_LEVEL_LABELS,
  RULES_SECTIONS,
  STARTING_CASH
} from "./data.js";
import {
  addCustomQuestion,
  answerQuestion,
  applyEveryoneTransfer,
  applySplit,
  applyTransfer,
  BANK,
  clearCurrentQuestion,
  createRoom,
  declareBankruptcy,
  deleteCustomQuestion,
  drawQuestion,
  generateRoomCode,
  getEffectiveRent,
  getPlayer,
  getQuestionPool,
  placeBid,
  resetQAHistory,
  sanitizeRoomCode,
  setActiveEvent,
  settleAuction,
  startAuction,
  toggleOfficialQA,
  undoLastLedgerEntry
} from "./engine.js";
import { isFirebaseConfigured } from "../firebase-config.js";
import { renderQrInto } from "./qr.js";
import {
  clearSession,
  createRoomInStore,
  fetchRoom,
  getSyncMode,
  loadSession,
  mutateRoom,
  saveSession,
  subscribeRoom
} from "./store.js";

const COLOR_BY_ID = Object.fromEntries(FLAG_COLORS.map((c) => [c.id, c]));
const EVENT_BY_ID = Object.fromEntries(EVENT_CARDS.map((e) => [e.id, e]));
const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]));

const appState = {
  room: null,
  roomCode: "",
  myPlayerId: "", // "" = Banker / Shared Screen, or "p1".."p4"
  forceLocal: false,
  syncStatus: "local", // "online" | "offline" | "local"
  tab: "bank",
  muted: false,
  rulesSearch: "",
  qaReaderMode: false,
  unsub: null,
  lastBalance: null
};

// --- Tiny Web Audio chime (zero audio files) ---
let audioCtx = null;
function playChime(kind = "coin") {
  if (appState.muted) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (kind === "coin") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.29);
    } else if (kind === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.2);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch { /* ignore autoplay restrictions */ }
}

// --- Safe HTML escaping & UI helpers ---
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtMoney(n) {
  return `$${Number(n || 0).toLocaleString()}`;
}

function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

let toastTimer = null;
function showToast(msg, tone = "") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = `toast ${tone}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3000);
}

function getRoomUrl(code) {
  const url = new URL(window.location.href);
  url.search = `?room=${encodeURIComponent(code)}`;
  url.hash = "";
  return url.toString();
}

function activePlayerOrFirst() {
  if (!appState.room) return "";
  if (appState.myPlayerId) {
    const me = getPlayer(appState.room, appState.myPlayerId);
    if (me && !me.bankrupt) return me.id;
  }
  const first = appState.room.players.find((p) => !p.bankrupt);
  return first ? first.id : "";
}

// --- Modal Sheet ---
function openModal(title, bodyHtml, onMount) {
  const backdrop = document.getElementById("modal-backdrop");
  const sheet = document.getElementById("modal-sheet");
  sheet.innerHTML = `
    <div class="modal-head">
      <h2>${esc(title)}</h2>
      <button type="button" class="close-btn" id="modal-close" aria-label="Close">×</button>
    </div>
    <div id="modal-body">${bodyHtml}</div>
  `;
  backdrop.classList.remove("hidden");
  sheet.querySelector("#modal-close").onclick = closeModal;
  backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };
  onMount?.(sheet.querySelector("#modal-body"));
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.add("hidden");
}

// --- Store Mutation Helper ---
async function runMutation(updater, successMsg = "") {
  try {
    const next = await mutateRoom(appState.roomCode, updater, { forceLocal: appState.forceLocal });
    appState.room = next;
    render();
    if (successMsg) showToast(successMsg, "success");
    return next;
  } catch (err) {
    showToast(err.message || "Action failed.", "error");
    return null;
  }
}

// --- Room Connection Lifecycle ---
async function enterRoom(code, myPlayerId = "", forceLocal = false) {
  if (appState.unsub) {
    appState.unsub();
    appState.unsub = null;
  }
  appState.roomCode = code;
  appState.myPlayerId = myPlayerId;
  appState.forceLocal = forceLocal;
  appState.lastBalance = null;

  const url = new URL(window.location.href);
  url.searchParams.set("room", code);
  window.history.replaceState({}, "", url.toString());

  saveSession({ code, myPlayerId, forceLocal });

  appState.unsub = await subscribeRoom(code, {
    forceLocal,
    onStatus: (status) => {
      appState.syncStatus = status;
      renderTopbar();
    },
    onData: (room) => {
      if (!room) {
        showToast("Room not found.", "error");
        leaveRoom();
        return;
      }
      // Play a pleasant chime when *your* balance increases from another phone!
      if (appState.myPlayerId) {
        const me = getPlayer(room, appState.myPlayerId);
        if (me && appState.lastBalance !== null && me.balance > appState.lastBalance) {
          playChime("coin");
        }
        appState.lastBalance = me ? me.balance : null;
      }
      appState.room = room;
      render();
    },
    onError: (err) => {
      showToast(`Sync error: ${err.message}`, "error");
    }
  });
}

function leaveRoom() {
  if (appState.unsub) appState.unsub();
  appState.unsub = null;
  appState.room = null;
  appState.roomCode = "";
  appState.myPlayerId = "";
  appState.lastBalance = null;
  clearSession();
  const url = new URL(window.location.href);
  url.searchParams.delete("room");
  window.history.replaceState({}, "", url.toString());
  render();
}

// --- Render Topbar & Event Banner ---
function renderTopbar() {
  const topbar = document.getElementById("topbar");
  const banner = document.getElementById("event-banner");
  const nav = document.getElementById("bottom-nav");

  if (!appState.room) {
    topbar.classList.add("hidden");
    banner.classList.add("hidden");
    nav.classList.add("hidden");
    return;
  }

  topbar.classList.remove("hidden");
  banner.classList.remove("hidden");
  nav.classList.remove("hidden");

  const me = appState.myPlayerId ? getPlayer(appState.room, appState.myPlayerId) : null;
  const meLabel = me ? me.name : "Banker";
  const dotCls = appState.syncStatus === "online" ? "" : appState.syncStatus;

  topbar.innerHTML = `
    <div class="topbar-left">
      <button type="button" class="room-chip" id="btn-show-qr" title="Show room QR code">
        <span class="status-dot ${esc(dotCls)}"></span>
        <span>${esc(appState.room.code)}</span>
        <span style="opacity:0.8;font-size:11px;">QR</span>
      </button>
    </div>
    <div class="topbar-right">
      <button type="button" class="icon-btn" id="btn-switch-me">${esc(meLabel)} ▾</button>
      <button type="button" class="icon-btn" id="btn-mute" title="Toggle sound">${appState.muted ? "🔇" : "🔊"}</button>
      <button type="button" class="icon-btn" id="btn-leave" title="Leave room">Exit</button>
    </div>
  `;

  topbar.querySelector("#btn-show-qr").onclick = openQrModal;
  topbar.querySelector("#btn-switch-me").onclick = openIdentityModal;
  topbar.querySelector("#btn-mute").onclick = () => {
    appState.muted = !appState.muted;
    renderTopbar();
  };
  topbar.querySelector("#btn-leave").onclick = () => {
    openModal("Leave Room?", `
      <p style="margin-top:0;color:var(--muted);">Your balances stay saved in room <strong>${esc(appState.room.code)}</strong>. You can rejoin anytime with the room code.</p>
      <div class="row">
        <button type="button" class="btn btn-ghost" id="stay-btn">Cancel</button>
        <button type="button" class="btn btn-danger" id="confirm-leave-btn">Leave Room</button>
      </div>
    `, (body) => {
      body.querySelector("#stay-btn").onclick = closeModal;
      body.querySelector("#confirm-leave-btn").onclick = () => { closeModal(); leaveRoom(); };
    });
  };

  const ev = EVENT_BY_ID[appState.room.activeEventId];
  if (ev) {
    banner.className = "event-banner";
    banner.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;min-width:0;">
        <span class="event-tag">Event</span>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          <strong>${esc(ev.name)}:</strong> ${esc(ev.text)}
        </span>
      </div>
      <span style="font-size:12px;font-weight:800;color:#8c5a10;flex-shrink:0;">Change</span>
    `;
  } else {
    banner.className = "event-banner empty";
    banner.innerHTML = `
      <span>No active Event card</span>
      <span style="font-size:12px;font-weight:800;color:var(--rust);">+ Set Event</span>
    `;
  }
  banner.onclick = openEventModal;

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === appState.tab);
  });
}

// --- Lobby Screen ---
function renderLobby(main) {
  main.classList.add("lobby-main");
  const cloudReady = isFirebaseConfigured();
  const prev = loadSession();
  const urlCode = sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));

  main.innerHTML = `
    <div class="hero">
      <span class="hero-kicker">EGM01 Companion</span>
      <h1>FORTUNE QUEST</h1>
      <p>Digital Bank, Rent &amp; Auction Helper, and 116+ Landmark Q&amp;A Trivia — built for the tabletop.</p>
    </div>

    <div class="mode-banner ${cloudReady ? "cloud" : ""}">
      ${cloudReady
        ? "<strong>Multi-Phone Cloud Sync Ready:</strong> Create a room and have friends scan the QR code on iPhone or Android."
        : "<strong>Local / Demo Mode Active:</strong> Works right away on this device (and across browser tabs). Paste your free Firebase Realtime DB config into <code>firebase-config.js</code> to sync across separate phones — see <code>README.md</code>."
      }
    </div>

    ${prev && prev.code ? `
      <div class="panel">
        <div class="panel-title">Resume Last Game</div>
        <button type="button" class="btn btn-teal btn-full" id="btn-rejoin">
          Rejoin Room ${esc(prev.code)}
        </button>
      </div>
    ` : ""}

    <div class="panel">
      <div class="panel-title">Join an Existing Room</div>
      <div class="row">
        <input type="text" id="join-code" placeholder="Room code (e.g. K7MP)" maxlength="8" value="${esc(urlCode)}" style="text-transform:uppercase;font-weight:800;letter-spacing:0.08em;" />
        <button type="button" class="btn btn-primary" id="btn-join" style="flex:0 0 88px;">Join</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>Create New Room</span>
        <span style="font-size:12px;color:var(--muted);text-transform:none;">Starts at $${STARTING_CASH.toLocaleString()} each</span>
      </div>
      <div class="count-pills" id="player-count-pills">
        <button type="button" class="pill-btn" data-count="2">2 Players</button>
        <button type="button" class="pill-btn" data-count="3">3 Players</button>
        <button type="button" class="pill-btn active" data-count="4">4 Players</button>
      </div>
      <div id="setup-players"></div>
      <button type="button" class="btn btn-primary btn-full" id="btn-create" style="margin-top:6px;">
        Start Room &amp; Show QR Code
      </button>
    </div>
  `;

  let playerCount = 4;
  const names = ["Player 1", "Player 2", "Player 3", "Player 4"];
  const colors = ["red", "yellow", "blue", "green"];

  function drawPlayerInputs() {
    const host = main.querySelector("#setup-players");
    host.innerHTML = Array.from({ length: playerCount }, (_, i) => {
      const c = COLOR_BY_ID[colors[i]];
      return `
        <div class="setup-player">
          <span class="color-badge" style="background:${c.hex};" title="${c.label} flag"></span>
          <input type="text" class="setup-name" data-idx="${i}" value="${esc(names[i])}" maxlength="24" placeholder="Player ${i + 1} (${c.label})" />
        </div>
      `;
    }).join("");
    host.querySelectorAll(".setup-name").forEach((inp) => {
      inp.oninput = () => { names[Number(inp.dataset.idx)] = inp.value; };
    });
  }
  drawPlayerInputs();

  main.querySelectorAll("#player-count-pills .pill-btn").forEach((btn) => {
    btn.onclick = () => {
      playerCount = Number(btn.dataset.count);
      main.querySelectorAll("#player-count-pills .pill-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      drawPlayerInputs();
    };
  });

  if (prev && prev.code) {
    main.querySelector("#btn-rejoin").onclick = async () => {
      const found = await fetchRoom(prev.code, { forceLocal: prev.forceLocal });
      if (!found) {
        showToast(`Room ${prev.code} was not found.`, "error");
        clearSession();
        render();
        return;
      }
      await enterRoom(prev.code, prev.myPlayerId || "", Boolean(prev.forceLocal));
    };
  }

  async function doJoin(rawCode) {
    const code = sanitizeRoomCode(rawCode);
    if (code.length < 4) {
      showToast("Enter a 4-letter room code.", "error");
      return;
    }
    try {
      const found = await fetchRoom(code);
      if (!found) {
        showToast(`Room "${code}" not found.`, "error");
        return;
      }
      await enterRoom(code, "", getSyncMode() === "local");
      openIdentityModal();
    } catch (err) {
      showToast(err.message || "Could not join room.", "error");
    }
  }

  main.querySelector("#btn-join").onclick = () => doJoin(main.querySelector("#join-code").value);

  main.querySelector("#btn-create").onclick = async () => {
    try {
      const specs = Array.from({ length: playerCount }, (_, i) => ({
        name: names[i].trim() || `Player ${i + 1}`,
        color: colors[i]
      }));
      const code = generateRoomCode();
      const room = createRoom(code, specs);
      const res = await createRoomInStore(room);
      await enterRoom(code, "p1", res.mode === "local");
      openQrModal();
    } catch (err) {
      showToast(err.message || "Could not create room.", "error");
    }
  };

  // Room URL param is handled once on boot below, not inside renderLobby.
}

// --- Tab 1: Bank ---
function renderBankTab(main) {
  const room = appState.room;
  const meId = activePlayerOrFirst();
  const me = getPlayer(room, meId);

  main.innerHTML = `
    <div class="players-grid" id="players-grid">
      ${room.players.map((p) => {
        const col = COLOR_BY_ID[p.color] || COLOR_BY_ID.red;
        const isMe = p.id === appState.myPlayerId;
        return `
          <button type="button" class="player-card ${isMe ? "is-me" : ""} ${p.bankrupt ? "bankrupt" : ""}" data-pid="${esc(p.id)}" style="border-color:${col.hex};">
            <div class="player-head">
              <span class="player-name">
                <span class="flag-dot" style="background:${col.hex};"></span>
                ${esc(p.name)}
              </span>
              ${p.bankrupt ? `<span class="bankrupt-tag">Out</span>` : (isMe ? `<span class="you-tag">You</span>` : "")}
            </div>
            <div class="player-balance">${fmtMoney(p.balance)}</div>
            <div class="player-sub">${p.bankrupt ? "Bankrupt" : (isMe ? "Tap to pay Bank / receive" : "Tap to pay or request")}</div>
          </button>
        `;
      }).join("")}
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>Quick Actions (${esc(me ? me.name : "Bank")})</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-custom-tx">Custom Transfer</button>
      </div>
      <div class="quick-grid">
        <button type="button" class="quick-btn pos" data-q="go"><strong>Pass GO</strong><span>+$200</span></button>
        <button type="button" class="quick-btn neg" data-q="shop"><strong>Shop</strong><span>-$100</span></button>
        <button type="button" class="quick-btn neg" data-q="airport"><strong>Airport</strong><span>-$150</span></button>
        <button type="button" class="quick-btn neg" data-q="jail"><strong>Prison</strong><span>-$50</span></button>
      </div>
      <div class="chip-wrap">
        <button type="button" class="chip" id="btn-card-split">⇄ Split Money</button>
        <button type="button" class="chip" id="btn-card-dividend">Dividend +$50 ea</button>
        <button type="button" class="chip" id="btn-card-bigbuyer">Big Buyer -$50 ea</button>
        <button type="button" class="chip" id="btn-card-robin">Robin Hood +$200</button>
        <button type="button" class="chip" id="btn-card-aid">Aid Poor -$200</button>
        <button type="button" class="chip" id="btn-card-backtax">Back Tax ($50×)</button>
        <button type="button" class="chip" id="btn-card-spin10">Spin × $10</button>
        <button type="button" class="chip" id="btn-bankrupt" style="color:#9c2b1c;">Bankruptcy</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>Recent Activity</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-undo">↶ Undo Last</button>
      </div>
      <ul class="ledger-list">
        ${room.ledger.slice(0, 15).map((e) => `
          <li class="ledger-item ${e.undone ? "undone" : ""}">
            <span>${esc(e.label)}</span>
            <span class="ledger-time">${fmtTime(e.ts)}</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `;

  main.querySelectorAll(".player-card").forEach((card) => {
    card.onclick = () => {
      const targetId = card.dataset.pid;
      const from = meId && meId !== targetId ? meId : targetId;
      const to = meId && meId !== targetId ? targetId : BANK;
      openTransferModal({ from, to });
    };
  });

  main.querySelector("#btn-custom-tx").onclick = () =>
    openTransferModal({ from: meId || BANK, to: BANK });

  main.querySelectorAll(".quick-btn").forEach((btn) => {
    btn.onclick = async () => {
      if (!meId) return showToast("No active player.", "error");
      const kind = btn.dataset.q;
      if (kind === "go") {
        await runMutation(
          (r) => applyTransfer(r, { from: BANK, to: meId, amount: 200, note: "Passed GO" }),
          "+$200 for GO — remember to draw 1 Item card!"
        );
      } else if (kind === "shop") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 100, note: "Shop card draw" }),
          "Paid $100 at Shop — draw 1 card of your choice."
        );
      } else if (kind === "airport") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 150, note: "Airport flight" }),
          "Paid $150 at Airport — direct flight (no GO bonus)."
        );
      } else if (kind === "jail") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 50, note: "Prison fine" }),
          "Paid $50 Prison fine — released!"
        );
      }
    };
  });

  main.querySelector("#btn-card-split").onclick = openSplitModal;
  main.querySelector("#btn-card-dividend").onclick = () => openEveryoneModal("collect", 50, "Dividend");
  main.querySelector("#btn-card-bigbuyer").onclick = () => openEveryoneModal("pay", 50, "Big Buyer");
  main.querySelector("#btn-card-robin").onclick = () => openExtremeTransferModal("richest");
  main.querySelector("#btn-card-aid").onclick = () => openExtremeTransferModal("poorest");
  main.querySelector("#btn-card-backtax").onclick = openBackTaxModal;
  main.querySelector("#btn-card-spin10").onclick = openSpin10Modal;
  main.querySelector("#btn-bankrupt").onclick = openBankruptcyModal;
  main.querySelector("#btn-undo").onclick = () =>
    runMutation((r) => undoLastLedgerEntry(r), "Undid last transaction.");
}

// --- Tab 2: Expanded Q&A Trivia ---
function renderQATab(main) {
  const room = appState.room;
  const pool = getQuestionPool(room);
  const askedSet = new Set(room.qa.askedIds);
  const remaining = pool.filter((q) => !askedSet.has(q.id)).length;
  const cur = room.qa.current;
  const defaultResponder = activePlayerOrFirst();

  main.innerHTML = `
    <div class="panel">
      <div class="panel-title">
        <span>Landmark Trivia Deck</span>
        <span style="font-size:12px;color:var(--qa);">${remaining} / ${pool.length} fresh</span>
      </div>
      <div class="row" style="margin-bottom:10px;">
        <div>
          <label class="field-label" style="margin-top:0;">Answering Player (+$100 if right)</label>
          <select id="qa-player">
            ${room.players.filter((p) => !p.bankrupt).map((p) => `
              <option value="${esc(p.id)}" ${p.id === (cur?.playerId || defaultResponder) ? "selected" : ""}>${esc(p.name)}</option>
            `).join("")}
            <option value="">Practice only (no payout)</option>
          </select>
        </div>
      </div>
      <button type="button" class="btn btn-qa btn-full" id="btn-draw-qa">
        ${cur && !cur.answered ? "Skip & Draw Another Card" : "Draw New Q&A Card"}
      </button>
      <div class="row" style="margin-top:8px;">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-official">
          ${room.qa.includeOfficial ? "✓ Official 16 Included" : "Official 16 Hidden"}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-custom-qa">
          + Custom (${room.qa.customQuestions.length})
        </button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-qa">Reset</button>
      </div>
    </div>

    ${cur ? `
      <div class="qa-card">
        <div class="qa-meta">
          <span><strong>${esc(cur.city)}</strong> · ${esc(cur.landmark)}</span>
          <span class="qa-badge">${cur.official ? "Official" : (cur.id.startsWith("cst-") ? "Custom" : "Expanded")}</span>
        </div>
        <p class="qa-question">${esc(cur.q)}</p>
        ${["A", "B"].map((letter) => {
          const text = letter === "A" ? cur.a : cur.b;
          let cls = "";
          if (cur.answered) {
            if (letter === cur.ans) cls = "correct";
            else if (letter === cur.chosen) cls = "wrong";
          }
          return `
            <button type="button" class="qa-opt ${cls}" data-choice="${letter}" ${cur.answered ? "disabled" : ""}>
              <span class="opt-letter">${letter}</span>
              <span>${esc(text)}</span>
            </button>
          `;
        }).join("")}

        ${cur.answered ? `
          <div class="qa-fact">
            <strong>${cur.correct ? "Correct! +$100 awarded." : `Incorrect — Answer was ${cur.ans}. No penalty!`}</strong>
            ${cur.fact ? `<div style="margin-top:4px;opacity:0.95;">${esc(cur.fact)}</div>` : ""}
          </div>
          <div class="row" style="margin-top:10px;">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-qa-done" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.35);">Dismiss</button>
            <button type="button" class="btn btn-teal btn-sm" id="btn-qa-next">Draw Next Card</button>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px;opacity:0.9;">
            <span>Correct = +$100 · Wrong = $0 penalty</span>
            <button type="button" id="btn-reader-peek" style="background:none;border:none;color:#fff;text-decoration:underline;cursor:pointer;font-size:12px;font-weight:700;">
              ${appState.qaReaderMode ? `Answer: ${cur.ans} (hide)` : "Reader peek"}
            </button>
          </div>
        `}
      </div>
    ` : `
      <div class="panel" style="text-align:center;color:var(--muted);padding:24px 14px;">
        <div style="font-size:28px;font-weight:900;color:var(--qa);margin-bottom:4px;">?</div>
        Land on a <strong>Q&amp;A</strong> square or draw <strong>Quiz Day</strong>? Tap <strong>Draw New Q&amp;A Card</strong> above.
      </div>
    `}
  `;

  const getSelectedResponder = () => main.querySelector("#qa-player").value;

  main.querySelector("#btn-draw-qa").onclick = async () => {
    appState.qaReaderMode = false;
    const next = await runMutation((r) => drawQuestion(r, { playerId: getSelectedResponder() }));
    if (next?.qa.current?.deckReset) {
      showToast("All questions seen — deck reshuffled!", "success");
    }
  };

  main.querySelector("#btn-toggle-official").onclick = () =>
    runMutation((r) => toggleOfficialQA(r, !r.qa.includeOfficial));

  main.querySelector("#btn-custom-qa").onclick = openCustomQAModal;

  main.querySelector("#btn-reset-qa").onclick = () =>
    runMutation((r) => resetQAHistory(r), "Q&A history reset — all questions available again.");

  if (cur && !cur.answered) {
    main.querySelectorAll(".qa-opt").forEach((btn) => {
      btn.onclick = async () => {
        const choice = btn.dataset.choice;
        const pid = getSelectedResponder();
        const next = await runMutation((r) => answerQuestion(r, { choice, playerId: pid }));
        if (next?.qa.current?.correct) {
          playChime("coin");
        } else {
          playChime("wrong");
        }
      };
    });
    main.querySelector("#btn-reader-peek").onclick = () => {
      appState.qaReaderMode = !appState.qaReaderMode;
      render();
    };
  } else if (cur && cur.answered) {
    main.querySelector("#btn-qa-done").onclick = () =>
      runMutation((r) => clearCurrentQuestion(r));
    main.querySelector("#btn-qa-next").onclick = () => {
      appState.qaReaderMode = false;
      runMutation((r) => drawQuestion(r, { playerId: getSelectedResponder() }));
    };
  }
}

// --- Tab 3: Cities, Rent Calculator & Live 50% Auction ---
function renderCitiesTab(main) {
  const room = appState.room;
  const auction = room.auction;
  const ev = EVENT_BY_ID[room.activeEventId];
  const rentDelta = ev ? ev.rentDelta : 0;

  let auctionHtml = "";
  if (auction) {
    const city = CITY_BY_ID[auction.cityId];
    const leader = auction.bidderId ? getPlayer(room, auction.bidderId) : null;
    const minBid = auction.currentBid === 0 ? auction.startPrice : auction.currentBid + 1;
    auctionHtml = `
      <div class="auction-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;opacity:0.9;">Live 50% Auction</span>
          <span style="font-size:12px;font-weight:700;">Start: ${fmtMoney(auction.startPrice)}</span>
        </div>
        <div style="font-size:19px;font-weight:900;margin-bottom:4px;">${esc(city.name)} <span style="font-size:13px;font-weight:600;opacity:0.9;">(${esc(city.landmark)})</span></div>
        <div style="font-size:14px;margin-bottom:10px;">
          ${leader ? `High bid: <strong>${fmtMoney(auction.currentBid)}</strong> by <strong>${esc(leader.name)}</strong>` : `No bids yet — opens at <strong>${fmtMoney(auction.startPrice)}</strong>`}
        </div>
        <div class="row" style="margin-bottom:8px;">
          <select id="auc-bidder" style="padding:8px;font-size:13.5px;">
            ${room.players.filter((p) => !p.bankrupt).map((p) => `
              <option value="${esc(p.id)}" ${p.id === activePlayerOrFirst() ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>
            `).join("")}
          </select>
          <input type="number" id="auc-amt" value="${minBid}" min="${minBid}" step="1" style="flex:0 0 98px;padding:8px;font-size:14px;font-weight:800;" />
        </div>
        <div class="chip-wrap" style="margin-bottom:10px;">
          <button type="button" class="chip auc-bump" data-add="1">+$1</button>
          <button type="button" class="chip auc-bump" data-add="10">+$10</button>
          <button type="button" class="chip auc-bump" data-add="25">+$25</button>
          <button type="button" class="chip auc-bump" data-add="50">+$50</button>
          <button type="button" class="chip" id="btn-place-bid" style="background:#fff;color:#175749;font-weight:900;">Place Bid</button>
        </div>
        <div class="row">
          <button type="button" class="btn btn-sm" id="btn-auc-cancel" style="background:rgba(255,255,255,0.2);color:#fff;">No Bids (Bank)</button>
          <button type="button" class="btn btn-sm" id="btn-auc-win" style="background:#f5d276;color:#231f1c;" ${leader ? "" : "disabled"}>Award to Winner</button>
        </div>
      </div>
    `;
  }

  main.innerHTML = `
    ${auctionHtml}
    ${rentDelta !== 0 ? `
      <div class="mode-banner" style="margin-bottom:10px;">
        <strong>${esc(ev.name)} active:</strong> City rent tiers below automatically include <strong>${rentDelta > 0 ? `+$${rentDelta}` : `-$${Math.abs(rentDelta)}`}</strong>.
      </div>
    ` : ""}
    <div class="cities-grid">
      ${CITIES.map((c) => `
        <button type="button" class="city-card" data-cid="${esc(c.id)}">
          <div class="city-card-head" style="background:${c.hex};">
            <span>${esc(c.name)}</span>
            <span>${fmtMoney(c.price)}</span>
          </div>
          <div class="city-card-body">
            <div>${esc(c.landmark)}</div>
            <div style="margin-top:3px;">Rent <strong>${fmtMoney(c.rent[0])}</strong> · Lmk <strong>${fmtMoney(c.rent[4])}</strong></div>
          </div>
        </button>
      `).join("")}
    </div>
  `;

  if (auction) {
    const amtInput = main.querySelector("#auc-amt");
    main.querySelectorAll(".auc-bump").forEach((b) => {
      b.onclick = () => {
        const base = auction.currentBid === 0 ? auction.startPrice : auction.currentBid;
        amtInput.value = String(Math.max(Number(amtInput.value) || base, base) + Number(b.dataset.add));
      };
    });
    main.querySelector("#btn-place-bid").onclick = () => {
      const bidderId = main.querySelector("#auc-bidder").value;
      const amount = Number(amtInput.value);
      runMutation((r) => placeBid(r, { bidderId, amount }), "Bid placed!");
    };
    main.querySelector("#btn-auc-cancel").onclick = () =>
      runMutation((r) => settleAuction(r, { cancel: true }), "Auction ended — deed remains with Bank.");
    main.querySelector("#btn-auc-win").onclick = () =>
      runMutation((r) => settleAuction(r, { cancel: false }), "Auction settled!");
  }

  main.querySelectorAll(".city-card").forEach((btn) => {
    btn.onclick = () => openCityModal(btn.dataset.cid);
  });
}

// --- Tab 4: Pocket Rules & Card Search ---
function renderRulesTab(main) {
  const q = appState.rulesSearch.trim().toLowerCase();

  const matchRule = (sec) =>
    !q || sec.title.toLowerCase().includes(q) || sec.items.some((i) => i.toLowerCase().includes(q));
  const matchCard = (c) =>
    !q || c.name.toLowerCase().includes(q) || c.text.toLowerCase().includes(q);

  const filteredRules = RULES_SECTIONS.filter(matchRule);
  const filteredEvents = EVENT_CARDS.filter(matchCard);
  const filteredChance = CHANCE_CARDS.filter(matchCard);
  const filteredItems = ITEM_CARDS.filter(matchCard);

  main.innerHTML = `
    <div class="panel" style="padding:10px 12px;">
      <input type="text" id="rules-search" placeholder="Search rules or cards (e.g. Prison, Mortgage, Build, Split)…" value="${esc(appState.rulesSearch)}" />
    </div>

    ${filteredRules.map((sec, idx) => `
      <details class="rule-box" ${q || idx === 0 ? "open" : ""}>
        <summary>${esc(sec.title)}</summary>
        <ul>
          ${sec.items.map((item) => `<li>${esc(item)}</li>`).join("")}
        </ul>
      </details>
    `).join("")}

    ${filteredEvents.length ? `
      <details class="rule-box" ${q ? "open" : ""}>
        <summary>Event Cards (${filteredEvents.length} / 10)</summary>
        <ul>${filteredEvents.map((c) => `<li><strong>${esc(c.name)}:</strong> ${esc(c.text)}</li>`).join("")}</ul>
      </details>
    ` : ""}

    ${filteredChance.length ? `
      <details class="rule-box" ${q ? "open" : ""}>
        <summary>Chance Cards (${filteredChance.length} / 20)</summary>
        <ul>${filteredChance.map((c) => `<li><strong>${esc(c.name)}:</strong> ${esc(c.text)}</li>`).join("")}</ul>
      </details>
    ` : ""}

    ${filteredItems.length ? `
      <details class="rule-box" ${q ? "open" : ""}>
        <summary>Item Cards (${filteredItems.length} / 15 unique · 30 total)</summary>
        <ul>${filteredItems.map((c) => `<li><strong>${esc(c.name)}:</strong> ${esc(c.text)}</li>`).join("")}</ul>
      </details>
    ` : ""}
  `;

  const inp = main.querySelector("#rules-search");
  inp.oninput = () => {
    const pos = inp.selectionStart;
    appState.rulesSearch = inp.value;
    renderRulesTab(main);
    const nextInp = main.querySelector("#rules-search");
    nextInp.focus();
    nextInp.setSelectionRange(pos, pos);
  };
}

// --- Modals ---
function openQrModal() {
  const code = appState.room.code;
  const shareUrl = getRoomUrl(code);
  const isLocal = appState.forceLocal || !isFirebaseConfigured();

  openModal("Join Room", `
    <div class="qr-wrap">
      <div class="qr-box" id="qr-target"></div>
      <div class="code-big">${esc(code)}</div>
      ${isLocal ? `<div class="mode-banner" style="width:100%;margin:0;">Running in <strong>Local Mode</strong> — multi-phone sync unlocks once you add your free Firebase config in <code>firebase-config.js</code>.</div>` : ""}
      <button type="button" class="btn btn-primary btn-full" id="btn-copy-link">Copy Room Link</button>
    </div>
  `, (body) => {
    renderQrInto(body.querySelector("#qr-target"), shareUrl);
    body.querySelector("#btn-copy-link").onclick = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Room link copied!", "success");
      } catch {
        showToast(`Room code: ${code}`, "success");
      }
    };
  });
}

function openIdentityModal() {
  const room = appState.room;
  openModal("Who are you?", `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">Pick your flag color so quick buttons default to you.</p>
    <div style="display:grid;gap:8px;">
      ${room.players.map((p) => {
        const col = COLOR_BY_ID[p.color] || COLOR_BY_ID.red;
        return `
          <button type="button" class="btn btn-ghost btn-full id-pick" data-pid="${esc(p.id)}" style="justify-content:flex-start;border-left:5px solid ${col.hex};">
            <span class="flag-dot" style="background:${col.hex};"></span>
            <span>${esc(p.name)}</span>
            <span style="margin-left:auto;color:var(--muted);">${fmtMoney(p.balance)}</span>
          </button>
        `;
      }).join("")}
      <button type="button" class="btn btn-ghost btn-full id-pick" data-pid="">
        Banker / Shared Table Screen
      </button>
    </div>
  `, (body) => {
    body.querySelectorAll(".id-pick").forEach((btn) => {
      btn.onclick = () => {
        appState.myPlayerId = btn.dataset.pid;
        const me = appState.myPlayerId ? getPlayer(room, appState.myPlayerId) : null;
        appState.lastBalance = me ? me.balance : null;
        saveSession({ code: appState.roomCode, myPlayerId: appState.myPlayerId, forceLocal: appState.forceLocal });
        closeModal();
        render();
      };
    });
  });
}

function openEventModal() {
  const curId = appState.room.activeEventId;
  openModal("Active Event Card", `
    <p style="margin-top:0;font-size:13px;color:var(--muted);">Events remain face up until replaced by the next Event card.</p>
    <div style="display:grid;gap:7px;">
      <button type="button" class="btn btn-ghost btn-full ev-pick" data-ev="">Clear Active Event</button>
      ${EVENT_CARDS.map((e) => `
        <button type="button" class="rent-row ev-pick ${e.id === curId ? "selected" : ""}" data-ev="${esc(e.id)}" style="text-align:left;flex-direction:column;align-items:flex-start;">
          <strong>${esc(e.name)}</strong>
          <span style="font-size:12.5px;color:var(--muted);">${esc(e.text)}</span>
        </button>
      `).join("")}
    </div>
  `, (body) => {
    body.querySelectorAll(".ev-pick").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.ev;
        await runMutation((r) => setActiveEvent(r, id), id ? `Active Event: ${EVENT_BY_ID[id].name}` : "Cleared active event.");
        closeModal();
      };
    });
  });
}

function openTransferModal({ from, to, amount = "", note = "" }) {
  const room = appState.room;
  const partyOptions = (selected) => `
    <option value="${BANK}" ${selected === BANK ? "selected" : ""}>🏦 Bank</option>
    ${room.players.filter((p) => !p.bankrupt).map((p) => `
      <option value="${esc(p.id)}" ${selected === p.id ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>
    `).join("")}
  `;

  openModal("Money Transfer", `
    <div class="row" style="align-items:flex-end;">
      <div>
        <label class="field-label" style="margin-top:0;">From</label>
        <select id="tx-from">${partyOptions(from)}</select>
      </div>
      <button type="button" class="btn btn-ghost" id="tx-swap" style="flex:0 0 44px;padding:0;" title="Swap">⇄</button>
      <div>
        <label class="field-label" style="margin-top:0;">To</label>
        <select id="tx-to">${partyOptions(to)}</select>
      </div>
    </div>

    <label class="field-label">Amount ($)</label>
    <input type="number" id="tx-amount" inputmode="numeric" min="1" step="1" placeholder="0" value="${esc(amount)}" style="font-size:22px;font-weight:900;text-align:center;" />

    <div class="chip-wrap" style="margin:10px 0;">
      ${[10, 50, 100, 200, 500].map((v) => `<button type="button" class="chip add-amt" data-v="${v}">+$${v}</button>`).join("")}
      <button type="button" class="chip" id="tx-clear">Clear</button>
    </div>

    <label class="field-label">Note (optional)</label>
    <input type="text" id="tx-note" maxlength="60" placeholder="e.g. Trade, Rent, Tax Check" value="${esc(note)}" />

    <button type="button" class="btn btn-primary btn-full" id="tx-send" style="margin-top:12px;">Send Money</button>
  `, (body) => {
    const fromSel = body.querySelector("#tx-from");
    const toSel = body.querySelector("#tx-to");
    const amtInp = body.querySelector("#tx-amount");
    const noteInp = body.querySelector("#tx-note");

    body.querySelector("#tx-swap").onclick = () => {
      const tmp = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = tmp;
    };
    body.querySelectorAll(".add-amt").forEach((c) => {
      c.onclick = () => { amtInp.value = String((Number(amtInp.value) || 0) + Number(c.dataset.v)); };
    });
    body.querySelector("#tx-clear").onclick = () => { amtInp.value = ""; };
    body.querySelector("#tx-send").onclick = async () => {
      const res = await runMutation(
        (r) => applyTransfer(r, { from: fromSel.value, to: toSel.value, amount: Number(amtInp.value), note: noteInp.value }),
        "Transfer complete!"
      );
      if (res) {
        playChime("coin");
        closeModal();
      }
    };
  });
}

function openSplitModal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  if (active.length < 2) return showToast("Need at least 2 active players.", "error");
  const meId = activePlayerOrFirst();
  const other = active.find((p) => p.id !== meId) || active[1];

  openModal("Item Card: Split Money", `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">Combine two players' money and split the total evenly.</p>
    <div class="row">
      <div>
        <label class="field-label" style="margin-top:0;">Player A (Card User)</label>
        <select id="sp-a">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
      </div>
      <div>
        <label class="field-label" style="margin-top:0;">Player B</label>
        <select id="sp-b">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === other.id ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
      </div>
    </div>
    <div id="sp-preview" class="mode-banner" style="margin-top:10px;"></div>
    <button type="button" class="btn btn-primary btn-full" id="sp-go">Confirm Split</button>
  `, (body) => {
    const selA = body.querySelector("#sp-a");
    const selB = body.querySelector("#sp-b");
    const prev = body.querySelector("#sp-preview");
    const updatePreview = () => {
      const a = getPlayer(appState.room, selA.value);
      const b = getPlayer(appState.room, selB.value);
      if (!a || !b || a.id === b.id) {
        prev.textContent = "Choose two different players.";
        return;
      }
      const total = a.balance + b.balance;
      prev.textContent = `Combined ${fmtMoney(total)} → ${a.name}: ${fmtMoney(Math.ceil(total / 2))} · ${b.name}: ${fmtMoney(Math.floor(total / 2))}`;
    };
    selA.onchange = updatePreview;
    selB.onchange = updatePreview;
    updatePreview();
    body.querySelector("#sp-go").onclick = async () => {
      const res = await runMutation((r) => applySplit(r, selA.value, selB.value), "Balances split!");
      if (res) { playChime("coin"); closeModal(); }
    };
  });
}

function openEveryoneModal(direction, amount, cardName) {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  openModal(`Chance Card: ${cardName}`, `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">
      ${direction === "collect" ? `Collect $${amount} from every other active player.` : `Pay $${amount} to every other active player.`}
    </p>
    <label class="field-label">Active Player</label>
    <select id="ev-actor">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <button type="button" class="btn btn-primary btn-full" id="ev-go" style="margin-top:12px;">Apply ${esc(cardName)}</button>
  `, (body) => {
    body.querySelector("#ev-go").onclick = async () => {
      const actorId = body.querySelector("#ev-actor").value;
      const res = await runMutation(
        (r) => applyEveryoneTransfer(r, { actorId, direction, amount, note: cardName }),
        `${cardName} applied!`
      );
      if (res) { playChime("coin"); closeModal(); }
    };
  });
}

function openExtremeTransferModal(kind) {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  if (active.length < 2) return showToast("Need at least 2 active players.", "error");
  const meId = activePlayerOrFirst();
  const others = active.filter((p) => p.id !== meId);
  const sorted = [...others].sort((a, b) => kind === "richest" ? b.balance - a.balance : a.balance - b.balance);
  const targetDefault = sorted[0];

  if (kind === "richest") {
    openTransferModal({ from: targetDefault.id, to: meId, amount: 200, note: "Robin Hood" });
  } else {
    openTransferModal({ from: meId, to: targetDefault.id, amount: 200, note: "Aid the Poor" });
  }
}

function openBackTaxModal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  openModal("Item Card: Back Tax ($50 / property)", `
    <label class="field-label" style="margin-top:0;">Target Player</label>
    <select id="bt-player">${active.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">Properties Owned</label>
    <input type="number" id="bt-count" min="1" max="16" value="2" />
    <div id="bt-total" class="mode-banner" style="margin-top:10px;">Total: $100 → Bank</div>
    <button type="button" class="btn btn-primary btn-full" id="bt-go">Pay Back Tax to Bank</button>
  `, (body) => {
    const cnt = body.querySelector("#bt-count");
    const tot = body.querySelector("#bt-total");
    cnt.oninput = () => { tot.textContent = `Total: ${fmtMoney((Number(cnt.value) || 0) * 50)} → Bank`; };
    body.querySelector("#bt-go").onclick = async () => {
      const from = body.querySelector("#bt-player").value;
      const n = Number(cnt.value);
      const res = await runMutation(
        (r) => applyTransfer(r, { from, to: BANK, amount: n * 50, note: `Back Tax (${n} plots)` }),
        "Back Tax paid!"
      );
      if (res) closeModal();
    };
  });
}

function openSpin10Modal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  openModal("Charity Fund / Surcharge ($10 × Spin)", `
    <label class="field-label" style="margin-top:0;">Paying Player</label>
    <select id="s10-player">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">Marble Wheel Result</label>
    <div class="chip-wrap" style="margin:6px 0 12px 0;">
      ${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="chip s10-num" data-n="${n}">${n} ($${n * 10})</button>`).join("")}
    </div>
    <input type="number" id="s10-custom" min="1" max="12" value="4" placeholder="Spin number" />
    <button type="button" class="btn btn-primary btn-full" id="s10-go" style="margin-top:10px;">Pay Bank</button>
  `, (body) => {
    const inp = body.querySelector("#s10-custom");
    body.querySelectorAll(".s10-num").forEach((b) => {
      b.onclick = () => { inp.value = b.dataset.n; };
    });
    body.querySelector("#s10-go").onclick = async () => {
      const n = Number(inp.value);
      const from = body.querySelector("#s10-player").value;
      const res = await runMutation(
        (r) => applyTransfer(r, { from, to: BANK, amount: n * 10, note: `Spin × $10 (rolled ${n})` }),
        `Paid $${n * 10} to Bank.`
      );
      if (res) closeModal();
    };
  });
}

function openBankruptcyModal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  if (active.length < 2) return showToast("Game already has a winner!", "success");
  const meId = activePlayerOrFirst();

  openModal("Declare Bankruptcy", `
    <p style="margin-top:0;font-size:13px;color:var(--muted);">Transfers all remaining cash to the creditor and marks the player eliminated (reversible with Undo).</p>
    <label class="field-label" style="margin-top:0;">Bankrupt Player</label>
    <select id="bk-debtor">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">Owed To</label>
    <select id="bk-creditor">
      <option value="${BANK}">🏦 Bank (auction properties)</option>
      ${active.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (transfer mortgaged plots + Item cards)</option>`).join("")}
    </select>
    <button type="button" class="btn btn-danger btn-full" id="bk-go" style="margin-top:12px;">Confirm Bankruptcy</button>
  `, (body) => {
    body.querySelector("#bk-go").onclick = async () => {
      const debtorId = body.querySelector("#bk-debtor").value;
      const creditorId = body.querySelector("#bk-creditor").value;
      const res = await runMutation((r) => declareBankruptcy(r, { debtorId, creditorId }), "Player marked bankrupt.");
      if (res) closeModal();
    };
  });
}

function openCityModal(cityId) {
  const room = appState.room;
  const city = CITY_BY_ID[cityId];
  const active = room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  const halfUpgrade = Math.ceil(city.upgrade / 2);

  openModal(`${city.name} — ${city.landmark}`, `
    <div style="display:flex;justify-content:space-between;background:${city.hex};color:#fff;padding:8px 12px;border-radius:10px;font-weight:800;font-size:13.5px;margin-bottom:10px;">
      <span>${esc(city.group)} Set</span>
      <span>Plot ${fmtMoney(city.price)} · Upgrade ${fmtMoney(city.upgrade)}</span>
    </div>

    <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;margin-bottom:5px;">Tap a Rent Tier to Collect / Pay</div>
    ${RENT_LEVEL_LABELS.map((lbl, idx) => {
      const r = getEffectiveRent(city.id, idx, room.activeEventId);
      return `
        <button type="button" class="rent-row rent-pick" data-tier="${idx}">
          <span>${esc(lbl)}</span>
          <span>
            <strong>${fmtMoney(r.total)}</strong>
            ${r.delta !== 0 ? `<small style="color:var(--event);margin-left:4px;">(${r.delta > 0 ? `+${r.delta}` : r.delta})</small>` : ""}
          </span>
        </button>
      `;
    }).join("")}

    <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;margin:12px 0 6px 0;">Bank &amp; Auction Actions (${esc(getPlayer(room, meId)?.name || "Select")})</div>
    <div class="chip-wrap">
      <button type="button" class="chip" id="c-buy">Buy Plot (${fmtMoney(city.price)})</button>
      <button type="button" class="chip" id="c-upg">Upgrade (${fmtMoney(city.upgrade)})</button>
      <button type="button" class="chip" id="c-sell">Sell Bldg (+${fmtMoney(halfUpgrade)})</button>
      <button type="button" class="chip" id="c-mort">Mortgage (+${fmtMoney(city.mortgage)})</button>
      <button type="button" class="chip" id="c-red">Redeem (-${fmtMoney(city.redemption)})</button>
      <button type="button" class="chip" id="c-auc" style="background:var(--teal);color:#fff;border-color:var(--teal);">Start 50% Auction (${fmtMoney(Math.round(city.price / 2))})</button>
    </div>
  `, (body) => {
    body.querySelectorAll(".rent-pick").forEach((btn) => {
      btn.onclick = () => {
        const tier = Number(btn.dataset.tier);
        const r = getEffectiveRent(city.id, tier, room.activeEventId);
        const other = active.find((p) => p.id !== meId)?.id || BANK;
        openTransferModal({
          from: meId || BANK,
          to: other,
          amount: r.total,
          note: `${city.name} rent (${RENT_LEVEL_LABELS[tier]})`
        });
      };
    });

    body.querySelector("#c-buy").onclick = () =>
      openTransferModal({ from: meId || BANK, to: BANK, amount: city.price, note: `Bought ${city.name}` });
    body.querySelector("#c-upg").onclick = () =>
      openTransferModal({ from: meId || BANK, to: BANK, amount: city.upgrade, note: `Upgraded ${city.name}` });
    body.querySelector("#c-sell").onclick = () =>
      openTransferModal({ from: BANK, to: meId || BANK, amount: halfUpgrade, note: `Sold building on ${city.name}` });
    body.querySelector("#c-mort").onclick = () =>
      openTransferModal({ from: BANK, to: meId || BANK, amount: city.mortgage, note: `Mortgaged ${city.name}` });
    body.querySelector("#c-red").onclick = () =>
      openTransferModal({ from: meId || BANK, to: BANK, amount: city.redemption, note: `Redeemed ${city.name}` });
    body.querySelector("#c-auc").onclick = async () => {
      const res = await runMutation((r) => startAuction(r, city.id), `Auction started for ${city.name}!`);
      if (res) closeModal();
    };
  });
}

function openCustomQAModal() {
  const customList = appState.room.qa.customQuestions;
  openModal("Custom Q&A Questions", `
    <label class="field-label" style="margin-top:0;">City / Topic</label>
    <input type="text" id="cq-city" maxlength="32" placeholder="e.g. Tokyo, Inside Joke, General" value="Custom" />
    <label class="field-label">Question</label>
    <textarea id="cq-q" rows="2" maxlength="220" placeholder="Enter your A/B question…"></textarea>
    <div class="row">
      <div><label class="field-label">Option A</label><input type="text" id="cq-a" maxlength="90" /></div>
      <div><label class="field-label">Option B</label><input type="text" id="cq-b" maxlength="90" /></div>
    </div>
    <div class="row">
      <div>
        <label class="field-label">Correct Answer</label>
        <select id="cq-ans"><option value="A">A</option><option value="B">B</option></select>
      </div>
      <div>
        <label class="field-label">Fun Fact (optional)</label>
        <input type="text" id="cq-fact" maxlength="180" placeholder="Shown after answer" />
      </div>
    </div>
    <button type="button" class="btn btn-qa btn-full" id="cq-add" style="margin-top:10px;">Add to Deck</button>

    ${customList.length ? `
      <div style="margin-top:14px;">
        <div class="panel-title">Room Custom Questions (${customList.length})</div>
        <ul class="ledger-list">
          ${customList.map((item) => `
            <li class="ledger-item">
              <span><strong>${esc(item.city)}:</strong> ${esc(item.q)}</span>
              <button type="button" class="btn btn-danger btn-sm cq-del" data-id="${esc(item.id)}">×</button>
            </li>
          `).join("")}
        </ul>
      </div>
    ` : ""}
  `, (body) => {
    body.querySelector("#cq-add").onclick = async () => {
      const res = await runMutation((r) => addCustomQuestion(r, {
        city: body.querySelector("#cq-city").value,
        q: body.querySelector("#cq-q").value,
        a: body.querySelector("#cq-a").value,
        b: body.querySelector("#cq-b").value,
        ans: body.querySelector("#cq-ans").value,
        fact: body.querySelector("#cq-fact").value
      }), "Custom question added!");
      if (res) openCustomQAModal();
    };
    body.querySelectorAll(".cq-del").forEach((btn) => {
      btn.onclick = async () => {
        await runMutation((r) => deleteCustomQuestion(r, btn.dataset.id), "Removed custom question.");
        openCustomQAModal();
      };
    });
  });
}

// --- Master Render ---
function render() {
  renderTopbar();
  const main = document.getElementById("main");
  if (!appState.room) {
    renderLobby(main);
    return;
  }
  main.classList.remove("lobby-main");
  if (appState.tab === "bank") renderBankTab(main);
  else if (appState.tab === "qa") renderQATab(main);
  else if (appState.tab === "cities") renderCitiesTab(main);
  else if (appState.tab === "rules") renderRulesTab(main);
}

// --- Boot ---
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.onclick = () => {
    appState.tab = btn.dataset.tab;
    render();
  };
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

async function boot() {
  render();
  const urlCode = sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));
  if (urlCode.length >= 4) {
    try {
      const found = await fetchRoom(urlCode);
      if (found) {
        const prev = loadSession();
        const savedId = prev && prev.code === urlCode ? (prev.myPlayerId || "") : "";
        await enterRoom(urlCode, savedId, getSyncMode() === "local");
        if (!savedId) openIdentityModal();
      } else {
        showToast(`Room "${urlCode}" not found.`, "error");
      }
    } catch (err) {
      showToast(err.message || "Could not load room.", "error");
    }
  }
}

boot();
