// Compact HUD payload for ui/uhc_hud.json.
// Title payloads stay ASCII so Arabic shaping never fights the badge.
// Example: uhc:hud:LOBBY 12 ±500

import { VISUAL } from "./visual_config.js";

const PHASES = new Set(["LOBBY", "GRACE", "PLAYING", "ENDED"]);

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

export function pushHud(player, state, opts = {}) {
  if (!player) return false;
  const payload = encodeHudPayload(state);
  const stay = opts.stayTicks ?? VISUAL.hudStayTicks;
  try {
    player.onScreenDisplay.setTitle(payload, {
      subtitle: "",
      fadeInDuration: 0,
      stayDuration: stay,
      fadeOutDuration: 0,
    });
    return true;
  } catch {
    if (VISUAL.actionbarFallback) {
      try {
        player.onScreenDisplay.setActionBar(payload.slice(VISUAL.hudPrefix.length));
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
