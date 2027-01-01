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
  addPlayerToRoom,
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
  removePlayerFromRoom,
  resetGameForRematch,
  resetQAHistory,
  sanitizeRoomCode,
  setActiveEvent,
  settleAuction,
  startAuction,
  toggleOfficialQA,
  undoLastLedgerEntry
} from "./engine.js";
import {
  cardTitle,
  CHANCE_VI,
  CITY_VI,
  COLOR_VI,
  EVENT_VI,
  getLang,
  ITEM_VI,
  localizeError,
  localizeLedgerLabel,
  normSearch,
  RENT_LEVEL_LABELS_VI,
  resolveLocalizedQA,
  RULES_VI,
  setLang,
  t
} from "./i18n.js";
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
  lang: getLang(),
  room: null,
  roomCode: "",
  myPlayerId: "", // "" = Banker / Shared Screen, or "p1".."p4"
  forceLocal: false,
  syncStatus: "local", // "online" | "offline" | "local"
  tab: "bank",
  muted: false,
  rulesSearch: "",
  qaReaderMode: false,
  lobbyCount: 4,
  lobbyNames: [null, null, null, null], // null = use localized default ("Player N" / "Người chơi N")
  unsub: null,
  lastBalance: null
};

function tr(key, vars = null) {
  return t(key, vars, appState.lang);
}

function getCityInfo(city) {
  if (appState.lang === "vi" && CITY_VI[city.id]) {
    return { ...city, ...CITY_VI[city.id] };
  }
  return city;
}

function getEventInfo(ev) {
  if (!ev) return null;
  const vi = EVENT_VI[ev.id];
  if (appState.lang === "vi" && vi) {
    return { ...ev, displayName: cardTitle(ev.name, vi.viName, "vi"), displayText: vi.text };
  }
  return { ...ev, displayName: ev.name, displayText: ev.text };
}

function getRentLabels() {
  return appState.lang === "vi" ? RENT_LEVEL_LABELS_VI : RENT_LEVEL_LABELS;
}

function switchLang(nextLang) {
  const clean = setLang(nextLang);
  if (clean === appState.lang) return;
  appState.lang = clean;
  syncDocLang();
  render();
}

function syncDocLang() {
  document.documentElement.lang = appState.lang;
  document.title = tr("pageTitle");
}

function langPillHtml() {
  return `
    <div class="lang-pill" role="group" aria-label="${esc(tr("langToggleTitle"))}">
      <button type="button" class="lang-opt ${appState.lang === "en" ? "active" : ""}" data-lang="en">EN</button>
      <button type="button" class="lang-opt ${appState.lang === "vi" ? "active" : ""}" data-lang="vi">VI</button>
    </div>
  `;
}

function bindLangPill(root) {
  root.querySelectorAll(".lang-opt").forEach((btn) => {
    btn.onclick = () => switchLang(btn.dataset.lang);
  });
}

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
    showToast(localizeError(err.message, appState.lang), "error");
    return null;
  }
}

// --- Room Connection Lifecycle ---
async function enterRoom(code, myPlayerId = "", forceLocal = false, initialRoom = null) {
  if (appState.unsub) {
    appState.unsub();
    appState.unsub = null;
  }
  appState.roomCode = code;
  appState.myPlayerId = myPlayerId;
  appState.forceLocal = forceLocal;

  // Populate room immediately so QR/identity modals never race Firebase's async onValue callback.
  if (initialRoom) {
    appState.room = initialRoom;
    const me = myPlayerId ? getPlayer(initialRoom, myPlayerId) : null;
    appState.lastBalance = me ? me.balance : null;
    render();
  } else {
    appState.lastBalance = null;
  }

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
        showToast(tr("errRoomGone"), "error");
        leaveRoom();
        return;
      }
      // If this phone's selected player was removed by someone, fall back cleanly to Banker.
      if (appState.myPlayerId) {
        const me = getPlayer(room, appState.myPlayerId);
        if (!me) {
          appState.myPlayerId = "";
          appState.lastBalance = null;
          saveSession({ code, myPlayerId: "", forceLocal });
        } else {
          if (appState.lastBalance !== null && me.balance > appState.lastBalance) {
            playChime("coin");
          }
          appState.lastBalance = me.balance;
        }
      }
      appState.room = room;
      render();
    },
    onError: (err) => {
      showToast(tr("errSync", { msg: err.message }), "error");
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

// --- Render Topbar, Event Banner & Bottom Nav ---
function renderTopbar() {
  const topbar = document.getElementById("topbar");
  const banner = document.getElementById("event-banner");
  const nav = document.getElementById("bottom-nav");

  const navLabels = {
    bank: tr("navBank"),
    qa: tr("navQA"),
    cities: tr("navCities"),
    rules: tr("navRules")
  };
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const labelSpan = btn.querySelector("span:last-child");
    if (labelSpan && navLabels[btn.dataset.tab]) {
      labelSpan.textContent = navLabels[btn.dataset.tab];
    }
    btn.classList.toggle("active", btn.dataset.tab === appState.tab);
  });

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
  const meLabel = me ? me.name : tr("banker");
  const dotCls = appState.syncStatus === "online" ? "" : appState.syncStatus;

  topbar.innerHTML = `
    <div class="topbar-left">
      <button type="button" class="room-chip" id="btn-show-qr" title="QR">
        <span class="status-dot ${esc(dotCls)}"></span>
        <span>${esc(appState.room.code)}</span>
        <span style="opacity:0.8;font-size:10.5px;">QR</span>
      </button>
    </div>
    <div class="topbar-right">
      <button type="button" class="icon-btn name-btn" id="btn-switch-me"><span>${esc(meLabel)}</span> ▾</button>
      <button type="button" class="icon-btn" id="btn-lang-quick" title="${esc(tr("langToggleTitle"))}">${appState.lang === "vi" ? "VI" : "EN"}</button>
      <button type="button" class="icon-btn" id="btn-mute" title="Audio">${appState.muted ? "🔇" : "🔊"}</button>
      <button type="button" class="icon-btn" id="btn-leave">${esc(tr("exit"))}</button>
    </div>
  `;

  topbar.querySelector("#btn-show-qr").onclick = openQrModal;
  topbar.querySelector("#btn-switch-me").onclick = openIdentityModal;
  topbar.querySelector("#btn-lang-quick").onclick = () =>
    switchLang(appState.lang === "vi" ? "en" : "vi");
  topbar.querySelector("#btn-mute").onclick = () => {
    appState.muted = !appState.muted;
    renderTopbar();
  };
  topbar.querySelector("#btn-leave").onclick = () => {
    openModal(tr("leaveTitle"), `
      <p style="margin-top:0;color:var(--muted);">${tr("leaveDesc", { code: esc(appState.room.code) })}</p>
      <div class="row">
        <button type="button" class="btn btn-ghost" id="stay-btn">${esc(tr("cancel"))}</button>
        <button type="button" class="btn btn-danger" id="confirm-leave-btn">${esc(tr("leaveBtn"))}</button>
      </div>
    `, (body) => {
      body.querySelector("#stay-btn").onclick = closeModal;
      body.querySelector("#confirm-leave-btn").onclick = () => { closeModal(); leaveRoom(); };
    });
  };

  const ev = getEventInfo(EVENT_BY_ID[appState.room.activeEventId]);
  if (ev) {
    banner.className = "event-banner";
    banner.innerHTML = `
      <div class="event-banner-top">
        <div class="event-banner-title">
          <span class="event-tag">${esc(tr("eventTag"))}</span>
          <span>${esc(ev.displayName)}</span>
        </div>
        <span class="event-change-pill">${esc(tr("change"))}</span>
      </div>
      <div class="event-action">${esc(ev.displayText)}</div>
    `;
  } else {
    banner.className = "event-banner empty";
    banner.innerHTML = `
      <span>${esc(tr("noActiveEvent"))}</span>
      <span style="font-size:12px;font-weight:800;color:var(--rust);">${esc(tr("setEvent"))}</span>
    `;
  }
  banner.onclick = openEventModal;
}

