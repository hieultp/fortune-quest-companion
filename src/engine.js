import { CITIES, EVENT_CARDS, EXPANDED_QA, OFFICIAL_QA, STARTING_CASH } from "./data.js";

export const BANK = "bank";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes ambiguous 0/O/1/I
const MAX_LEDGER = 60;
const MAX_AMOUNT = 1_000_000;
const MAX_CUSTOM_QA = 100;

const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]));
const EVENT_BY_ID = Object.fromEntries(EVENT_CARDS.map((e) => [e.id, e]));

export function generateRoomCode(rng = Math.random) {
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[Math.floor(rng() * CODE_CHARS.length)];
  }
  return code;
}

export function sanitizeRoomCode(raw) {
  return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined);
  return Object.values(val);
}

// Firebase RTDB strips empty arrays and null keys; normalize on every read/write.
export function normalizeRoom(raw) {
  if (!raw || !raw.code) return null;
  const players = toArray(raw.players).map((p) => ({
    id: String(p.id),
    name: String(p.name || "Player").slice(0, 24),
    color: String(p.color || "red"),
    balance: Number.isFinite(Number(p.balance)) ? Math.round(Number(p.balance)) : 0,
    bankrupt: Boolean(p.bankrupt)
  }));
  const qa = raw.qa || {};
  return {
    code: String(raw.code),
    createdAt: Number(raw.createdAt) || Date.now(),
    updatedAt: Number(raw.updatedAt) || Date.now(),
    activeEventId: typeof raw.activeEventId === "string" ? raw.activeEventId : "",
    players,
    ledger: toArray(raw.ledger),
    auction: raw.auction && raw.auction.cityId ? { ...raw.auction } : null,
    qa: {
      includeOfficial: qa.includeOfficial !== false,
      askedIds: toArray(qa.askedIds).map(String),
      customQuestions: toArray(qa.customQuestions),
      current: qa.current && qa.current.id ? { ...qa.current } : null
    }
  };
}

function cloneRoom(room) {
  return JSON.parse(JSON.stringify(normalizeRoom(room)));
}

function makeId(prefix, now = Date.now(), rng = Math.random) {
  return `${prefix}-${now.toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`;
}

export function createRoom(code, playerSpecs, now = Date.now()) {
  const cleanCode = sanitizeRoomCode(code);
  if (cleanCode.length < 4) throw new Error("Room code must be at least 4 characters.");
  if (!Array.isArray(playerSpecs) || playerSpecs.length < 2 || playerSpecs.length > 4) {
    throw new Error("Fortune Quest supports 2 to 4 moving players.");
  }
  const seenColors = new Set();
  const players = playerSpecs.map((spec, idx) => {
    const name = String(spec.name || `Player ${idx + 1}`).trim().slice(0, 24);
    if (!name) throw new Error(`Player ${idx + 1} needs a name.`);
    const color = String(spec.color || "");
    if (!["red", "yellow", "blue", "green"].includes(color)) {
      throw new Error(`Invalid flag color: ${color}`);
    }
    if (seenColors.has(color)) throw new Error(`Duplicate flag color: ${color}`);
    seenColors.add(color);
    return {
      id: `p${idx + 1}`,
      name,
      color,
      balance: STARTING_CASH,
      bankrupt: false
    };
  });

  return {
    code: cleanCode,
    createdAt: now,
    updatedAt: now,
    activeEventId: "",
    players,
    ledger: [
      {
        id: `init-${now}`,
        ts: now,
        label: `Game started · Each player received $${STARTING_CASH.toLocaleString()}`,
        deltas: {},
        reversible: false
      }
    ],
    auction: null,
    qa: {
      includeOfficial: true,
      askedIds: [],
      customQuestions: [],
      current: null
    }
  };
}

export function resetGameForRematch(room, now = Date.now()) {
  const next = cloneRoom(room);
  next.activeEventId = "";
  next.auction = null;
  next.qa.current = null;
  next.players = next.players.map((p) => ({
    ...p,
    balance: STARTING_CASH,
    bankrupt: false
  }));
  next.ledger = [
    {
      id: `rematch-${now}`,
      ts: now,
      label: `Rematch started · Each player received $${STARTING_CASH.toLocaleString()}`,
      deltas: {},
      reversible: false
    }
  ];
  next.updatedAt = now;
  return next;
}

