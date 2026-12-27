// Lobby menus and join presentation. Muse wires these calls from gameplay state.
// This module never starts, stops, or scores a match.

import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { VISUAL, COLORS, SOUNDS, PARTICLES, LOBBY_LAYOUT } from "./visual_config.js";
import { displayArabic } from "./arabic_shaper.js";

const playerArabicMode = new Map();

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

export async function showMainMenu(player, handlers = {}) {
  play(player, SOUNDS.menu);
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}UHC`))
    .body(t(player, `${COLORS.muted}لوبي الفوانيس. اختر وجهتك.`))
    .button(t(player, `${COLORS.ready}جاهز / الانتظار`))
    .button(t(player, `${COLORS.gold}الفرق`))
    .button(t(player, `${COLORS.cream}القوانين`))
    .button(t(player, `${COLORS.gold}المتصدرون`))
    .button(t(player, `${COLORS.muted}الزينة`))
    .button(t(player, `${COLORS.muted}الإعدادات`));

  const res = await form.show(player);
  if (res.canceled) return { canceled: true };
  const actions = ["queue", "teams", "rules", "stats", "cosmetics", "settings"];
  const action = actions[res.selection] ?? "unknown";
  if (typeof handlers[action] === "function") await handlers[action](player);
  else if (action === "rules") await showRules(player);
  else if (action === "settings") await showSettings(player);
  else if (action === "cosmetics") await showCosmetics(player);
  return { canceled: false, action };
}

export async function showRules(player) {
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}قوانين UHC`))
    .body(t(player, "لا يوجد تجدد طبيعي للصحة. التفاح الذهبي والرؤوس مهمة. الحدود تضيق. الموت نهائي بعد نافذة الرجعة."))
    .button(t(player, "رجوع"));
  await form.show(player);
}

export async function showCosmetics(player) {
  const form = new ActionFormData()
    .title(t(player, `${COLORS.goldBold}زينة اللوبي`))
    .body(t(player, "جسيمات وألقاب للوبي فقط. لا شيء هنا يغيّر القتال."))
    .button(t(player, `${COLORS.gold}شرر الفانوس`))
    .button(t(player, "بدون زينة"))
    .button(t(player, "رجوع"));
  const res = await form.show(player);
  if (!res.canceled && res.selection === 0) {
    particle(player, PARTICLES.spark);
    play(player, SOUNDS.ready);
  }
  return res;
}

export async function showSettings(player) {
  const form = new ModalFormData()
    .title(t(player, `${COLORS.goldBold}الإعدادات`))
    .toggle(t(player, "العربية: عرض احتياطي (للأجهزة قبل 26.70)"), {
      defaultValue: getArabicMode(player) === "visual-fallback",
    });
  const res = await form.show(player);
  if (!res.canceled && Array.isArray(res.formValues)) {
    setArabicMode(player, res.formValues[0] ? "visual-fallback" : "native");
  }
  return res;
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
  try {
    player.camera.setCamera("minecraft:free", {
      location: LOBBY_LAYOUT.cameraIntro,
      facingLocation: LOBBY_LAYOUT.spawn,
    });
    // Caller / Muse should clear the camera after the beat.
  } catch {}
}

export function clearJoinCamera(player) {
  try { player.camera.clear(); } catch {}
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
