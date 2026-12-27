// UHC lobby visual identity — presentation constants only.
// These modules are staged here and fold into UHC Core at merge time.
// This file does not start matches or scatter teams.

export const VISUAL = {
  packId: "uhc-lobby-visual",
  arabicMode: "native", // "native" | "visual-fallback"
  hudPrefix: "uhc:hud:",
  hudStayTicks: 2,
  actionbarFallback: true,
  joinCamera: true,
  joinFade: true,
  joinCameraTicks: 40,
  joinMoveThreshold: 0.45,
  seasonId: "ramadan-nights",
};

export const COLORS = {
  obsidian: "§0",
  night: "§8",
  cream: "§f",
  gold: "§6",
  goldBold: "§6§l",
  ember: "§c",
  danger: "§4",
  grace: "§a",
  muted: "§7",
};

export const PALETTE_HEX = {
  obsidian: "#121016",
  deepNight: "#1C1824",
  crescentGold: "#D4A84A",
  lantern: "#FFBA4A",
  ember: "#C44030",
  grace: "#2EA870",
  cream: "#F4E8D0",
};

export const ITEMS = {
  menu: "uhc:menu_compass",
  teams: "uhc:team_banner",
  appearance: "uhc:cosmetic_star",
  rules: "uhc:rules_scroll",
};

export const HOTBAR = [
  { slot: 0, item: ITEMS.menu },
  { slot: 1, item: ITEMS.teams },
  { slot: 4, item: ITEMS.rules },
  { slot: 7, item: ITEMS.appearance },
];

// Vanilla Bedrock sound event IDs. No custom sound_definitions aliases.
export const SOUNDS = {
  join: "random.orb",
  menu: "random.click",
  countdown: "note.hat",
  go: "raid.horn",
  graceEnd: "mob.wither.spawn",
  border: "beacon.deactivate",
  victory: "ui.toast.challenge_complete",
};

export const PARTICLES = {
  lantern: "minecraft:basic_flame_particle",
  grace: "minecraft:villager_happy",
  danger: "minecraft:basic_smoke_particle",
  win: "minecraft:totem_particle",
  spark: "minecraft:endrod",
};

export const GLYPHS = {
  crescent: "\uE000",
  compass: "\uE001",
  banner: "\uE002",
  star: "\uE003",
  scroll: "\uE004",
  alive: "\uE005",
  danger: "\uE006",
  border: "\uE007",
};

export const LOBBY_LAYOUT = {
  spawn: { x: 0, y: 80, z: 0 },
  rulesPlinth: { x: -12, y: 80, z: 6 },
  leaderboardPlinth: { x: 12, y: 80, z: 6 },
  warmupRing: { x: 0, y: 80, z: -22 },
  cameraIntro: { x: 0, y: 92, z: -28 },
};

// Aligned with UHC Core scripts (main.js / state.js / border.js / teams.js).
// Do not invent classic-UHC rules that Core does not set.
export const CORE_RULES = {
  naturalRegeneration: true,
  pvpDuringGrace: false,
  pvpAfterGrace: true,
  keepInventory: false,
  defaultGraceMinutes: 10,
  defaultRespawnMinutes: 90,
  borderShrinksAfterGrace: true,
  scatterIsRandom: true,
  matchStartIsExternal: true,
};