// --- Lobby Screen ---
function renderLobby(main) {
  main.classList.add("lobby-main");
  const cloudReady = isFirebaseConfigured();
  const prev = loadSession();
  const urlCode = sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));

  main.innerHTML = `
    <div class="hero">
      <div class="hero-top">
        <span class="hero-kicker">${esc(tr("heroKicker"))}</span>
        ${langPillHtml()}
      </div>
      <h1>FORTUNE QUEST</h1>
      <p>${esc(tr("heroSub"))}</p>
    </div>

    <div class="mode-banner ${cloudReady ? "cloud" : ""}">
      ${cloudReady ? tr("cloudBanner") : tr("localBanner")}
    </div>

    ${prev && prev.code ? `
      <div class="panel">
        <div class="panel-title">${esc(tr("resumeTitle"))}</div>
        <button type="button" class="btn btn-teal btn-full" id="btn-rejoin">
          ${esc(tr("rejoinBtn", { code: prev.code }))}
        </button>
      </div>
    ` : ""}

    <div class="panel">
      <div class="panel-title">${esc(tr("joinTitle"))}</div>
      <div class="row">
        <input type="text" id="join-code" placeholder="${esc(tr("joinPlaceholder"))}" maxlength="8" value="${esc(urlCode)}" style="text-transform:uppercase;font-weight:800;letter-spacing:0.08em;" />
        <button type="button" class="btn btn-primary" id="btn-join" style="flex:0 0 88px;">${esc(tr("joinBtn"))}</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>${esc(tr("createTitle"))}</span>
        <span style="font-size:12px;color:var(--muted);text-transform:none;">${esc(tr("startsEach", { cash: STARTING_CASH.toLocaleString() }))}</span>
      </div>
      <div class="count-pills" id="player-count-pills">
        ${[2, 3, 4].map((n) => `
          <button type="button" class="pill-btn ${appState.lobbyCount === n ? "active" : ""}" data-count="${n}">${esc(tr("nPlayers", { n }))}</button>
        `).join("")}
      </div>
      <div id="setup-players"></div>
      <button type="button" class="btn btn-primary btn-full" id="btn-create" style="margin-top:6px;">
        ${esc(tr("startRoomBtn"))}
      </button>
    </div>
  `;

  bindLangPill(main);

  const colors = ["red", "yellow", "blue", "green"];

  function drawPlayerInputs() {
    const host = main.querySelector("#setup-players");
    host.innerHTML = Array.from({ length: appState.lobbyCount }, (_, i) => {
      const c = COLOR_BY_ID[colors[i]];
      const colorName = appState.lang === "vi" ? COLOR_VI[c.id] : c.label;
      const val = appState.lobbyNames[i] ?? tr("playerDefault", { n: i + 1 });
      return `
        <div class="setup-player">
          <span class="color-badge" style="background:${c.hex};" title="${esc(colorName)}"></span>
          <input type="text" class="setup-name" data-idx="${i}" value="${esc(val)}" maxlength="24" placeholder="${esc(tr("playerPlaceholder", { n: i + 1, color: colorName }))}" />
        </div>
      `;
    }).join("");
    host.querySelectorAll(".setup-name").forEach((inp) => {
      inp.oninput = () => { appState.lobbyNames[Number(inp.dataset.idx)] = inp.value; };
    });
  }
  drawPlayerInputs();

  main.querySelectorAll("#player-count-pills .pill-btn").forEach((btn) => {
    btn.onclick = () => {
      appState.lobbyCount = Number(btn.dataset.count);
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
        showToast(tr("errRoomNotFound", { code: prev.code }), "error");
        clearSession();
        render();
        return;
      }
      await enterRoom(prev.code, prev.myPlayerId || "", Boolean(prev.forceLocal), found);
    };
  }

  const joinBtn = main.querySelector("#btn-join");
  const createBtn = main.querySelector("#btn-create");

  async function doJoin(rawCode) {
    const code = sanitizeRoomCode(rawCode);
    if (code.length < 4) {
      showToast(tr("errCodeShort"), "error");
      return;
    }
    joinBtn.disabled = true;
    try {
      const found = await fetchRoom(code);
      if (!found) {
        showToast(tr("errRoomNotFound", { code }), "error");
        return;
      }
      await enterRoom(code, "", getSyncMode() === "local", found);
      openIdentityModal();
    } catch (err) {
      showToast(localizeError(err.message, appState.lang) || tr("errJoin"), "error");
    } finally {
      joinBtn.disabled = false;
    }
  }

  joinBtn.onclick = () => doJoin(main.querySelector("#join-code").value);

  createBtn.onclick = async () => {
    createBtn.disabled = true;
    try {
      const specs = Array.from({ length: appState.lobbyCount }, (_, i) => ({
        name: (appState.lobbyNames[i] ?? tr("playerDefault", { n: i + 1 })).trim() || tr("playerDefault", { n: i + 1 }),
        color: colors[i]
      }));
      const code = generateRoomCode();
      const room = createRoom(code, specs);
      const res = await createRoomInStore(room);
      await enterRoom(code, "p1", res.mode === "local", res.room);
      openQrModal();
    } catch (err) {
      showToast(localizeError(err.message, appState.lang) || tr("errCreate"), "error");
    } finally {
      createBtn.disabled = false;
    }
  };
}

