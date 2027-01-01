import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_QA, CHANCE_CARDS, CITIES, EVENT_CARDS, EXPANDED_QA, ITEM_CARDS, OFFICIAL_QA, RULES_SECTIONS, STARTING_CASH } from "../src/data.js";
import {
  CHANCE_VI,
  CITY_VI,
  EVENT_VI,
  ITEM_VI,
  localizeError,
  localizeLedgerLabel,
  normSearch,
  QA_VI,
  resolveLocalizedQA,
  RULES_VI
} from "../src/i18n.js";
import {
  addCustomQuestion,
  addPlayerToRoom,
  answerQuestion,
  applyEveryoneTransfer,
  applySplit,
  applyTransfer,
  BANK,
  createRoom,
  declareBankruptcy,
  deleteCustomQuestion,
  drawQuestion,
  generateRoomCode,
  getEffectiveRent,
  getPlayer,
  getQuestionPool,
  normalizeRoom,
  placeBid,
  removePlayerFromRoom,
  resetGameForRematch,
  resetQAHistory,
  setActiveEvent,
  settleAuction,
  startAuction,
  toggleOfficialQA,
  undoLastLedgerEntry
} from "../src/engine.js";

function makeSampleRoom() {
  return createRoom("K7MP", [
    { name: "Alice", color: "red" },
    { name: "Bob", color: "yellow" },
    { name: "Cara", color: "blue" },
    { name: "Dan", color: "green" }
  ], 1000);
}

test("data integrity: 16 cities, 10 events, 16 official + 100 expanded Q&A", () => {
  assert.equal(CITIES.length, 16);
  assert.equal(EVENT_CARDS.length, 10);
  assert.equal(OFFICIAL_QA.length, 16);
  assert.equal(EXPANDED_QA.length, 100);
  assert.equal(ALL_QA.length, 116);

  // Verify every city's mortgage = 50% price and redemption = ceil(1.1 * mortgage)
  for (const c of CITIES) {
    assert.equal(c.mortgage * 2, c.price, `${c.name} mortgage should be 50% of price`);
    assert.equal(c.redemption, Math.ceil((c.mortgage * 11) / 10), `${c.name} redemption should be +10% rounded up`);
    assert.equal(c.rent[1], c.rent[0] * 2, `${c.name} color set rent should double base rent`);
  }

  // Verify all Q&A ids are unique and answers are A or B
  const ids = new Set(ALL_QA.map((q) => q.id));
  assert.equal(ids.size, ALL_QA.length);
  for (const q of ALL_QA) {
    assert.ok(q.ans === "A" || q.ans === "B", `Invalid answer on ${q.id}`);
    assert.ok(q.q.length > 5 && q.a.length > 0 && q.b.length > 0, `Empty field on ${q.id}`);
  }
});

test("createRoom initializes $2,000 per player and rejects invalid configs", () => {
  const room = makeSampleRoom();
  assert.equal(room.players.length, 4);
  for (const p of room.players) {
    assert.equal(p.balance, STARTING_CASH);
    assert.equal(p.bankrupt, false);
  }
  assert.throws(() => createRoom("AB", [{ name: "A", color: "red" }, { name: "B", color: "blue" }]), /at least 4/);
  assert.throws(() => createRoom("ABCD", [{ name: "A", color: "red" }]), /2 to 4/);
  assert.throws(() => createRoom("ABCD", [{ name: "A", color: "red" }, { name: "B", color: "red" }]), /Duplicate/);
});

test("applyTransfer handles player-to-player, bank payouts, validation, and undo", () => {
  let room = makeSampleRoom();
  room = applyTransfer(room, { from: "p1", to: "p2", amount: 400, note: "Shanghai rent" }, 2000);
  assert.equal(getPlayer(room, "p1").balance, 1600);
  assert.equal(getPlayer(room, "p2").balance, 2400);

  room = applyTransfer(room, { from: BANK, to: "p1", amount: 200, note: "GO" }, 3000);
  assert.equal(getPlayer(room, "p1").balance, 1800);

  // Reject overdraft, non-integer, negative, and self-transfer
  assert.throws(() => applyTransfer(room, { from: "p1", to: "p2", amount: 9999 }), /only has/);
  assert.throws(() => applyTransfer(room, { from: "p1", to: "p2", amount: -10 }), /whole dollar/);
  assert.throws(() => applyTransfer(room, { from: "p1", to: "p2", amount: 12.5 }), /whole dollar/);
  assert.throws(() => applyTransfer(room, { from: "p1", to: "p1", amount: 50 }), /different/);

  // Undo reverses GO payout, then Shanghai rent
  room = undoLastLedgerEntry(room, 4000);
  assert.equal(getPlayer(room, "p1").balance, 1600);
  room = undoLastLedgerEntry(room, 5000);
  assert.equal(getPlayer(room, "p1").balance, 2000);
  assert.equal(getPlayer(room, "p2").balance, 2000);
});