export function addPlayerToRoom(room, { name, color } = {}, now = Date.now(), rng = Math.random) {
  const next = cloneRoom(room);
  if (next.players.length >= 4) {
    throw new Error("Room already has the maximum 4 players.");
  }
  const cleanName = String(name || "").trim().slice(0, 24);
  if (!cleanName) throw new Error("Player needs a name.");

  const usedColors = new Set(next.players.map((p) => p.color));
  const allColors = ["red", "yellow", "blue", "green"];
  const chosenColor = color ? String(color) : allColors.find((c) => !usedColors.has(c));
  if (!allColors.includes(chosenColor)) throw new Error(`Invalid flag color: ${chosenColor}`);
  if (usedColors.has(chosenColor)) throw new Error(`Duplicate flag color: ${chosenColor}`);

  // Unique short ID (<= 12 chars, satisfies Firebase rules) that never collides with removed players.
  const id = `p${now.toString(36).slice(-5)}${Math.floor(rng() * 1296).toString(36)}`;
  next.players.push({
    id,
    name: cleanName,
    color: chosenColor,
    balance: STARTING_CASH,
    bankrupt: false
  });
  next.ledger = [
    {
      id: makeId("join", now, rng),
      ts: now,
      label: `${cleanName} joined the room ($${STARTING_CASH.toLocaleString()})`,
      deltas: {},
      reversible: false
    },
    ...next.ledger
  ].slice(0, MAX_LEDGER);
  next.updatedAt = now;
  return next;
}

export function removePlayerFromRoom(room, playerId, now = Date.now(), rng = Math.random) {
  const next = cloneRoom(room);
  if (next.players.length <= 2) {
    throw new Error("At least 2 players are required.");
  }
  const target = getPlayer(next, playerId);
  if (!target) throw new Error("Player not found.");
  if (next.auction && next.auction.bidderId === playerId) {
    throw new Error("Settle or cancel the active auction before removing the high bidder.");
  }

  next.players = next.players.filter((p) => p.id !== playerId);
  if (next.qa.current && next.qa.current.playerId === playerId) {
    next.qa.current.playerId = "";
  }
  // Prevent undoing past transfers involving a removed player (avoids creating/destroying money).
  next.ledger = next.ledger.map((e) =>
    e.reversible && e.deltas && Object.prototype.hasOwnProperty.call(e.deltas, playerId)
      ? { ...e, reversible: false }
      : e
  );
  next.ledger = [
    {
      id: makeId("leave", now, rng),
      ts: now,
      label: `${target.name} left the room`,
      deltas: {},
      reversible: false
    },
    ...next.ledger
  ].slice(0, MAX_LEDGER);
  next.updatedAt = now;
  return next;
}

export function getPlayer(room, id) {
  return room.players.find((p) => p.id === id) || null;
}

export function getEffectiveRent(cityId, levelIndex, activeEventId) {
  const city = CITY_BY_ID[cityId];
  if (!city) throw new Error("Unknown city.");
  if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= city.rent.length) {
    throw new Error("Invalid rent tier.");
  }
  const base = city.rent[levelIndex];
  const ev = EVENT_BY_ID[activeEventId];
  const delta = ev ? ev.rentDelta : 0;
  return {
    base,
    delta,
    eventName: delta !== 0 && ev ? ev.name : "",
    total: Math.max(0, base + delta)
  };
}

function validateAmount(amount) {
  const n = Number(amount);
  if (!Number.isInteger(n) || n <= 0 || n > MAX_AMOUNT) {
    throw new Error("Enter a whole dollar amount between $1 and $1,000,000.");
  }
  return n;
}

function applyDeltas(room, deltas, label, { now = Date.now(), rng = Math.random, reversible = true, extra = null } = {}) {
  const next = cloneRoom(room);
  for (const [pid, delta] of Object.entries(deltas)) {
    if (pid === BANK) continue;
    const p = getPlayer(next, pid);
    if (!p) throw new Error(`Player not found: ${pid}`);
    if (p.bankrupt) throw new Error(`${p.name} is bankrupt.`);
    const newBal = p.balance + delta;
    if (newBal < 0) {
      throw new Error(`${p.name} only has $${p.balance.toLocaleString()} (needs $${Math.abs(delta).toLocaleString()}).`);
    }
    if (newBal > MAX_AMOUNT) {
      throw new Error("Balance limit exceeded.");
    }
    p.balance = newBal;
  }

  const entry = {
    id: makeId("tx", now, rng),
    ts: now,
    label: String(label || "Transfer").slice(0, 120),
    deltas,
    reversible,
    ...(extra || {})
  };
  next.ledger = [entry, ...next.ledger].slice(0, MAX_LEDGER);
  next.updatedAt = now;
  return next;
}