// --- Tab 1: Bank ---
function renderBankTab(main) {
  const room = appState.room;
  const meId = activePlayerOrFirst();
  const me = getPlayer(room, meId);
  const activePlayers = room.players.filter((p) => !p.bankrupt);
  const winner = room.players.length >= 2 && activePlayers.length === 1 ? activePlayers[0] : null;

  main.innerHTML = `
    ${winner ? `
      <div class="winner-banner">
        <span class="winner-kicker">★ ${esc(tr("winnerKicker"))}</span>
        <h2>${esc(tr("winnerHeadline", { name: winner.name }))}</h2>
        <p>${esc(tr("winnerSub"))}</p>
        <button type="button" class="btn btn-full" id="btn-winner-rematch" style="background:#fff;color:var(--rust-dark);">
          ${esc(tr("rematchBtn"))}
        </button>
      </div>
    ` : ""}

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
              ${p.bankrupt ? `<span class="bankrupt-tag">${esc(tr("outTag"))}</span>` : (isMe ? `<span class="you-tag">${esc(tr("youTag"))}</span>` : "")}
            </div>
            <div class="player-balance">${fmtMoney(p.balance)}</div>
            <div class="player-sub">${esc(p.bankrupt ? tr("bankruptLabel") : (isMe ? tr("tapPayBank") : tr("tapPayOrReq")))}</div>
          </button>
        `;
      }).join("")}
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>${esc(tr("quickActionsTitle", { name: me ? me.name : tr("bankName") }))}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-custom-tx">${esc(tr("customTx"))}</button>
      </div>
      <div class="quick-grid">
        <button type="button" class="quick-btn pos" data-q="go"><strong>${esc(tr("qPassGo"))}</strong><span>+$200</span></button>
        <button type="button" class="quick-btn neg" data-q="shop"><strong>${esc(tr("qShop"))}</strong><span>-$100</span></button>
        <button type="button" class="quick-btn neg" data-q="airport"><strong>${esc(tr("qAirport"))}</strong><span>-$150</span></button>
        <button type="button" class="quick-btn neg" data-q="jail"><strong>${esc(tr("qPrison"))}</strong><span>-$50</span></button>
      </div>

      <div class="action-group">
        <div class="group-label chance"><span class="group-dot chance"></span>${esc(tr("groupChance"))}</div>
        <div class="chip-wrap">
          <button type="button" class="chip chip-chance" id="btn-card-jackpot">${esc(tr("chipJackpot"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-taxcheck">${esc(tr("chipTaxCheck"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-bigspender">${esc(tr("chipBigSpender"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-dividend">${esc(tr("chipDividend"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-bigbuyer">${esc(tr("chipBigBuyer"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-robin">${esc(tr("chipRobin"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-aid">${esc(tr("chipAid"))}</button>
          <button type="button" class="chip chip-chance" id="btn-card-spin10">${esc(tr("chipSpin10"))}</button>
        </div>
      </div>

      <div class="action-group">
        <div class="group-label item"><span class="group-dot item"></span>${esc(tr("groupItem"))}</div>
        <div class="chip-wrap">
          <button type="button" class="chip chip-item" id="btn-card-wealth">${esc(tr("chipWealth"))}</button>
          <button type="button" class="chip chip-item" id="btn-card-split">${esc(tr("chipSplit"))}</button>
          <button type="button" class="chip chip-item" id="btn-card-backtax">${esc(tr("chipBackTax"))}</button>
        </div>
      </div>

      <div class="action-group" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div class="chip-wrap">
          <button type="button" class="chip" id="btn-manage-players">${esc(tr("managePlayersBtn"))}</button>
          <button type="button" class="chip" id="btn-rematch">${esc(tr("rematchBtn"))}</button>
        </div>
        <button type="button" class="chip chip-danger" id="btn-bankrupt">${esc(tr("chipBankrupt"))}</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>${esc(tr("recentActivity"))}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-undo">${esc(tr("undoLast"))}</button>
      </div>
      <ul class="ledger-list">
        ${room.ledger.slice(0, 15).map((e) => `
          <li class="ledger-item ${e.undone ? "undone" : ""}">
            <span>${esc(localizeLedgerLabel(e.label, appState.lang))}</span>
            <span class="ledger-time">${fmtTime(e.ts)}</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `;

  if (winner) {
    main.querySelector("#btn-winner-rematch").onclick = openRematchModal;
  }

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
      if (!meId) return showToast(tr("errNoActivePlayer"), "error");
      const kind = btn.dataset.q;
      if (kind === "go") {
        await runMutation(
          (r) => applyTransfer(r, { from: BANK, to: meId, amount: 200, note: "Passed GO" }),
          tr("toastGo")
        );
      } else if (kind === "shop") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 100, note: "Shop card draw" }),
          tr("toastShop")
        );
      } else if (kind === "airport") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 150, note: "Airport flight" }),
          tr("toastAirport")
        );
      } else if (kind === "jail") {
        await runMutation(
          (r) => applyTransfer(r, { from: meId, to: BANK, amount: 50, note: "Prison fine" }),
          tr("toastPrison")
        );
      }
    };
  });

  main.querySelector("#btn-card-jackpot").onclick = async () => {
    if (!meId) return showToast(tr("errNoActivePlayer"), "error");
    const res = await runMutation(
      (r) => applyTransfer(r, { from: BANK, to: meId, amount: 100, note: "Jackpot / Debt Crisis" }),
      tr("toastJackpot")
    );
    if (res) playChime("coin");
  };
  main.querySelector("#btn-card-taxcheck").onclick = async () => {
    if (!meId) return showToast(tr("errNoActivePlayer"), "error");
    await runMutation(
      (r) => applyTransfer(r, { from: meId, to: BANK, amount: 100, note: "Tax Check" }),
      tr("toastTaxCheck")
    );
  };
  main.querySelector("#btn-card-bigspender").onclick = async () => {
    if (!meId) return showToast(tr("errNoActivePlayer"), "error");
    await runMutation(
      (r) => applyTransfer(r, { from: meId, to: BANK, amount: 200, note: "Big Spender" }),
      tr("toastBigSpender")
    );
  };
  main.querySelector("#btn-card-wealth").onclick = async () => {
    if (!meId) return showToast(tr("errNoActivePlayer"), "error");
    const res = await runMutation(
      (r) => applyTransfer(r, { from: BANK, to: meId, amount: 500, note: "Wealth (Item)" }),
      tr("toastWealth")
    );
    if (res) playChime("coin");
  };
  main.querySelector("#btn-card-split").onclick = openSplitModal;
  main.querySelector("#btn-card-dividend").onclick = () => openEveryoneModal("collect", 50, "Dividend");
  main.querySelector("#btn-card-bigbuyer").onclick = () => openEveryoneModal("pay", 50, "Big Buyer");
  main.querySelector("#btn-card-robin").onclick = () => openExtremeTransferModal("richest");
  main.querySelector("#btn-card-aid").onclick = () => openExtremeTransferModal("poorest");
  main.querySelector("#btn-card-backtax").onclick = openBackTaxModal;
  main.querySelector("#btn-card-spin10").onclick = openSpin10Modal;
  main.querySelector("#btn-manage-players").onclick = openPlayersModal;
  main.querySelector("#btn-rematch").onclick = openRematchModal;
  main.querySelector("#btn-bankrupt").onclick = openBankruptcyModal;
  main.querySelector("#btn-undo").onclick = () =>
    runMutation((r) => undoLastLedgerEntry(r), tr("toastUndid"));
}