test("applySplit conserves total dollars including odd sums and supports undo", () => {
  let room = makeSampleRoom();
  room = applyTransfer(room, { from: BANK, to: "p1", amount: 101 }, 2000); // p1=2101, p2=2000 -> total=4101
  room = applySplit(room, "p1", "p2", 3000);
  assert.equal(getPlayer(room, "p1").balance, 2051);
  assert.equal(getPlayer(room, "p2").balance, 2050);
  assert.equal(getPlayer(room, "p1").balance + getPlayer(room, "p2").balance, 4101);

  room = undoLastLedgerEntry(room, 4000);
  assert.equal(getPlayer(room, "p1").balance, 2101);
  assert.equal(getPlayer(room, "p2").balance, 2000);
});

test("applyEveryoneTransfer handles Dividend (+$50 ea) and Big Buyer (-$50 ea)", () => {
  let room = makeSampleRoom();
  room = applyEveryoneTransfer(room, { actorId: "p1", direction: "collect", amount: 50, note: "Dividend" }, 2000);
  assert.equal(getPlayer(room, "p1").balance, 2150);
  assert.equal(getPlayer(room, "p2").balance, 1950);
  assert.equal(getPlayer(room, "p3").balance, 1950);
  assert.equal(getPlayer(room, "p4").balance, 1950);

  room = applyEveryoneTransfer(room, { actorId: "p1", direction: "pay", amount: 50, note: "Big Buyer" }, 3000);
  assert.equal(getPlayer(room, "p1").balance, 2000);
  assert.equal(getPlayer(room, "p2").balance, 2000);
});

test("getEffectiveRent applies Rent Hike (+$20) and Rent Aid (-$20)", () => {
  assert.equal(getEffectiveRent("shanghai", 0, "").total, 40);
  assert.equal(getEffectiveRent("shanghai", 4, "rent-hike").total, 820);
  assert.equal(getEffectiveRent("kl", 0, "rent-aid").total, 2);
});

test("50% auction flow enforces starting price, $1 increments, cash check, and settlement", () => {
  let room = makeSampleRoom();
  room = startAuction(room, "shanghai", 2000);
  assert.equal(room.auction.startPrice, 200);

  assert.throws(() => placeBid(room, { bidderId: "p1", amount: 199 }), /Minimum bid is \$200/);
  room = placeBid(room, { bidderId: "p1", amount: 200 }, 2100);
  assert.throws(() => placeBid(room, { bidderId: "p2", amount: 200 }), /Minimum bid is \$201/);
  room = placeBid(room, { bidderId: "p2", amount: 250 }, 2200);
  assert.throws(() => placeBid(room, { bidderId: "p3", amount: 5000 }), /only has/);

  room = settleAuction(room, { cancel: false }, 2300);
  assert.equal(room.auction, null);
  assert.equal(getPlayer(room, "p2").balance, 1750);
});

test("declareBankruptcy transfers cash, marks player out, and is undoable", () => {
  let room = makeSampleRoom();
  room = declareBankruptcy(room, { debtorId: "p4", creditorId: "p1" }, 2000);
  assert.equal(getPlayer(room, "p4").bankrupt, true);
  assert.equal(getPlayer(room, "p4").balance, 0);
  assert.equal(getPlayer(room, "p1").balance, 4000);

  assert.throws(() => applyTransfer(room, { from: "p4", to: "p2", amount: 10 }), /bankrupt/);
  room = undoLastLedgerEntry(room, 3000);
  assert.equal(getPlayer(room, "p4").bankrupt, false);
  assert.equal(getPlayer(room, "p4").balance, 2000);
  assert.equal(getPlayer(room, "p1").balance, 2000);
});

