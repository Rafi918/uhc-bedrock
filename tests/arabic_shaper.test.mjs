import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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
  rememberHudPayload,
  resetHudCache,
  shouldSendHudPayload,
} from "../packs/behavior_pack/scripts/lobby/hud_protocol.js";
import { createJoinCameraSessions } from "../packs/behavior_pack/scripts/lobby/join_camera_session.js";
import { CORE_RULES, SOUNDS } from "../packs/behavior_pack/scripts/lobby/visual_config.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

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

resetHudCache();
assert.equal(shouldSendHudPayload("p1", payload), true);
rememberHudPayload("p1", payload);
assert.equal(shouldSendHudPayload("p1", payload), false);
assert.equal(shouldSendHudPayload("p1", encodeHudPayload({ phase: "PLAYING", alive: 6, border: 120 })), true);
assert.equal(shouldSendHudPayload("p1", payload, { titleLocked: true }), false);
resetHudCache();

const cameras = createJoinCameraSessions(0.45);
assert.equal(cameras.start("p1", { x: 0, y: 80, z: 0 }), true);
assert.equal(cameras.has("p1"), true);
assert.equal(cameras.movedBeyondThreshold("p1", { x: 0.1, y: 80, z: 0 }), false);
assert.equal(cameras.movedBeyondThreshold("p1", { x: 1, y: 80, z: 0 }), true);
cameras.attachRuns("p1", 11, 12);
const taken = cameras.take("p1");
assert.equal(taken.intervalId, 11);
assert.equal(taken.timeoutId, 12);
assert.equal(cameras.activeCount(), 0);
assert.equal(cameras.take("p1"), null);

assert.equal(CORE_RULES.naturalRegeneration, true);
assert.equal(CORE_RULES.matchStartIsExternal, true);
assert.equal(SOUNDS.join, "random.orb");
assert.equal(SOUNDS.menu, "random.click");
assert.equal("ready" in SOUNDS, false);

assert.equal(existsSync(join(root, "packs/behavior_pack/scripts/lobby/index.js")), false);
assert.equal(existsSync(join(root, "packs/resource_pack/textures/terrain_texture.json")), false);
assert.equal(existsSync(join(root, "packs/resource_pack/sounds/sound_definitions.json")), false);

const hudScreen = readFileSync(join(root, "packs/resource_pack/ui/hud_screen.json"), "utf8");
assert.equal(hudScreen.includes("title_text"), false);

const menus = readFileSync(join(root, "packs/behavior_pack/scripts/lobby/lobby_menus.js"), "utf8");
assert.equal(menus.includes("جاهز"), false);
assert.equal(menus.includes("queue"), false);
assert.equal(menus.includes("camera.clear"), true);
assert.equal(menus.includes("playerLeave"), true);

const ar = readFileSync(join(root, "packs/resource_pack/texts/ar_SA.lang"), "utf8");
assert.equal(ar.includes("التجدد الطبيعي للصحة مفعّلاً"), true);
assert.equal(ar.includes("لا يوجد تجدد طبيعي"), false);
assert.equal(ar.includes("المظهر"), true);
assert.equal(ar.includes("فترة السماح"), true);
assert.equal(ar.includes("زينة"), false);

console.log("arabic_shaper + hud_protocol + camera session tests passed");