export function applyTransfer(room, { from, to, amount, note = "" }, now = Date.now(), rng = Math.random) {
  const amt = validateAmount(amount);
  if (from === to) throw new Error("Sender and recipient must be different.");
  const fromName = from === BANK ? "Bank" : getPlayer(room, from)?.name;
  const toName = to === BANK ? "Bank" : getPlayer(room, to)?.name;
  if (!fromName || !toName) throw new Error("Invalid sender or recipient.");

  const deltas = {};
  if (from !== BANK) deltas[from] = -amt;
  if (to !== BANK) deltas[to] = amt;

  const suffix = note.trim() ? ` · ${note.trim()}` : "";
  const label = `${fromName} → ${toName} $${amt.toLocaleString()}${suffix}`;
  return applyDeltas(room, deltas, label, { now, rng, reversible: true });
}

// Item Card: "Combine your money with a target player and split the total with them."
export function applySplit(room, playerAId, playerBId, now = Date.now(), rng = Math.random) {
  if (playerAId === playerBId) throw new Error("Choose two different players to split.");
  const a = getPlayer(room, playerAId);
  const b = getPlayer(room, playerBId);
  if (!a || !b) throw new Error("Invalid players.");
  if (a.bankrupt || b.bankrupt) throw new Error("Cannot split with a bankrupt player.");

  const total = a.balance + b.balance;
  // Conserves exact dollars: odd $1 stays with playerA (card user)
  const newA = Math.ceil(total / 2);
  const newB = Math.floor(total / 2);
  const deltas = {
    [a.id]: newA - a.balance,
    [b.id]: newB - b.balance
  };
  const label = `Split: ${a.name} ($${newA.toLocaleString()}) & ${b.name} ($${newB.toLocaleString()})`;
  return applyDeltas(room, deltas, label, { now, rng, reversible: true });
}

// Chance Cards: Dividend (collect $50 from each) & Big Buyer (pay $50 to each).
export function applyEveryoneTransfer(room, { actorId, direction, amount, note = "" }, now = Date.now(), rng = Math.random) {
  const amt = validateAmount(amount);
  const actor = getPlayer(room, actorId);
  if (!actor || actor.bankrupt) throw new Error("Invalid active player.");
  const others = room.players.filter((p) => p.id !== actorId && !p.bankrupt);
  if (others.length === 0) throw new Error("No other active players.");

  const deltas = {};
  if (direction === "collect") {
    deltas[actorId] = amt * others.length;
    for (const o of others) deltas[o.id] = -amt;
  } else if (direction === "pay") {
    deltas[actorId] = -amt * others.length;
    for (const o of others) deltas[o.id] = amt;
  } else {
    throw new Error("Invalid direction.");
  }

  const verb = direction === "collect" ? "collected" : "paid";
  const prep = direction === "collect" ? "from" : "to";
  const suffix = note.trim() ? ` · ${note.trim()}` : "";
  const label = `${actor.name} ${verb} $${amt} ${prep} each player${suffix}`;
  return applyDeltas(room, deltas, label, { now, rng, reversible: true });
}

export function declareBankruptcy(room, { debtorId, creditorId = BANK }, now = Date.now(), rng = Math.random) {
  const next = cloneRoom(room);
  const debtor = getPlayer(next, debtorId);
  if (!debtor) throw new Error("Player not found.");
  if (debtor.bankrupt) throw new Error(`${debtor.name} is already bankrupt.`);
  if (debtorId === creditorId) throw new Error("Debtor and creditor cannot be the same.");

  const remaining = debtor.balance;
  const deltas = {};
  if (remaining > 0) {
    deltas[debtorId] = -remaining;
    debtor.balance = 0;
  }

  let creditorName = "Bank";
  if (creditorId !== BANK) {
    const creditor = getPlayer(next, creditorId);
    if (!creditor || creditor.bankrupt) throw new Error("Invalid creditor.");
    creditorName = creditor.name;
    if (remaining > 0) {
      deltas[creditorId] = remaining;
      creditor.balance += remaining;
    }
  }

  debtor.bankrupt = true;
  const entry = {
    id: makeId("bk", now, rng),
    ts: now,
    label: `${debtor.name} declared bankrupt to ${creditorName} ($${remaining.toLocaleString()} transferred)`,
    deltas,
    reversible: true,
    bankruptPlayerId: debtorId
  };
  next.ledger = [entry, ...next.ledger].slice(0, MAX_LEDGER);
  next.updatedAt = now;
  return next;
}

