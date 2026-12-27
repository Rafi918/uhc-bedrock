// Lobby menus and join presentation. Fold into UHC Core at merge time.
// This module never starts, stops, or scores a match.

import { world, system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { VISUAL, COLORS, SOUNDS, PARTICLES, LOBBY_LAYOUT, CORE_RULES } from "./visual_config.js";
import { displayArabic } from "./arabic_shaper.js";
import { createJoinCameraSessions } from "./join_camera_session.js";
import { forgetHudPayload, playerHudKey } from "./hud_protocol.js";

const playerArabicMode = new Map();
const cameraSessions = createJoinCameraSessions(VISUAL.joinMoveThreshold);
let leaveHooked = false;

export function getArabicMode(player) {
  if (player?.id && playerArabicMode.has(player.id)) return playerArabicMode.get(player.id);
  return VISUAL.arabicMode;
}

export function setArabicMode(player, mode) {
  const next = mode === "visual-fallback" ? "visual-fallback" : "native";
  if (player?.id) playerArabicMode.set(player.id, next);
  return next;
}

function t(player, logical) {
  return displayArabic(logical, { mode: getArabicMode(player) });
}

function play(player, soundId) {
  try { player.playSound(soundId, { volume: 0.8, pitch: 1.0 }); } catch {}
}

function particle(player, id, loc) {
  try { player.dimension.spawnParticle(id, loc ?? player.location); } catch {}
}

function rulesBody() {
  return [
    "يبقى التجدد الطبيعي للصحة مفعّلاً.",
    `القتال متوقف خلال فترة السماح (${CORE_RULES.defaultGraceMinutes} دقائق افتراضياً) ويبدأ بعدها.`,
    "تبدأ الحدود بالانكماش بعد انتهاء فترة السماح، والخروج منها يسبب ضرراً.",
    "الاحتفاظ بالمخزون غير مفعّل.",
    `يمكن العودة خلال نافذة العودة (${CORE_RULES.defaultRespawnMinutes} دقيقة افتراضياً)، ثم يصبح الموت نهائياً.`,
    "بدء المباراة يتم من خارج ردهة الانتظار، والتوزيع عشوائي في كل مباراة.",
  ].join("\n");
}

export async function showMainMenu(player, handlers = {}) {
  play(player, SOUNDS.menu);
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}UHC`))
    .body(t(player, `${COLORS.muted}ردهة انتظار الفوانيس. اختر ما تريد الاطلاع عليه.`))
    .button(t(player, `${COLORS.gold}الفرق`))
    .button(t(player, `${COLORS.cream}القوانين`))
    .button(t(player, `${COLORS.gold}لوحة الصدارة`))
    .button(t(player, `${COLORS.muted}الإعدادات`));

  const res = await form.show(player);
  if (res.canceled) return { canceled: true };
  const actions = ["teams", "rules", "stats", "settings"];
  const action = actions[res.selection] ?? "unknown";
  if (typeof handlers[action] === "function") await handlers[action](player);
  else if (action === "rules") await showRules(player);
  else if (action === "settings") await showSettings(player);
  return { canceled: false, action };
}

export async function showRules(player) {
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}قوانين UHC`))
    .body(t(player, rulesBody()))
    .button(t(player, "رجوع"));
  await form.show(player);
}

export async function showAppearance(player) {
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}المظهر`))
    .body(t(player, "مؤثرات وألقاب لردهة الانتظار فقط. لا شيء هنا يغيّر القتال."))
    .button(t(player, `${COLORS.gold}شرر الفانوس`))
    .button(t(player, "بدون مؤثرات"))
    .button(t(player, "رجوع"));
  const res = await form.show(player);
  if (!res.canceled && res.selection === 0) {
    particle(player, PARTICLES.spark);
    play(player, SOUNDS.menu);
  }
  return res;
}

export async function showSettings(player) {
  const form = new ModalFormData()
    .title(t(player, `${COLORS.goldBold}الإعدادات`))
    .toggle(t(player, "العربية: العرض الاحتياطي للأجهزة السابقة لإصدار 26.70"), {
      defaultValue: getArabicMode(player) === "visual-fallback",
    });
  const res = await form.show(player);
  if (!res.canceled && Array.isArray(res.formValues)) {
    setArabicMode(player, res.formValues[0] ? "visual-fallback" : "native");
  }
  return res;
}

function ensureLeaveHook() {
  if (leaveHooked) return;
  leaveHooked = true;
  try {
    world.beforeEvents.playerLeave.subscribe((event) => {
      const player = event.player;
      clearJoinCamera(player);
      forgetHudPayload(playerHudKey(player));
      if (player?.id) playerArabicMode.delete(player.id);
    });
  } catch {
    leaveHooked = false;
  }
}

export function clearJoinCamera(player) {
  const key = playerHudKey(player);
  const session = key ? cameraSessions.take(key) : null;
  if (session) {
    if (session.intervalId !== null) {
      try { system.clearRun(session.intervalId); } catch {}
    }
    if (session.timeoutId !== null) {
      try { system.clearRun(session.timeoutId); } catch {}
    }
  }
  try { player.camera.clear(); } catch {}
}

function startJoinCamera(player) {
  const key = playerHudKey(player);
  if (!key) return;
  clearJoinCamera(player);
  ensureLeaveHook();

  let origin;
  try { origin = { x: player.location.x, y: player.location.y, z: player.location.z }; }
  catch { return; }

  try {
    player.camera.setCamera("minecraft:free", {
      location: LOBBY_LAYOUT.cameraIntro,
      facingLocation: LOBBY_LAYOUT.spawn,
    });
  } catch {
    return;
  }

  cameraSessions.start(key, origin);

  const intervalId = system.runInterval(() => {
    try {
      if (!player?.isValid) {
        clearJoinCamera(player);
        return;
      }
      if (cameraSessions.movedBeyondThreshold(key, player.location)) {
        clearJoinCamera(player);
      }
    } catch {
      clearJoinCamera(player);
    }
  }, 2);

  const timeoutId = system.runTimeout(() => {
    clearJoinCamera(player);
  }, VISUAL.joinCameraTicks);

  cameraSessions.attachRuns(key, intervalId, timeoutId);
}

export async function playJoinPresentation(player) {
  if (!player) return;
  play(player, SOUNDS.join);
  particle(player, PARTICLES.lantern, {
    x: player.location.x,
    y: player.location.y + 1.2,
    z: player.location.z,
  });

  if (VISUAL.joinFade) {
    try {
      player.camera.fade({
        fadeColor: { red: 0.07, green: 0.06, blue: 0.09 },
        fadeTime: { fadeInTime: 0.4, holdTime: 0.2, fadeOutTime: 0.6 },
      });
    } catch {}
  }

  if (!VISUAL.joinCamera) return;
  startJoinCamera(player);
}

export async function playVictoryPresentation(player) {
  play(player, SOUNDS.victory);
  particle(player, PARTICLES.win);
  try {
    player.onScreenDisplay.setTitle(t(player, `${COLORS.goldBold}فوز`), {
      subtitle: t(player, `${COLORS.cream}بقي الفانوس الأخير.`),
      fadeInDuration: 8,
      stayDuration: 60,
      fadeOutDuration: 16,
    });
  } catch {}
}
