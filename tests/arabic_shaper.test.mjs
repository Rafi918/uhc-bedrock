import assert from "node:assert/strict";
import {
  containsArabic,
  displayArabic,
  formatMixedLine,
  shapeArabic,
} from "../packs/behavior_pack/scripts/lobby/arabic_shaper.js";
import {
  decodeHudPayload,
  encodeHudPayload,
  isHudPayload,
} from "../packs/behavior_pack/scripts/lobby/hud_protocol.js";

assert.equal(containsArabic("سلام"), true);
assert.equal(containsArabic("UHC 12"), false);

assert.equal(displayArabic("سلام", { mode: "native" }), "سلام");
assert.equal(displayArabic("Lobby", { mode: "visual-fallback" }), "Lobby");

const shapedSalam = shapeArabic("سلام");
assert.equal([...shapedSalam].length, 3); // lam-alef ligature collapses لا
assert.notEqual(shapedSalam, "سلام");
assert.equal([...shapeArabic("مرحبا")].length, 5);

const visual = displayArabic("سلام", { mode: "visual-fallback" });
assert.notEqual(visual, "سلام");
assert.equal([...visual].reverse().join(""), shapedSalam);

const lamAlef = shapeArabic("لا");
assert.equal(lamAlef, "\uFEFB");

const mixed = displayArabic("UHC 12 لاعب", { mode: "visual-fallback" });
assert.match(mixed, /UHC/);
assert.match(mixed, /12/);
assert.equal(mixed.includes("لاعب"), false);

const colored = displayArabic("§6سلام", { mode: "visual-fallback" });
assert.equal(colored.startsWith("§6"), true);

assert.equal(formatMixedLine("الحدود", "±500", { mode: "native" }), "الحدود ±500");

const payload = encodeHudPayload({ phase: "PLAYING", alive: 7, border: 120 });
assert.equal(payload, "uhc:hud:PLAYING 7 ±120");
assert.equal(isHudPayload(payload), true);
assert.deepEqual(decodeHudPayload(payload), { phase: "PLAYING", alive: 7, border: 120 });
assert.equal(isHudPayload("بدأت المباراة"), false);

console.log("arabic_shaper + hud_protocol tests passed");