export function undoLastLedgerEntry(room, now = Date.now()) {
  const next = cloneRoom(room);
  const idx = next.ledger.findIndex((e) => e.reversible && !e.undone);
  if (idx === -1) throw new Error("Nothing to undo.");

  const entry = next.ledger[idx];
  if (entry.bankruptPlayerId) {
    const p = getPlayer(next, entry.bankruptPlayerId);
    if (p) p.bankrupt = false;
  }

  const deltas = entry.deltas || {};
  for (const [pid, delta] of Object.entries(deltas)) {
    if (pid === BANK) continue;
    const p = getPlayer(next, pid);
    if (!p) continue;
    if (p.balance - delta < 0) {
      throw new Error(`Cannot undo: ${p.name} has already spent part of those funds.`);
    }
  }
  for (const [pid, delta] of Object.entries(deltas)) {
    if (pid === BANK) continue;
    const p = getPlayer(next, pid);
    if (p) p.balance -= delta;
  }

  entry.undone = true;
  next.ledger = [
    {
      id: `undo-${now.toString(36)}`,
      ts: now,
      label: `Undid: ${entry.label}`,
      deltas: {},
      reversible: false
    },
    ...next.ledger
  ].slice(0, MAX_LEDGER);
  next.updatedAt = now;
  return next;
}

export function setActiveEvent(room, eventId, now = Date.now()) {
  const next = cloneRoom(room);
  if (eventId && !EVENT_BY_ID[eventId]) throw new Error("Unknown event card.");
  next.activeEventId = eventId || "";
  next.updatedAt = now;
  return next;
}

// --- Auction (Official rules: starts at 50% of selling price, $1 min increment) ---
export function startAuction(room, cityId, now = Date.now()) {
  const city = CITY_BY_ID[cityId];
  if (!city) throw new Error("Unknown city.");
  const next = cloneRoom(room);
  next.auction = {
    cityId,
    startPrice: Math.round(city.price / 2),
    currentBid: 0,
    bidderId: "",
    startedAt: now
  };
  next.updatedAt = now;
  return next;
}

export function placeBid(room, { bidderId, amount }, now = Date.now()) {
  const next = cloneRoom(room);
  if (!next.auction) throw new Error("No active auction.");
  const amt = validateAmount(amount);
  const bidder = getPlayer(next, bidderId);
  if (!bidder || bidder.bankrupt) throw new Error("Invalid bidder.");
  const minRequired = next.auction.currentBid === 0
    ? next.auction.startPrice
    : next.auction.currentBid + 1;
  if (amt < minRequired) {
    throw new Error(`Minimum bid is $${minRequired.toLocaleString()}.`);
  }
  if (bidder.balance < amt) {
    throw new Error(`${bidder.name} only has $${bidder.balance.toLocaleString()}.`);
  }
  next.auction.currentBid = amt;
  next.auction.bidderId = bidderId;
  next.updatedAt = now;
  return next;
}

export function settleAuction(room, { cancel = false } = {}, now = Date.now(), rng = Math.random) {
  if (!room.auction) throw new Error("No active auction.");
  const auction = room.auction;
  const city = CITY_BY_ID[auction.cityId];
  let next = cloneRoom(room);
  next.auction = null;

  if (!cancel && auction.bidderId && auction.currentBid > 0) {
    next = applyTransfer(
      next,
      { from: auction.bidderId, to: BANK, amount: auction.currentBid, note: `Auction won: ${city.name}` },
      now,
      rng
    );
  } else {
    next.updatedAt = now;
  }
  return next;
}

// --- Expanded Q&A Trivia ---
export function getQuestionPool(room) {
  const base = room.qa.includeOfficial ? [...OFFICIAL_QA, ...EXPANDED_QA] : [...EXPANDED_QA];
  return [...base, ...room.qa.customQuestions];
}

