// Standalone visual pack entry. Autowire stays off until Muse opts in.
// Enabling this pack logs a load line and exports presentation helpers.
// It does not subscribe to match events, border, teams, respawn, or chat.

import { world } from "@minecraft/server";
import { VISUAL } from "./visual_config.js";
import { displayArabic } from "./arabic_shaper.js";
import { encodeHudPayload, pushHud, pushHudAll } from "./hud_protocol.js";
import {
  showMainMenu,
  showRules,
  showSettings,
  playJoinPresentation,
  clearJoinCamera,
  playVictoryPresentation,
  setArabicMode,
  getArabicMode,
} from "./lobby_menus.js";

export {
  VISUAL,
  displayArabic,
  encodeHudPayload,
  pushHud,
  pushHudAll,
  showMainMenu,
  showRules,
  showSettings,
  playJoinPresentation,
  clearJoinCamera,
  playVictoryPresentation,
  setArabicMode,
  getArabicMode,
};

world.afterEvents.worldLoad.subscribe(() => {
  console.warn(`[UHC Visual] lobby visual pack loaded; autowire=${VISUAL.autowire}; arabic=${VISUAL.arabicMode}`);
});
