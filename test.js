// Run with: node test.js
const assert = require("assert");
const C = require("./calculator.js");

const s = {
  platforms: [{ name: "A", streams: 1000000, ratePer1000: 3 }],
  splits: [{ name: "Artist", percent: 60 }, { name: "Producer", percent: 40 }],
  distributorFee: 10, taxPercent: 0, currency: "PKR", fxRate: 280, goal: 0,
};

const r = C.calculate(s);
assert.strictEqual(r.gross, 3000);
assert.strictEqual(r.net, 2700);
assert.strictEqual(r.netLocal, 2700 * 280);
assert.strictEqual(r.payouts[0].usd, 1620);
assert.strictEqual(r.payouts[1].usd, 1080);
assert.strictEqual(r.splitTotal, 100);

// Goal: net per stream = 0.0027 USD = 0.756 PKR → 756,000 PKR needs 1,000,000 streams
assert.strictEqual(C.streamsForGoal(s, 756000), 1000000);
assert.strictEqual(C.streamsForGoal({ ...s, platforms: [] }, 1000), null);

// Round trip of shareable link
const back = C.decodeState(C.encodeState(s));
assert.deepStrictEqual(back.platforms, s.platforms);

// CSV escapes commas and formula injection
const csv = C.toCSV({ ...s, splits: [{ name: "=HYPERLINK(1)", percent: 100 }, { name: "A, B", percent: 0 }] });
assert(csv.includes("'=HYPERLINK(1)"));
assert(csv.includes('"A, B"'));

// Negative / bad input is treated as zero
assert.strictEqual(C.calculate({ ...s, platforms: [{ name: "x", streams: -5, ratePer1000: "abc" }] }).gross, 0);

console.log("All tests passed ✓");