export function toggleOfficialQA(room, includeOfficial, now = Date.now()) {
  const next = cloneRoom(room);
  next.qa.includeOfficial = Boolean(includeOfficial);
  next.updatedAt = now;
  return next;
}

export function drawQuestion(room, { playerId = "", rng = Math.random, now = Date.now() } = {}) {
  const next = cloneRoom(room);
  const pool = getQuestionPool(next);
  if (pool.length === 0) throw new Error("No questions available.");

  const askedSet = new Set(next.qa.askedIds);
  let unasked = pool.filter((q) => !askedSet.has(q.id));
  let deckReset = false;
  if (unasked.length === 0) {
    next.qa.askedIds = [];
    unasked = pool;
    deckReset = true;
  }

  const picked = unasked[Math.floor(rng() * unasked.length)];
  // Flip A/B half the time on non-official questions so players can't game answer letters.
  const shouldSwap = !picked.official && rng() < 0.5;
  const a = shouldSwap ? picked.b : picked.a;
  const b = shouldSwap ? picked.a : picked.b;
  const ans = shouldSwap ? (picked.ans === "A" ? "B" : "A") : picked.ans;

  next.qa.askedIds.push(picked.id);
  next.qa.current = {
    id: picked.id,
    official: Boolean(picked.official),
    swapped: shouldSwap,
    city: picked.city,
    landmark: picked.landmark || "",
    q: picked.q,
    a,
    b,
    ans,
    fact: picked.fact || "",
    playerId: playerId || "",
    chosen: "",
    answered: false,
    correct: false,
    deckReset
  };
  next.updatedAt = now;
  return next;
}

export function answerQuestion(room, { choice, playerId = "", now = Date.now(), rng = Math.random }) {
  if (!room.qa.current) throw new Error("No active question.");
  if (room.qa.current.answered) throw new Error("Question already answered.");
  if (choice !== "A" && choice !== "B") throw new Error("Choose A or B.");

  let next = cloneRoom(room);
  const cur = next.qa.current;
  const responderId = playerId || cur.playerId;
  cur.chosen = choice;
  cur.answered = true;
  cur.correct = choice === cur.ans;

  if (cur.correct && responderId && getPlayer(next, responderId) && !getPlayer(next, responderId).bankrupt) {
    next = applyTransfer(
      next,
      { from: BANK, to: responderId, amount: 100, note: `Q&A correct (${cur.city})` },
      now,
      rng
    );
  } else {
    next.updatedAt = now;
  }
  return next;
}

export function clearCurrentQuestion(room, now = Date.now()) {
  const next = cloneRoom(room);
  next.qa.current = null;
  next.updatedAt = now;
  return next;
}

export function resetQAHistory(room, now = Date.now()) {
  const next = cloneRoom(room);
  next.qa.askedIds = [];
  next.qa.current = null;
  next.updatedAt = now;
  return next;
}

export function addCustomQuestion(room, { city, landmark = "", q, a, b, ans, fact = "" }, now = Date.now(), rng = Math.random) {
  const next = cloneRoom(room);
  if (next.qa.customQuestions.length >= MAX_CUSTOM_QA) {
    throw new Error(`Maximum ${MAX_CUSTOM_QA} custom questions per room.`);
  }
  const cleanQ = String(q || "").trim().slice(0, 220);
  const cleanA = String(a || "").trim().slice(0, 90);
  const cleanB = String(b || "").trim().slice(0, 90);
  const cleanCity = String(city || "Custom").trim().slice(0, 32);
  if (!cleanQ || !cleanA || !cleanB) throw new Error("Question, Option A, and Option B are required.");
  if (ans !== "A" && ans !== "B") throw new Error("Correct answer must be A or B.");

  next.qa.customQuestions.push({
    id: makeId("cst", now, rng),
    official: false,
    custom: true,
    city: cleanCity,
    landmark: String(landmark || "Custom").trim().slice(0, 40),
    q: cleanQ,
    a: cleanA,
    b: cleanB,
    ans,
    fact: String(fact || "").trim().slice(0, 180)
  });
  next.updatedAt = now;
  return next;
}

export function deleteCustomQuestion(room, questionId, now = Date.now()) {
  const next = cloneRoom(room);
  next.qa.customQuestions = next.qa.customQuestions.filter((q) => q.id !== questionId);
  next.updatedAt = now;
  return next;
}