// --- Tab 2: Expanded Q&A Trivia ---
function renderQATab(main) {
  const room = appState.room;
  const pool = getQuestionPool(room);
  const askedSet = new Set(room.qa.askedIds);
  const remaining = pool.filter((q) => !askedSet.has(q.id)).length;
  const cur = resolveLocalizedQA(room.qa.current, appState.lang);
  const defaultResponder = activePlayerOrFirst();

  main.innerHTML = `
    <div class="panel">
      <div class="panel-title">
        <span>${esc(tr("qaTitle"))}</span>
        <span style="font-size:12px;color:var(--qa);">${esc(tr("qaFresh", { rem: remaining, total: pool.length }))}</span>
      </div>
      <div class="row" style="margin-bottom:10px;">
        <div>
          <label class="field-label" style="margin-top:0;">${esc(tr("qaResponderLabel"))}</label>
          <select id="qa-player">
            ${room.players.filter((p) => !p.bankrupt).map((p) => `
              <option value="${esc(p.id)}" ${p.id === (cur?.playerId || defaultResponder) ? "selected" : ""}>${esc(p.name)}</option>
            `).join("")}
            <option value="">${esc(tr("qaPractice"))}</option>
          </select>
        </div>
      </div>
      <button type="button" class="btn btn-qa btn-full" id="btn-draw-qa">
        ${esc(cur && !cur.answered ? tr("qaSkipDraw") : tr("qaDrawNew"))}
      </button>
      <div class="row" style="margin-top:8px;">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-official">
          ${esc(room.qa.includeOfficial ? tr("qaOfficialOn") : tr("qaOfficialOff"))}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-custom-qa">
          ${esc(tr("qaCustomBtn", { n: room.qa.customQuestions.length }))}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-qa">${esc(tr("qaResetBtn"))}</button>
      </div>
    </div>

    ${cur ? `
      <div class="qa-card">
        <div class="qa-meta">
          <span><strong>${esc(cur.city)}</strong> · ${esc(cur.landmark)}</span>
          <span class="qa-badge">${esc(cur.official ? tr("qaBadgeOfficial") : (cur.id.startsWith("cst-") ? tr("qaBadgeCustom") : tr("qaBadgeExpanded")))}</span>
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
            <strong>${esc(cur.correct ? tr("qaCorrect") : tr("qaWrong", { ans: cur.ans }))}</strong>
            ${cur.fact ? `<div style="margin-top:4px;opacity:0.95;">${esc(cur.fact)}</div>` : ""}
          </div>
          <div class="row" style="margin-top:10px;">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-qa-done" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.35);">${esc(tr("qaDismiss"))}</button>
            <button type="button" class="btn btn-teal btn-sm" id="btn-qa-next">${esc(tr("qaDrawNext"))}</button>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px;opacity:0.9;">
            <span>${esc(tr("qaHint"))}</span>
            <button type="button" id="btn-reader-peek" style="background:none;border:none;color:#fff;text-decoration:underline;cursor:pointer;font-size:12px;font-weight:700;">
              ${esc(appState.qaReaderMode ? tr("qaHideAns", { ans: cur.ans }) : tr("qaReaderPeek"))}
            </button>
          </div>
        `}
      </div>
    ` : `
      <div class="panel" style="text-align:center;color:var(--muted);padding:24px 14px;">
        <div style="font-size:28px;font-weight:900;color:var(--qa);margin-bottom:4px;">?</div>
        ${tr("qaEmptyPrompt")}
      </div>
    `}
  `;

  const getSelectedResponder = () => main.querySelector("#qa-player").value;

  main.querySelector("#btn-draw-qa").onclick = async () => {
    appState.qaReaderMode = false;
    const next = await runMutation((r) => drawQuestion(r, { playerId: getSelectedResponder() }));
    if (next?.qa.current?.deckReset) {
      showToast(tr("toastReshuffled"), "success");
    }
  };

  main.querySelector("#btn-toggle-official").onclick = () =>
    runMutation((r) => toggleOfficialQA(r, !r.qa.includeOfficial));

  main.querySelector("#btn-custom-qa").onclick = openCustomQAModal;

  main.querySelector("#btn-reset-qa").onclick = () =>
    runMutation((r) => resetQAHistory(r), tr("toastQaReset"));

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
  const ev = getEventInfo(EVENT_BY_ID[room.activeEventId]);
  const rentDelta = ev ? ev.rentDelta : 0;

  let auctionHtml = "";
  if (auction) {
    const city = getCityInfo(CITY_BY_ID[auction.cityId]);
    const leader = auction.bidderId ? getPlayer(room, auction.bidderId) : null;
    const minBid = auction.currentBid === 0 ? auction.startPrice : auction.currentBid + 1;
    auctionHtml = `
      <div class="auction-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;opacity:0.9;">${esc(tr("aucLive"))}</span>
          <span style="font-size:12px;font-weight:700;">${esc(tr("aucStart", { price: fmtMoney(auction.startPrice) }))}</span>
        </div>
        <div style="font-size:19px;font-weight:900;margin-bottom:4px;">${esc(city.name)} <span style="font-size:13px;font-weight:600;opacity:0.9;">(${esc(city.landmark)})</span></div>
        <div style="font-size:14px;margin-bottom:10px;">
          ${leader
            ? tr("aucHighBid", { bid: fmtMoney(auction.currentBid), name: esc(leader.name) })
            : tr("aucNoBids", { price: fmtMoney(auction.startPrice) })}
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
          <button type="button" class="chip" id="btn-place-bid" style="background:#fff;color:#175749;font-weight:900;">${esc(tr("aucPlaceBid"))}</button>
        </div>
        <div class="row">
          <button type="button" class="btn btn-sm" id="btn-auc-cancel" style="background:rgba(255,255,255,0.2);color:#fff;">${esc(tr("aucCancel"))}</button>
          <button type="button" class="btn btn-sm" id="btn-auc-win" style="background:#f5d276;color:#231f1c;" ${leader ? "" : "disabled"}>${esc(tr("aucAward"))}</button>
        </div>
      </div>
    `;
  }

  main.innerHTML = `
    ${auctionHtml}
    ${rentDelta !== 0 ? `
      <div class="mode-banner" style="margin-bottom:10px;">
        ${tr("rentEventNotice", { name: esc(ev.displayName), delta: rentDelta > 0 ? `+$${rentDelta}` : `-$${Math.abs(rentDelta)}` })}
      </div>
    ` : ""}
    <div class="cities-grid">
      ${CITIES.map((raw) => {
        const c = getCityInfo(raw);
        return `
          <button type="button" class="city-card" data-cid="${esc(c.id)}">
            <div class="city-card-head" style="background:${c.hex};">
              <span>${esc(c.name)}</span>
              <span>${fmtMoney(c.price)}</span>
            </div>
            <div class="city-card-body">
              <div>${esc(c.landmark)}</div>
              <div style="margin-top:3px;">${tr("cityRentShort", { base: fmtMoney(c.rent[0]), lmk: fmtMoney(c.rent[4]) })}</div>
            </div>
          </button>
        `;
      }).join("")}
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
      runMutation((r) => placeBid(r, { bidderId, amount }), tr("toastBidPlaced"));
    };
    main.querySelector("#btn-auc-cancel").onclick = () =>
      runMutation((r) => settleAuction(r, { cancel: true }), tr("toastAucCanceled"));
    main.querySelector("#btn-auc-win").onclick = () =>
      runMutation((r) => settleAuction(r, { cancel: false }), tr("toastAucSettled"));
  }

  main.querySelectorAll(".city-card").forEach((btn) => {
    btn.onclick = () => openCityModal(btn.dataset.cid);
  });
}

