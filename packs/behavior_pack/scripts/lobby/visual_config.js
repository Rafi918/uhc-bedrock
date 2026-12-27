// UHC lobby visual identity — presentation constants only.
// Muse's gameplay layer should read these values; this file does not start matches.

export const VISUAL = {
  packId: "uhc-lobby-visual",
  autowire: false,
  arabicMode: "native", // "native" | "visual-fallback"
  hudPrefix: "uhc:hud:",
  hudStayTicks: 2,
  actionbarFallback: true,
  joinCamera: true,
  joinFade: true,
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
  ready: "§a",
  muted: "§7",
};

export const PALETTE_HEX = {
  obsidian: "#121016",
  deepNight: "#1C1824",
  crescentGold: "#D4A84A",
  lantern: "#FFBA4A",
  ember: "#C44030",
  ready: "#2EA870",
  cream: "#F4E8D0",
};

export const ITEMS = {
  menu: "uhc:menu_compass",
  teams: "uhc:team_banner",
  cosmetics: "uhc:cosmetic_star",
  rules: "uhc:rules_scroll",
};

export const HOTBAR = [
  { slot: 0, item: ITEMS.menu },
  { slot: 1, item: ITEMS.teams },
  { slot: 4, item: ITEMS.rules },
  { slot: 7, item: ITEMS.cosmetics },
];

export const SOUNDS = {
  join: "uhc.lobby.join",
  menu: "uhc.lobby.menu",
  ready: "uhc.lobby.ready",
  countdown: "uhc.countdown.tick",
  go: "uhc.countdown.go",
  graceEnd: "uhc.match.grace_end",
  border: "uhc.match.border",
  victory: "uhc.match.victory",
};

export const PARTICLES = {
  lantern: "minecraft:basic_flame_particle",
  ready: "minecraft:villager_happy",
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
  queuePortal: { x: 0, y: 80, z: 18 },
  rulesPlinth: { x: -12, y: 80, z: 6 },
  leaderboardPlinth: { x: 12, y: 80, z: 6 },
  warmupRing: { x: 0, y: 80, z: -22 },
  cameraIntro: { x: 0, y: 92, z: -28 },
};