test("Q&A draws without repeats, awards $100 once on correct, supports custom questions", () => {
  let room = makeSampleRoom();
  room = toggleOfficialQA(room, false, 1500);
  assert.equal(getQuestionPool(room).length, 100);

  room = addCustomQuestion(room, {
    city: "Hanoi",
    q: "What lake sits in central Hanoi?",
    a: "Hoan Kiem Lake",
    b: "Lake Geneva",
    ans: "A"
  }, 1600);
  assert.equal(getQuestionPool(room).length, 101);

  // Draw all 101 without a single duplicate
  const seen = new Set();
  let tick = 2000;
  for (let i = 0; i < 101; i++) {
    room = drawQuestion(room, { playerId: "p1", rng: () => 0.3, now: tick++ });
    assert.ok(!seen.has(room.qa.current.id), `Duplicate question drawn: ${room.qa.current.id}`);
    seen.add(room.qa.current.id);
    assert.equal(room.qa.current.deckReset, false);
  }
  // 102nd draw reshuffles cleanly
  room = drawQuestion(room, { playerId: "p1", rng: () => 0.1, now: tick++ });
  assert.equal(room.qa.current.deckReset, true);

  // Answer correctly awards $100 and blocks double-answering
  const rightChoice = room.qa.current.ans;
  room = answerQuestion(room, { choice: rightChoice, playerId: "p1", now: tick++ });
  assert.equal(room.qa.current.correct, true);
  assert.equal(getPlayer(room, "p1").balance, 2100);
  assert.throws(() => answerQuestion(room, { choice: rightChoice, playerId: "p1" }), /already answered/);

  // Delete custom question & reset history
  const cid = room.qa.customQuestions[0].id;
  room = deleteCustomQuestion(room, cid, tick++);
  assert.equal(room.qa.customQuestions.length, 0);
  room = resetQAHistory(room, tick++);
  assert.equal(room.qa.askedIds.length, 0);
});

test("normalizeRoom restores Firebase-stripped empty arrays and object maps", () => {
  const stripped = {
    code: "K7MP",
    players: { 0: { id: "p1", name: "A", color: "red", balance: 2000 } },
    qa: { includeOfficial: true }
  };
  const norm = normalizeRoom(stripped);
  assert.equal(Array.isArray(norm.players), true);
  assert.equal(Array.isArray(norm.ledger), true);
  assert.equal(Array.isArray(norm.qa.askedIds), true);
  assert.equal(Array.isArray(norm.qa.customQuestions), true);
  assert.equal(norm.activeEventId, "");
  assert.equal(generateRoomCode(() => 0).length, 4);
});

test("Vietnamese localization covers 100% of cards, cities, rules, and all 116 Q&A + keeps swapped A/B synced", () => {
  for (const c of CITIES) {
    assert.ok(CITY_VI[c.id]?.landmark && CITY_VI[c.id]?.group, `Missing CITY_VI for ${c.id}`);
  }
  for (const e of EVENT_CARDS) {
    assert.ok(EVENT_VI[e.id]?.viName && EVENT_VI[e.id]?.text, `Missing EVENT_VI for ${e.id}`);
  }
  for (const c of CHANCE_CARDS) {
    assert.ok(CHANCE_VI[c.name]?.viName && CHANCE_VI[c.name]?.text, `Missing CHANCE_VI for ${c.name}`);
  }
  for (const it of ITEM_CARDS) {
    assert.ok(ITEM_VI[it.name]?.viName && ITEM_VI[it.name]?.text, `Missing ITEM_VI for ${it.name}`);
  }
  assert.equal(RULES_VI.length, RULES_SECTIONS.length);
  assert.equal(Object.keys(QA_VI).length, ALL_QA.length);
  for (const q of ALL_QA) {
    const vi = QA_VI[q.id];
    assert.ok(vi && vi.q && vi.a && vi.b && vi.fact && vi.city && vi.landmark, `Missing QA_VI fields for ${q.id}`);
  }

  // Verify drawQuestion persists `swapped` and resolveLocalizedQA keeps A/B aligned on both EN and VI phones
  let room = toggleOfficialQA(makeSampleRoom(), false, 1500);
  // rng sequence: pick index 0 (exp-01), then 0.2 (<0.5 -> swapped = true)
  const seqSwap = [0, 0.2];
  let idx = 0;
  room = drawQuestion(room, { playerId: "p1", rng: () => seqSwap[idx++], now: 2000 });
  assert.equal(room.qa.current.id, "exp-01");
  assert.equal(room.qa.current.swapped, true);
  assert.equal(room.qa.current.ans, "B");
  const viSwapped = resolveLocalizedQA(room.qa.current, "vi");
  assert.equal(viSwapped.b, QA_VI["exp-01"].a, "Swapped VI answer B must hold the correct option (original a)");
  assert.equal(viSwapped.a, QA_VI["exp-01"].b, "Swapped VI option A must hold original b");

  // Backward-compatible legacy room without `swapped` field
  const legacyCur = { ...room.qa.current };
  delete legacyCur.swapped;
  assert.equal(resolveLocalizedQA(legacyCur, "vi").b, QA_VI["exp-01"].a);

  // Diacritic-insensitive search & localized error helper
  assert.equal(normSearch("Đổi Đất — Xả Hàng").includes("doi dat"), true);
  assert.equal(localizeError("Minimum bid is $200.", "vi"), "Giá đấu tối thiểu là $200.");
});