// --- Tab 4: Pocket Rules & Bilingual Card Search ---
function renderRulesTab(main) {
  const q = normSearch(appState.rulesSearch.trim());
  const isVi = appState.lang === "vi";
  const ruleList = isVi ? RULES_VI : RULES_SECTIONS;

  const matchRule = (sec, idx) => {
    if (!q) return true;
    const alt = isVi ? RULES_SECTIONS[idx] : RULES_VI[idx];
    const hay = [sec.title, ...sec.items, ...(alt ? [alt.title, ...alt.items] : [])].join(" ");
    return normSearch(hay).includes(q);
  };

  // Search both English physical card text and Vietnamese translation (accent-insensitive).
  const matchCard = (c, viEntry) => {
    if (!q) return true;
    const hay = `${c.name} ${c.text} ${viEntry?.viName || ""} ${viEntry?.text || ""}`;
    return normSearch(hay).includes(q);
  };

  const filteredRules = ruleList.map((sec, idx) => ({ sec, idx })).filter(({ sec, idx }) => matchRule(sec, idx));
  const filteredEvents = EVENT_CARDS.filter((c) => matchCard(c, EVENT_VI[c.id]));
  const filteredChance = CHANCE_CARDS.filter((c) => matchCard(c, CHANCE_VI[c.name]));
  const filteredItems = ITEM_CARDS.filter((c) => matchCard(c, ITEM_VI[c.name]));

  const RULE_TONES = [
    "tone-turn", // 0: How a Turn Works (Example)
    "",          // 1: Setup & Starting Cash
    "",          // 2: Buying, Auctions & Rent
    "tone-event",// 3: Special Zones & Prison
    "tone-faq",  // 4: Function Areas (4 Decks)
    "tone-turn", // 5: Building, Landmarks & Trading
    "",          // 6: Raising Funds & Bankruptcy
    "tone-faq",  // 7: Card & Rule Clarifications (FAQ)
    "tone-turn"  // 8: Hardware & Speed-up Tips
  ];

  // Highlight short lead-in labels ("Immunity (Item):", "1. Before Spinning:") for fast scanning.
  const renderRuleLi = (item) => {
    const colon = item.indexOf(":");
    if (colon > 0 && colon <= 56) {
      const lead = item.slice(0, colon + 1);
      const rest = item.slice(colon + 1);
      return `<li><span class="rule-lead">${esc(lead)}</span>${esc(rest)}</li>`;
    }
    return `<li>${esc(item)}</li>`;
  };

  const renderCardTile = (c, viEntry, tag = "") => {
    const title = cardTitle(c.name, viEntry?.viName, appState.lang);
    const body = isVi && viEntry ? viEntry.text : c.text;
    return `
      <div class="rule-card">
        <div class="rule-card-head">
          <span class="rule-card-title">${esc(title)}</span>
          ${tag ? `<span class="rule-card-tag">${esc(tag)}</span>` : ""}
        </div>
        <div class="rule-card-body">${esc(body)}</div>
      </div>
    `;
  };

  main.innerHTML = `
    <div class="panel" style="padding:10px 12px;">
      <input type="text" id="rules-search" placeholder="${esc(tr("rulesSearchPlaceholder"))}" value="${esc(appState.rulesSearch)}" />
    </div>

    ${filteredRules.map(({ sec, idx }) => `
      <details class="rule-box ${RULE_TONES[idx] || ""}" ${q || idx === 0 ? "open" : ""}>
        <summary><span class="rule-sum-left"><span class="rule-dot"></span><span>${esc(sec.title)}</span></span></summary>
        <ul>
          ${sec.items.map(renderRuleLi).join("")}
        </ul>
      </details>
    `).join("")}

    ${filteredEvents.length ? `
      <details class="rule-box tone-event" ${q ? "open" : ""}>
        <summary><span class="rule-sum-left"><span class="rule-dot"></span><span>${esc(tr("eventCardsCount", { n: filteredEvents.length }))}</span></span></summary>
        <div class="rule-cards-list">${filteredEvents.map((c) => renderCardTile(c, EVENT_VI[c.id])).join("")}</div>
      </details>
    ` : ""}

    ${filteredChance.length ? `
      <details class="rule-box tone-chance" ${q ? "open" : ""}>
        <summary><span class="rule-sum-left"><span class="rule-dot"></span><span>${esc(tr("chanceCardsCount", { n: filteredChance.length }))}</span></span></summary>
        <div class="rule-cards-list">${filteredChance.map((c) => renderCardTile(c, CHANCE_VI[c.name])).join("")}</div>
      </details>
    ` : ""}

    ${filteredItems.length ? `
      <details class="rule-box tone-item" ${q ? "open" : ""}>
        <summary><span class="rule-sum-left"><span class="rule-dot"></span><span>${esc(tr("itemCardsCount", { n: filteredItems.length }))}</span></span></summary>
        <div class="rule-cards-list">${filteredItems.map((c) => renderCardTile(c, ITEM_VI[c.name], "×2")).join("")}</div>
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
  const code = appState.room?.code || appState.roomCode;
  if (!code) return;
  const shareUrl = getRoomUrl(code);
  const isLocal = appState.forceLocal || !isFirebaseConfigured();

  openModal(tr("joinRoomModal"), `
    <div class="qr-wrap">
      <div class="qr-box" id="qr-target"></div>
      <div class="code-big">${esc(code)}</div>
      ${isLocal ? `<div class="mode-banner" style="width:100%;margin:0;">${tr("qrLocalWarn")}</div>` : ""}
      <button type="button" class="btn btn-primary btn-full" id="btn-copy-link">${esc(tr("copyLinkBtn"))}</button>
    </div>
  `, (body) => {
    renderQrInto(body.querySelector("#qr-target"), shareUrl);
    body.querySelector("#btn-copy-link").onclick = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(tr("toastLinkCopied"), "success");
      } catch {
        showToast(tr("toastRoomCode", { code }), "success");
      }
    };
  });
}

