/*
 * Music Royalty Calculator — core logic (no dependencies).
 * Works in the browser (window.RoyaltyCalc) and in Node (module.exports).
 * MIT License.
 */
(function (root) {
  "use strict";

  // Rough illustrative averages in USD per 1,000 streams/views.
  // Real rates vary by country, subscription mix and month — users should edit them.
  const DEFAULT_PLATFORMS = [
    { name: "Spotify",                 streams: 50000, ratePer1000: 3.0 },
    { name: "Apple Music",             streams: 10000, ratePer1000: 6.0 },
    { name: "YouTube Music",           streams: 20000, ratePer1000: 2.0 },
    { name: "YouTube (Content ID)",    streams: 200000, ratePer1000: 0.5 },
    { name: "Amazon Music",            streams: 5000,  ratePer1000: 4.0 },
    { name: "TikTok / Instagram",      streams: 100000, ratePer1000: 0.1 },
  ];

  // Placeholder starting values; the UI tells users to enter the current rate.
  const DEFAULT_FX = { PKR: 280, INR: 85, AED: 3.67, GBP: 0.79, EUR: 0.92, USD: 1 };

  function defaultState() {
    return {
      platforms: DEFAULT_PLATFORMS.map(p => ({ ...p })),
      splits: [
        { name: "Artist", percent: 50 },
        { name: "Producer", percent: 25 },
        { name: "Label", percent: 25 },
      ],
      distributorFee: 15,
      taxPercent: 0,
      currency: "PKR",
      fxRate: DEFAULT_FX.PKR,
      goal: 100000,
    };
  }

  const clampPct = v => Math.min(100, Math.max(0, Number(v) || 0));
  const nonNeg = v => Math.max(0, Number(v) || 0);

  function calculate(state) {
    const platforms = state.platforms.map(p => {
      const streams = nonNeg(p.streams);
      const gross = streams * nonNeg(p.ratePer1000) / 1000;
      return { name: p.name, streams, gross };
    });
    const gross = platforms.reduce((a, p) => a + p.gross, 0);
    const totalStreams = platforms.reduce((a, p) => a + p.streams, 0);
    const afterFee = gross * (1 - clampPct(state.distributorFee) / 100);
    const net = afterFee * (1 - clampPct(state.taxPercent) / 100);
    const fx = nonNeg(state.fxRate);
    const splitTotal = state.splits.reduce((a, s) => a + nonNeg(s.percent), 0);
    const payouts = state.splits.map(s => {
      const pct = nonNeg(s.percent);
      const usd = net * pct / 100;
      return { name: s.name, percent: pct, usd, local: usd * fx };
    });
    return {
      platforms, gross, net, totalStreams,
      grossLocal: gross * fx, netLocal: net * fx,
      splitTotal: Math.round(splitTotal * 1000) / 1000,
      payouts,
    };
  }

  /** Streams needed to reach a net goal (in local currency) at the current platform mix. */
  function streamsForGoal(state, goalLocal) {
    const r = calculate(state);
    if (!r.totalStreams || !r.netLocal || !(goalLocal > 0)) return null;
    const netPerStream = r.netLocal / r.totalStreams;
    return Math.ceil(goalLocal / netPerStream);
  }

  function money(v, currency) {
    const n = Number(v) || 0;
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency", currency, maximumFractionDigits: n !== 0 && Math.abs(n) < 10 ? 2 : 0,
      }).format(n);
    } catch (e) {
      return currency + " " + n.toFixed(2);
    }
  }

  function csvCell(v) {
    const s = String(v);
    // Quote and neutralise spreadsheet formula injection.
    const safe = /^[=+\-@]/.test(s) ? "'" + s : s;
    return /[",\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  }

  function toCSV(state) {
    const r = calculate(state);
    const rows = [
      ["Music Royalty Statement (estimate)"],
      ["Currency", state.currency, "FX (1 USD)", state.fxRate],
      [],
      ["Platform", "Streams", "Rate per 1000 (USD)", "Gross (USD)"],
      ...state.platforms.map((p, i) => [p.name, r.platforms[i].streams, p.ratePer1000, r.platforms[i].gross.toFixed(2)]),
      [],
      ["Gross (USD)", r.gross.toFixed(2)],
      ["Distributor commission %", state.distributorFee],
      ["Withholding tax %", state.taxPercent],
      ["Net (USD)", r.net.toFixed(2)],
      ["Net (" + state.currency + ")", r.netLocal.toFixed(2)],
      [],
      ["Who", "Share %", "USD", state.currency],
      ...r.payouts.map(p => [p.name, p.percent, p.usd.toFixed(2), p.local.toFixed(2)]),
    ];
    return rows.map(row => row.map(csvCell).join(",")).join("\n") + "\n";
  }

  function encodeState(state) {
    const json = JSON.stringify(state);
    const b64 = typeof btoa === "function"
      ? btoa(unescape(encodeURIComponent(json)))
      : Buffer.from(json, "utf8").toString("base64");
    return encodeURIComponent(b64);
  }

  function decodeState(str) {
    const b64 = decodeURIComponent(str);
    const json = typeof atob === "function"
      ? decodeURIComponent(escape(atob(b64)))
      : Buffer.from(b64, "base64").toString("utf8");
    const s = JSON.parse(json);
    if (!s || !Array.isArray(s.platforms) || !Array.isArray(s.splits)) throw new Error("Invalid state");
    return { ...defaultState(), ...s };
  }

  const api = { DEFAULT_PLATFORMS, DEFAULT_FX, defaultState, calculate, streamsForGoal, money, toCSV, encodeState, decodeState };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.RoyaltyCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
