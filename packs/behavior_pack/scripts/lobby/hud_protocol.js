// Compact HUD payload for ui/uhc_hud.json.
// Title payloads stay ASCII so Arabic shaping never fights the badge.
// Example: uhc:hud:LOBBY 12 ±500
//
// When folded into UHC Core, pass opts.isTitleLocked = titleLocked from util.js
// so HUD pulses never overwrite a locked match announcement.

import { VISUAL } from "./visual_config.js";

const PHASES = new Set(["LOBBY", "GRACE", "PLAYING", "ENDED"]);
const lastPayloadByPlayer = new Map();

export function encodeHudPayload(state = {}) {
  const phase = PHASES.has(state.phase) ? state.phase : "LOBBY";
  const alive = Number.isFinite(state.alive) ? Math.max(0, Math.floor(state.alive)) : 0;
  const border = Number.isFinite(state.border) ? Math.max(0, Math.floor(state.border)) : 0;
  return `${VISUAL.hudPrefix}${phase} ${alive} ±${border}`;
}

export function isHudPayload(text) {
  return String(text ?? "").startsWith(VISUAL.hudPrefix);
}

export function decodeHudPayload(text) {
  const raw = String(text ?? "");
  if (!isHudPayload(raw)) return null;
  const body = raw.slice(VISUAL.hudPrefix.length).trim();
  const match = body.match(/^(LOBBY|GRACE|PLAYING|ENDED)\s+(\d+)\s+±(\d+)$/);
  if (!match) return { raw: body };
  return {
    phase: match[1],
    alive: Number(match[2]),
    border: Number(match[3]),
  };
}

export function playerHudKey(player) {
  return player?.id ?? player?.name ?? null;
}

export function shouldSendHudPayload(playerKey, payload, opts = {}) {
  if (!playerKey) return false;
  if (opts.titleLocked === true) return false;
  if (typeof opts.isTitleLocked === "function" && opts.isTitleLocked(opts.player) === true) {
    return false;
  }
  return lastPayloadByPlayer.get(playerKey) !== payload;
}

export function rememberHudPayload(playerKey, payload) {
  if (!playerKey) return;
  lastPayloadByPlayer.set(playerKey, payload);
}

export function forgetHudPayload(playerKey) {
  if (!playerKey) return;
  lastPayloadByPlayer.delete(playerKey);
}

export function resetHudCache() {
  lastPayloadByPlayer.clear();
}

export function pushHud(player, state, opts = {}) {
  if (!player) return false;
  const key = playerHudKey(player);
  const payload = encodeHudPayload(state);
  if (!shouldSendHudPayload(key, payload, { ...opts, player })) return false;

  const stay = opts.stayTicks ?? VISUAL.hudStayTicks;
  try {
    player.onScreenDisplay.setTitle(payload, {
      subtitle: "",
      fadeInDuration: 0,
      stayDuration: stay,
      fadeOutDuration: 0,
    });
    rememberHudPayload(key, payload);
    return true;
  } catch {
    if (VISUAL.actionbarFallback) {
      try {
        player.onScreenDisplay.setActionBar(payload.slice(VISUAL.hudPrefix.length));
        rememberHudPayload(key, payload);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export function pushHudAll(players, state, opts = {}) {
  let ok = 0;
  for (const player of players ?? []) {
    if (pushHud(player, state, opts)) ok += 1;
  }
  return ok;
}