function openIdentityModal() {
  const room = appState.room;
  if (!room) return;
  openModal(tr("whoAreYou"), `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">${esc(tr("whoDesc"))}</p>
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
        ${esc(tr("bankerScreen"))}
      </button>
      <button type="button" class="btn btn-teal btn-full" id="id-manage-players" style="margin-top:4px;">
        ${esc(tr("managePlayersTitle"))}
      </button>
    </div>
  `, (body) => {
    body.querySelector("#id-manage-players").onclick = openPlayersModal;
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
  openModal(tr("activeEventTitle"), `
    <p style="margin-top:0;font-size:13px;color:var(--muted);">${esc(tr("activeEventDesc"))}</p>
    <div style="display:grid;gap:7px;">
      <button type="button" class="btn btn-ghost btn-full ev-pick" data-ev="">${esc(tr("clearActiveEvent"))}</button>
      ${EVENT_CARDS.map((raw) => {
        const e = getEventInfo(raw);
        const active = e.id === curId;
        return `
          <button type="button" class="ev-card-btn ev-pick ${active ? "selected" : ""}" data-ev="${esc(e.id)}">
            <div class="ev-card-head">
              <span>${esc(e.displayName)}</span>
              ${active ? `<span class="event-tag">${esc(tr("eventActiveBadge"))}</span>` : ""}
            </div>
            <div class="ev-card-text">${esc(e.displayText)}</div>
          </button>
        `;
      }).join("")}
    </div>
  `, (body) => {
    body.querySelectorAll(".ev-pick").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.ev;
        const chosen = id ? getEventInfo(EVENT_BY_ID[id]) : null;
        await runMutation(
          (r) => setActiveEvent(r, id),
          chosen ? tr("toastEventSet", { name: chosen.displayName }) : tr("toastEventCleared")
        );
        closeModal();
      };
    });
  });
}