test("resetGameForRematch resets balances/events/auction while preserving players, custom Q&A, and asked history", () => {
  let room = makeSampleRoom();
  room = applyTransfer(room, { from: "p1", to: "p2", amount: 500, note: "Trade" }, 2000);
  room = declareBankruptcy(room, { debtorId: "p4", creditorId: "p2" }, 2100);
  room = setActiveEvent(room, "rent-hike", 2200);
  room = startAuction(room, "shanghai", 2300);
  room = addCustomQuestion(room, { city: "Hanoi", q: "Test?", a: "A", b: "B", ans: "A" }, 2400);
  room = drawQuestion(room, { playerId: "p1", rng: () => 0.1, now: 2500 });

  const askedBefore = [...room.qa.askedIds];
  const rematch = resetGameForRematch(room, 3000);

  assert.equal(rematch.code, room.code);
  assert.equal(rematch.activeEventId, "");
  assert.equal(rematch.auction, null);
  assert.equal(rematch.qa.current, null);
  assert.deepEqual(rematch.qa.askedIds, askedBefore);
  assert.equal(rematch.qa.customQuestions.length, 1);
  assert.equal(rematch.ledger.length, 1);
  for (const p of rematch.players) {
    assert.equal(p.balance, STARTING_CASH);
    assert.equal(p.bankrupt, false);
  }
});

test("localizeLedgerLabel translates standard activity log entries cleanly for Vietnamese display", () => {
  assert.equal(
    localizeLedgerLabel("Bank → Minh $200 · Passed GO", "vi"),
    "Ngân hàng → Minh $200 · Qua ô GO"
  );
  assert.equal(
    localizeLedgerLabel("Undid: Minh → Bank $100 · Tax Check", "vi"),
    "Hoàn tác: Minh → Ngân hàng $100 · Kiểm Tra Thuế"
  );
  assert.equal(
    localizeLedgerLabel("Minh collected $50 from each player · Dividend", "vi"),
    "Minh thu $50 từ mỗi người · Chia Cổ Tức"
  );
  assert.equal(
    localizeLedgerLabel("An → Minh $800 · Shanghai rent (Landmark)", "vi"),
    "An → Minh $800 · Thuê Shanghai (Biểu tượng)"
  );
  assert.equal(
    localizeLedgerLabel("Rematch started · Each player received $2,000", "vi"),
    "Bắt đầu ván mới · Mỗi người nhận $2,000"
  );
  assert.equal(
    localizeLedgerLabel("Bank → Minh $200 · Passed GO", "en"),
    "Bank → Minh $200 · Passed GO"
  );
  assert.equal(
    localizeLedgerLabel("Linh joined the room ($2,000)", "vi"),
    "Linh tham gia phòng ($2,000)"
  );
  assert.equal(
    localizeLedgerLabel("Bob left the room", "vi"),
    "Bob đã rời phòng"
  );
});

test("addPlayerToRoom and removePlayerFromRoom enforce 2-4 limits, unique colors, auction guard, and undo safety", () => {
  let room = createRoom("K7MP", [
    { name: "Alice", color: "red" },
    { name: "Bob", color: "yellow" }
  ], 1000);

  // Cannot go below 2 players
  assert.throws(() => removePlayerFromRoom(room, "p2"), /At least 2 players/);

  // Add 3rd and 4th players (auto-color + explicit color)
  room = addPlayerToRoom(room, { name: "Cara" }, 2000, () => 0.25);
  assert.equal(room.players.length, 3);
  assert.equal(room.players[2].color, "blue");
  assert.equal(room.players[2].balance, STARTING_CASH);
  assert.ok(room.players[2].id.length <= 16);

  assert.throws(() => addPlayerToRoom(room, { name: "Dup", color: "red" }), /Duplicate flag color/);
  room = addPlayerToRoom(room, { name: "Dan", color: "green" }, 2100, () => 0.5);
  assert.equal(room.players.length, 4);
  assert.throws(() => addPlayerToRoom(room, { name: "Extra" }), /maximum 4 players/);

  // Cannot remove high bidder of an active auction
  room = startAuction(room, "shanghai", 2200);
  room = placeBid(room, { bidderId: room.players[3].id, amount: 200 }, 2300);
  assert.throws(() => removePlayerFromRoom(room, room.players[3].id), /high bidder/);
  room = settleAuction(room, { cancel: true }, 2400);

  // Transfer involving Bob -> remove Bob -> Bob's transfer becomes non-reversible (no free money on Undo!)
  room = applyTransfer(room, { from: "p1", to: "p2", amount: 300 }, 2500);
  room = removePlayerFromRoom(room, "p2", 2600);
  assert.equal(room.players.length, 3);
  assert.equal(getPlayer(room, "p2"), null);
  assert.throws(() => undoLastLedgerEntry(room, 2700), /Nothing to undo/);
});