function openTransferModal({ from, to, amount = "", note = "" }) {
  const room = appState.room;
  const partyOptions = (selected) => `
    <option value="${BANK}" ${selected === BANK ? "selected" : ""}>🏦 ${esc(tr("bankName"))}</option>
    ${room.players.filter((p) => !p.bankrupt).map((p) => `
      <option value="${esc(p.id)}" ${selected === p.id ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>
    `).join("")}
  `;

  openModal(tr("txTitle"), `
    <div class="row" style="align-items:flex-end;">
      <div>
        <label class="field-label" style="margin-top:0;">${esc(tr("txFrom"))}</label>
        <select id="tx-from">${partyOptions(from)}</select>
      </div>
      <button type="button" class="btn btn-ghost" id="tx-swap" style="flex:0 0 44px;padding:0;" title="Swap">⇄</button>
      <div>
        <label class="field-label" style="margin-top:0;">${esc(tr("txTo"))}</label>
        <select id="tx-to">${partyOptions(to)}</select>
      </div>
    </div>

    <label class="field-label">${esc(tr("txAmount"))}</label>
    <input type="number" id="tx-amount" inputmode="numeric" min="1" step="1" placeholder="0" value="${esc(amount)}" style="font-size:22px;font-weight:900;text-align:center;" />

    <div class="chip-wrap" style="margin:10px 0;">
      ${[10, 50, 100, 200, 500].map((v) => `<button type="button" class="chip add-amt" data-v="${v}">+$${v}</button>`).join("")}
      <button type="button" class="chip" id="tx-clear">${esc(tr("txClear"))}</button>
    </div>

    <label class="field-label">${esc(tr("txNote"))}</label>
    <input type="text" id="tx-note" maxlength="60" placeholder="${esc(tr("txNotePlaceholder"))}" value="${esc(note)}" />

    <button type="button" class="btn btn-primary btn-full" id="tx-send" style="margin-top:12px;">${esc(tr("txSend"))}</button>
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
        tr("toastTxDone")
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
  if (active.length < 2) return showToast(tr("errNeedTwoActive"), "error");
  const meId = activePlayerOrFirst();
  const other = active.find((p) => p.id !== meId) || active[1];

  openModal(tr("splitTitle"), `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">${esc(tr("splitDesc"))}</p>
    <div class="row">
      <div>
        <label class="field-label" style="margin-top:0;">${esc(tr("splitPlayerA"))}</label>
        <select id="sp-a">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
      </div>
      <div>
        <label class="field-label" style="margin-top:0;">${esc(tr("splitPlayerB"))}</label>
        <select id="sp-b">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === other.id ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
      </div>
    </div>
    <div id="sp-preview" class="mode-banner" style="margin-top:10px;"></div>
    <button type="button" class="btn btn-primary btn-full" id="sp-go">${esc(tr("splitConfirm"))}</button>
  `, (body) => {
    const selA = body.querySelector("#sp-a");
    const selB = body.querySelector("#sp-b");
    const prev = body.querySelector("#sp-preview");
    const updatePreview = () => {
      const a = getPlayer(appState.room, selA.value);
      const b = getPlayer(appState.room, selB.value);
      if (!a || !b || a.id === b.id) {
        prev.textContent = tr("splitNeedDiff");
        return;
      }
      const total = a.balance + b.balance;
      prev.textContent = tr("splitPreview", {
        total: fmtMoney(total),
        aName: a.name,
        aAmt: fmtMoney(Math.ceil(total / 2)),
        bName: b.name,
        bAmt: fmtMoney(Math.floor(total / 2))
      });
    };
    selA.onchange = updatePreview;
    selB.onchange = updatePreview;
    updatePreview();
    body.querySelector("#sp-go").onclick = async () => {
      const res = await runMutation((r) => applySplit(r, selA.value, selB.value), tr("toastSplitDone"));
      if (res) { playChime("coin"); closeModal(); }
    };
  });
}

function openEveryoneModal(direction, amount, cardName) {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  const displayName = cardTitle(cardName, CHANCE_VI[cardName]?.viName, appState.lang);
  openModal(tr("chanceModalTitle", { name: displayName }), `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">
      ${esc(direction === "collect" ? tr("everyoneCollectDesc", { amt: amount }) : tr("everyonePayDesc", { amt: amount }))}
    </p>
    <label class="field-label">${esc(tr("activePlayerLabel"))}</label>
    <select id="ev-actor">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <button type="button" class="btn btn-primary btn-full" id="ev-go" style="margin-top:12px;">${esc(tr("applyCardBtn", { name: displayName }))}</button>
  `, (body) => {
    body.querySelector("#ev-go").onclick = async () => {
      const actorId = body.querySelector("#ev-actor").value;
      const res = await runMutation(
        (r) => applyEveryoneTransfer(r, { actorId, direction, amount, note: cardName }),
        tr("toastCardApplied", { name: displayName })
      );
      if (res) { playChime("coin"); closeModal(); }
    };
  });
}

function openExtremeTransferModal(kind) {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  if (active.length < 2) return showToast(tr("errNeedTwoActive"), "error");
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
  openModal(tr("backTaxTitle"), `
    <label class="field-label" style="margin-top:0;">${esc(tr("targetPlayerLabel"))}</label>
    <select id="bt-player">${active.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">${esc(tr("propsOwnedLabel"))}</label>
    <input type="number" id="bt-count" min="1" max="16" value="2" />
    <div id="bt-total" class="mode-banner" style="margin-top:10px;">${esc(tr("backTaxTotal", { total: "$100" }))}</div>
    <button type="button" class="btn btn-primary btn-full" id="bt-go">${esc(tr("backTaxBtn"))}</button>
  `, (body) => {
    const cnt = body.querySelector("#bt-count");
    const tot = body.querySelector("#bt-total");
    cnt.oninput = () => { tot.textContent = tr("backTaxTotal", { total: fmtMoney((Number(cnt.value) || 0) * 50) }); };
    body.querySelector("#bt-go").onclick = async () => {
      const from = body.querySelector("#bt-player").value;
      const n = Number(cnt.value);
      const res = await runMutation(
        (r) => applyTransfer(r, { from, to: BANK, amount: n * 50, note: `Back Tax (${n} plots)` }),
        tr("toastBackTax")
      );
      if (res) closeModal();
    };
  });
}

function openSpin10Modal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  openModal(tr("spin10Title"), `
    <label class="field-label" style="margin-top:0;">${esc(tr("payingPlayerLabel"))}</label>
    <select id="s10-player">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">${esc(tr("wheelResultLabel"))}</label>
    <div class="chip-wrap" style="margin:6px 0 12px 0;">
      ${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="chip s10-num" data-n="${n}">${n} ($${n * 10})</button>`).join("")}
    </div>
    <input type="number" id="s10-custom" min="1" max="6" value="4" placeholder="${esc(tr("spinNumberPlaceholder"))}" />
    <button type="button" class="btn btn-primary btn-full" id="s10-go" style="margin-top:10px;">${esc(tr("payBankBtn"))}</button>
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
        tr("toastPaidBank", { amt: n * 10 })
      );
      if (res) closeModal();
    };
  });
}

function openPlayersModal() {
  const room = appState.room;
  if (!room) return;
  const usedColors = new Set(room.players.map((p) => p.color));
  const freeColors = FLAG_COLORS.filter((c) => !usedColors.has(c.id));
  const canRemove = room.players.length > 2;

  openModal(tr("managePlayersTitle"), `
    <p style="margin-top:0;font-size:13px;color:var(--muted);">${esc(tr("managePlayersDesc"))}</p>
    <div style="display:grid;gap:7px;margin-bottom:14px;">
      ${room.players.map((p) => {
        const col = COLOR_BY_ID[p.color] || COLOR_BY_ID.red;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:var(--cream);border:1.5px solid var(--border);border-left:5px solid ${col.hex};border-radius:10px;">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.name)}</div>
              <div style="font-size:12px;color:var(--muted);">${fmtMoney(p.balance)}${p.bankrupt ? ` · ${esc(tr("bankruptLabel"))}` : ""}</div>
            </div>
            <button type="button" class="btn btn-danger btn-sm rm-player" data-pid="${esc(p.id)}" data-name="${esc(p.name)}" ${canRemove ? "" : "disabled"}>
              ${esc(tr("removePlayerBtn"))}
            </button>
          </div>
        `;
      }).join("")}
      ${canRemove ? "" : `<div style="font-size:12px;color:var(--muted);text-align:center;">${esc(tr("minTwoPlayersNote"))}</div>`}
    </div>

    ${freeColors.length ? `
      <div style="border-top:1px solid var(--border);padding-top:12px;">
        <div class="panel-title" style="margin-bottom:6px;">${esc(tr("addPlayerHeader"))}</div>
        <label class="field-label" style="margin-top:0;">${esc(tr("playerNameLabel"))}</label>
        <input type="text" id="add-p-name" maxlength="24" placeholder="${esc(tr("playerDefault", { n: room.players.length + 1 }))}" />
        <label class="field-label">${esc(tr("flagColorLabel"))}</label>
        <div class="chip-wrap" id="add-p-colors" style="margin-bottom:12px;">
          ${freeColors.map((c, idx) => {
            const label = appState.lang === "vi" ? COLOR_VI[c.id] : c.label;
            return `
              <button type="button" class="chip add-col-pick ${idx === 0 ? "active" : ""}" data-color="${esc(c.id)}" style="display:inline-flex;align-items:center;gap:6px;">
                <span class="flag-dot" style="background:${c.hex};border:1px solid rgba(255,255,255,0.6);"></span>
                ${esc(label)}
              </button>
            `;
          }).join("")}
        </div>
        <button type="button" class="btn btn-primary btn-full" id="add-p-go">${esc(tr("addPlayerConfirm"))}</button>
      </div>
    ` : `<div class="mode-banner" style="margin:0;">${esc(tr("roomFullNote"))}</div>`}
  `, (body) => {
    body.querySelectorAll(".rm-player").forEach((btn) => {
      btn.onclick = async () => {
        const pid = btn.dataset.pid;
        const pname = btn.dataset.name;
        const res = await runMutation(
          (r) => removePlayerFromRoom(r, pid),
          tr("toastPlayerRemoved", { name: pname })
        );
        if (res) {
          if (appState.myPlayerId === pid) {
            appState.myPlayerId = "";
            appState.lastBalance = null;
            saveSession({ code: appState.roomCode, myPlayerId: "", forceLocal: appState.forceLocal });
            render();
          }
          openPlayersModal();
        }
      };
    });

    if (freeColors.length) {
      let chosenColor = freeColors[0].id;
      body.querySelectorAll(".add-col-pick").forEach((btn) => {
        btn.onclick = () => {
          chosenColor = btn.dataset.color;
          body.querySelectorAll(".add-col-pick").forEach((b) =>
            b.classList.toggle("active", b === btn)
          );
        };
      });
      body.querySelector("#add-p-go").onclick = async () => {
        const rawName = body.querySelector("#add-p-name").value.trim();
        const name = rawName || tr("playerDefault", { n: appState.room.players.length + 1 });
        const res = await runMutation(
          (r) => addPlayerToRoom(r, { name, color: chosenColor }),
          tr("toastPlayerAdded", { name })
        );
        if (res) {
          playChime("coin");
          openPlayersModal();
        }
      };
    }
  });
}

function openRematchModal() {
  openModal(tr("rematchModalTitle"), `
    <p style="margin-top:0;font-size:13.5px;color:var(--muted);">${tr("rematchModalDesc", { code: esc(appState.room.code) })}</p>
    <div class="row">
      <button type="button" class="btn btn-ghost" id="rm-cancel">${esc(tr("cancel"))}</button>
      <button type="button" class="btn btn-primary" id="rm-go">${esc(tr("rematchConfirm"))}</button>
    </div>
  `, (body) => {
    body.querySelector("#rm-cancel").onclick = closeModal;
    body.querySelector("#rm-go").onclick = async () => {
      const res = await runMutation((r) => resetGameForRematch(r), tr("toastRematch"));
      if (res) {
        playChime("coin");
        closeModal();
      }
    };
  });
}

function openBankruptcyModal() {
  const active = appState.room.players.filter((p) => !p.bankrupt);
  if (active.length < 2) return showToast(tr("toastAlreadyWinner"), "success");
  const meId = activePlayerOrFirst();

  openModal(tr("bankruptTitle"), `
    <p style="margin-top:0;font-size:13px;color:var(--muted);">${esc(tr("bankruptDesc"))}</p>
    <label class="field-label" style="margin-top:0;">${esc(tr("bankruptPlayerLabel"))}</label>
    <select id="bk-debtor">${active.map((p) => `<option value="${esc(p.id)}" ${p.id === meId ? "selected" : ""}>${esc(p.name)} (${fmtMoney(p.balance)})</option>`).join("")}</select>
    <label class="field-label">${esc(tr("owedToLabel"))}</label>
    <select id="bk-creditor">
      <option value="${BANK}">${esc(tr("bankAuctionOpt"))}</option>
      ${active.map((p) => `<option value="${esc(p.id)}">${esc(tr("creditorOpt", { name: p.name }))}</option>`).join("")}
    </select>
    <button type="button" class="btn btn-danger btn-full" id="bk-go" style="margin-top:12px;">${esc(tr("bankruptConfirm"))}</button>
  `, (body) => {
    body.querySelector("#bk-go").onclick = async () => {
      const debtorId = body.querySelector("#bk-debtor").value;
      const creditorId = body.querySelector("#bk-creditor").value;
      const res = await runMutation((r) => declareBankruptcy(r, { debtorId, creditorId }), tr("toastBankrupt"));
      if (res) closeModal();
    };
  });
}

function openCityModal(cityId) {
  const room = appState.room;
  const city = getCityInfo(CITY_BY_ID[cityId]);
  const active = room.players.filter((p) => !p.bankrupt);
  const meId = activePlayerOrFirst();
  const halfUpgrade = Math.ceil(city.upgrade / 2);
  const rentLabels = getRentLabels();

  openModal(`${city.name} — ${city.landmark}`, `
    <div style="display:flex;justify-content:space-between;background:${city.hex};color:#fff;padding:8px 12px;border-radius:10px;font-weight:800;font-size:13.5px;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
      <span>${esc(tr("citySetBanner", { group: city.group }))}</span>
      <span>${esc(tr("cityPlotUpgrade", { price: fmtMoney(city.price), upgrade: fmtMoney(city.upgrade) }))}</span>
    </div>

    <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;margin-bottom:5px;">${esc(tr("cityRentHeader"))}</div>
    ${rentLabels.map((lbl, idx) => {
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

    <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;margin:12px 0 6px 0;">${esc(tr("cityActionsHeader", { name: getPlayer(room, meId)?.name || tr("selectFallback") }))}</div>
    <div class="chip-wrap">
      <button type="button" class="chip" id="c-buy">${esc(tr("btnBuyPlot", { amt: fmtMoney(city.price) }))}</button>
      <button type="button" class="chip" id="c-upg">${esc(tr("btnUpgrade", { amt: fmtMoney(city.upgrade) }))}</button>
      <button type="button" class="chip" id="c-sell">${esc(tr("btnSellBldg", { amt: fmtMoney(halfUpgrade) }))}</button>
      <button type="button" class="chip" id="c-mort">${esc(tr("btnMortgage", { amt: fmtMoney(city.mortgage) }))}</button>
      <button type="button" class="chip" id="c-red">${esc(tr("btnRedeem", { amt: fmtMoney(city.redemption) }))}</button>
      <button type="button" class="chip" id="c-auc" style="background:var(--teal);color:#fff;border-color:var(--teal);">${esc(tr("btnStartAuction", { amt: fmtMoney(Math.round(city.price / 2)) }))}</button>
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
      const res = await runMutation((r) => startAuction(r, city.id), tr("toastAuctionStarted", { name: city.name }));
      if (res) closeModal();
    };
  });
}

function openCustomQAModal() {
  const customList = appState.room.qa.customQuestions;
  openModal(tr("customQaTitle"), `
    <label class="field-label" style="margin-top:0;">${esc(tr("customQaTopic"))}</label>
    <input type="text" id="cq-city" maxlength="32" placeholder="${esc(tr("customQaTopicPlaceholder"))}" value="${appState.lang === "vi" ? "Tự thêm" : "Custom"}" />
    <label class="field-label">${esc(tr("customQaQuestion"))}</label>
    <textarea id="cq-q" rows="2" maxlength="220" placeholder="${esc(tr("customQaQuestionPlaceholder"))}"></textarea>
    <div class="row">
      <div><label class="field-label">${esc(tr("customQaOptA"))}</label><input type="text" id="cq-a" maxlength="90" /></div>
      <div><label class="field-label">${esc(tr("customQaOptB"))}</label><input type="text" id="cq-b" maxlength="90" /></div>
    </div>
    <div class="row">
      <div>
        <label class="field-label">${esc(tr("customQaCorrect"))}</label>
        <select id="cq-ans"><option value="A">A</option><option value="B">B</option></select>
      </div>
      <div>
        <label class="field-label">${esc(tr("customQaFact"))}</label>
        <input type="text" id="cq-fact" maxlength="180" placeholder="${esc(tr("customQaFactPlaceholder"))}" />
      </div>
    </div>
    <button type="button" class="btn btn-qa btn-full" id="cq-add" style="margin-top:10px;">${esc(tr("customQaAdd"))}</button>

    ${customList.length ? `
      <div style="margin-top:14px;">
        <div class="panel-title">${esc(tr("customQaListTitle", { n: customList.length }))}</div>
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
      }), tr("toastCustomAdded"));
      if (res) openCustomQAModal();
    };
    body.querySelectorAll(".cq-del").forEach((btn) => {
      btn.onclick = async () => {
        await runMutation((r) => deleteCustomQuestion(r, btn.dataset.id), tr("toastCustomRemoved"));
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
  syncDocLang();
  render();
  const urlCode = sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));
  if (urlCode.length >= 4) {
    try {
      const found = await fetchRoom(urlCode);
      if (found) {
        const prev = loadSession();
        const savedId = prev && prev.code === urlCode ? (prev.myPlayerId || "") : "";
        await enterRoom(urlCode, savedId, getSyncMode() === "local", found);
        if (!savedId) openIdentityModal();
      } else {
        showToast(tr("errRoomNotFound", { code: urlCode }), "error");
      }
    } catch (err) {
      showToast(localizeError(err.message, appState.lang) || tr("errLoad"), "error");
    }
  }
}

boot();
