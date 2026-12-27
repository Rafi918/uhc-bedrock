# UHC lobby, visual identity, and resource-pack proposal

**Section owner:** Grok (lobby + visual identity + resource pack)  
**Branch:** `grok/uhc-lobby-visual`  
**Reviewer:** Muse (integrator)  
**Research window:** 26–27 December 2026  
**Target:** vanilla Bedrock Dedicated Server 26.70, Script API, behavior/resource packs, Xbox + phone + PC, no client mods  
**Scope:** presentation only. Match logic, border, teams, respawn, anti-cheat, and the Telegram bot stay with Muse.

This document is the research record, the feasibility matrix, the lobby/visual proposal, and the integration contract. Implementation lives under `packs/resource_pack/` and the staging folder `packs/behavior_pack/`. Existing root gameplay scripts were left untouched.

**Merge model:** Bedrock Dedicated Server cannot import scripts from a second behavior pack into UHC Core. `packs/behavior_pack/scripts/lobby/*.js` is a drop-in folder. At merge, Muse copies those modules into the UHC Core pack and adds `@minecraft/server-ui` `2.4.0` to Core `manifest.json`. The staging behavior pack is **not** a separate runtime script pack.

---

## 1. Current repo alignment

Inspected without opening `config.js`:

| Existing piece | What it means for this section |
|---|---|
| Root `manifest.json` | Current match pack is **UHC Core** 1.2.0, `min_engine_version` `[1, 26, 0]`, `@minecraft/server` **2.8.0**. Scripts live at repo root, not under `packs/`. Core does not yet declare `@minecraft/server-ui`. |
| `arabic.js` | Always reshapes Arabic to Presentation Forms-B and reverses runs. That was the correct pre-26.70 workaround. |
| `util.js` | `msgAll` / `titleAll` / `actionBar` pass every string through `ar()` when Arabic is enabled. Titles also take a title-lock so HUD titles do not wipe announcements. |
| `state.js` | Phases already exist: `LOBBY`, `GRACE`, `PLAYING`, `ENDED`. Default grace is 10 minutes; default respawn window is 90 minutes. |
| `main.js` | Match start is `handleCommand({ action: "start" })` from the bot. `naturalregeneration` is set **true**. PvP is off during grace and on after grace. `keepinventory` is false. |
| `teams.js` | Scatter uses `Math.random()` for ring radius and jitter. Positions change every game. |
| `border.js` | Border damage starts after grace. Outside-border damage is magic damage. |
| `server.properties` | Server name `UHC Iraq`, max 30 players, `transport=raknet`. |

**Critical 26.70 conflict:** Bedrock 26.70 shipped native Arabic joining and RTL (see §3). If `arabic.js` keeps reversing text on 26.70 clients, players will see **double-reversed** Arabic. This visual work stores logical UTF-8 and defaults to native display, with a toggleable visual-fallback shaper. Muse should decide when the match pack stops always calling `ar()`.

The resource pack can be enabled beside Core. Lobby scripts must be folded into Core; they cannot stay in a second script pack and be imported.

---

## 2. Featured-server lobbies in December 2026

Featured Bedrock servers still sell the first ten seconds: a readable hub, a hotbar that always works, NPCs or holograms for the popular path, and a menu for everything else.

### 2.1 What the live list actually says

Minecraft Wiki **Featured servers**, fetched 26–27 Dec 2026 ([minecraft.wiki/w/Featured_servers](https://minecraft.wiki/w/Featured_servers)):

- Active names include Mineville Zeqa, Lifeboat, CubeCraft, The Hive, GALAXITE, Enchanted, SoulSteel, Mob Maze, MegaSMP, GenWars, OneBlockOnline, Dimension Clash, Treasure Hunt, Rob a Mob, Farm It!, and Colosseum Nova (Preview).
- **Arabic is listed for two featured servers, not one:** CubeCraft **and** Lifeboat. Hive, Galaxite, Mineville Zeqa, and MegaSMP do not list Arabic on that table.
- Servers auto-detect the client language.

InPvP live stats, fetched 27 Dec 2026 ([inpvp.net/stats?view=live](https://inpvp.net/stats?view=live)): The Hive ~10.8k, CubeCraft ~8.4k, Lifeboat ~4.7k concurrent on the 24h board. These hubs are the UX baseline players already know.

The Featured Servers API capture dated **27 Sep 2026** ([gist](https://gist.github.com/xRookieFight/e85b2a5dddf4e9999f402e63084de3e8/raw/52e7128479c4a65b6efd935b491798f78cb8373c/Featured-Servers-API.md)) documents how the in-game Servers tab is filled. It is useful infrastructure context; it does not describe lobby art.

### 2.2 Lobby patterns worth copying

| Server | What players actually use | Source / date |
|---|---|---|
| **CubeCraft** | Hotbar: Game menu, Loot, Wardrobe, Back to Spawn, Social, Lobby Selector, Settings. NPCs for services. Every lobby has parkour, selfie spots, hidden areas, seasonal hunts. Sep 2026: floating text hides when blocked or far away. Nov 2026: Custom Games NPCs, Pass Lounge behind the game NPCs. | [CubeCraft lobby help](https://help.cubecraft.net/en-au/article/the-cubecraft-lobby-xfuo4z/) updated 17 Aug 2026; [CubeCap Sep 2026](https://www.cubecraft.net/threads/cubecap-september-2026.418528/); [CubeCraft featured notes](https://www.cubecraft.net/featured/) 27 Nov 2026 |
| **The Hive** | Hub + microhubs. Hotbar game selector / compass. Game NPCs with holograms and player counts. Seasonal hub rebuilds (Winterfest from 1 Dec 2026). Parkour rewards. | [Hive hub update](https://updates.playhive.com/changelog/hub-update) (historical art direction); [Hive Bedrock guide](https://bedrock.modonix.io/servers/the-hive-bedrock-server/) updated 4 Oct 2026; [Hive beginner guide](https://blockpatch.org/minecraft/the-hive/guide/) 22 Dec 2026; [Hive changelog](https://updates.playhive.com/changelog) 24 Dec 2026 |
| **Galaxite** | Hotbar of 7 items. Join by punching holograms or clicking NPCs. Seasonal hub. Parkour. | [Galaxite Main Hub](https://galaxite.fandom.com/wiki/Main_Hub) (community wiki; treat as descriptive, not official patch notes) |
| **Lifeboat / Mineville** | Same featured-server grammar: hub spawn, selectors, cosmetics, seasonal dressing. Mineville public writeups emphasize custom forms and HUD more than NPC plazas. | Featured list + InPvP counts, Dec 2026; [Mineville UI case study](https://www.axmbro.dev/projects/mineville_ui) |

Shared grammar that fits a 30-player UHC waiting lobby:

1. Spawn facing a landmark, not a blank plaza.
2. Hotbar items that work on Xbox (no hover, no right-click-only).
3. An info compass for teams, rules, leaderboard, and settings. This UHC does **not** use an in-game queue or ready state.
4. Rules and leaderboard as world objects, not only chat.
5. A short warm-up / parkour loop so waiting is not dead time.
6. Seasonal dressing that does not hide the spawn landmark.

Join camera flyovers, dense particle weather, and Marketplace-grade custom entity models are common on featured servers. Several of those stacks are partner/custom-server tech. Vanilla BDS can approximate the *feel* with camera fades, `TextPrimitive` labels, and a light particle budget. It cannot clone Hive NPC animation graphs or CubeCraft’s full cosmetic renderer.

This UHC starts matches from the Telegram bot or a website button. Scatter is random every game. The lobby is waiting and presentation only.

---

## 3. Platform facts that change the design

### 3.1 Bedrock 26.70 and Script API

- Bedrock **26.70 “Deep Freeze”** released **8 Dec 2026**, BDS `1.26.70.3` ([minecraft.wiki/w/Bedrock_Edition_26.70](https://minecraft.wiki/w/Bedrock_Edition_26.70), [changelog](https://www.minecraft.net/en-us/article/minecraft--bedrock-edition-26-70-changelog) 8 Dec 2026).
- Stable modules: `@minecraft/server` **2.12.0**, `@minecraft/server-ui` **2.4.0**. Beta: server `2.13.0-beta`, UI `2.5.0-beta` ([Diamond Production script setup](https://www.diamondproduction.net/script-setup), page still labeled game 1.26.62 / last updated 5 Nov 2026, but lists 2.12.0 / 2.4.0; [JaylyMC Script API v26.70](https://jaylydev.github.io/scriptapi-docs/latest/), updated for 26.70).
- `@minecraft/server-net`, `@minecraft/server-admin`, and `@minecraft/server-graphics` exist; net/admin/graphics on BDS need `permissions.json`. This visual work does **not** need them.
- Camera: `player.camera.fade()`, `setCamera()`, `setCameraWithEase()`, `playAnimation()`, `clear()` ([Camera class](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/camera?view=minecraft-bedrock-stable); [free-camera tutorial](https://learn.microsoft.com/en-us/minecraft/creator/documents/camerasystem/freecamerascriptapitutorial?view=minecraft-bedrock-stable) 12 May 2026). `setCameraWithEase` is still marked pre-release on Learn.
- Floating text: `TextPrimitive` + `world.primitiveShapesManager` is the vanilla hologram path in 26.x. 26.70 notes: PrimitiveText is no longer hidden when “In Game Player Names” is off; RawText length bugs were fixed. Community notes (Jul–Sep 2026): shapes do **not** persist across reload, cap around 1000, text alpha is unreliable.

UHC Core still depends on `@minecraft/server` 2.8.0. Camera fades and stable TextPrimitive visibility live in later 2.x. Muse can keep Core on 2.8.0 until a planned bump, but forms need `@minecraft/server-ui` added to Core at fold-in.

### 3.2 Server software, late 2026

| Stack | Status | Lobby implication |
|---|---|---|
| **Vanilla BDS** | Official, updates with the client | Packs + Script API only. Correct target for this UHC. |
| **PocketMine-MP** | End of support announced July 2026; last release supports Bedrock 26.30 | Not viable for a 26.70 relaunch. |
| **PowerNukkitX** | Active; 3.0.6 listed for Bedrock 26.60 as of 3 Nov 2026 | Plugin NPCs/holograms, but not vanilla survival. |
| **Endstone** | Third-party BDS-based Python/C++ plugins | Deeper hooks, extra compatibility matrix. |
| **Java + Geyser** | Mature Java plugins, Bedrock via bridge | Best plugin holograms; not official Bedrock survival. |

Sources: [EternalZero, 3 Nov 2026](https://eternalzero.cloud/blog/bedrock-server-software-bds-vs-pocketmine-vs-powernukkitx); [TechBloat, 15 Oct 2026](https://www.techbloat.com/do-minecraft-bedrock-servers-support-plugins-what-works-in-2026.html).

Stay on vanilla BDS. Plugin stacks buy prettier NPCs and lose vanilla UHC feel.

### 3.3 JSON UI on `hud_screen`

Dynamic HUD text on vanilla BDS is still a title/actionbar trick:

- `#hud_title_text_string` carries `/title` text into JSON UI.
- `property_bag` + `visibility_changed` preserves a prefixed payload so later normal titles do not wipe the badge ([Preserve Title Texts](https://wiki.bedrock.dev/json-ui/preserve-title-texts.html), 23 Dec 2026).
- Factories / `#collection_length` / `#maximum_grid_items` can grow lists from title strings ([Dynamic Content Generation](https://wiki.bedrock.dev/json-ui/dynamic-content-generation), 23 Dec 2026). Too heavy for this HUD.
- Add elements with `root_panel` `modifications` / `insert_front` ([Adding HUD Elements](https://wiki.bedrock.dev/json-ui/add-hud-elements.html), 23 Dec 2026).
- Best practices: JSON-UI is unversioned; modify as little vanilla as possible; JSON-UI is the **second most costly add-on subsystem after entities**; bindings and operators cost FPS; prefer `ignored` over `visible: false` for unused trees ([best practices](https://github.com/Bedrock-OSS/bedrock-wiki/blob/wiki/docs/json-ui/best-practices.md), fetched 27 Dec 2026).

**What can be dynamic:** title, subtitle, actionbar, scoreboard, boss bars, some paper-doll/hotbar bindings, and title-driven preserved labels.  
**What stays static:** most custom art, nine-slice panels, glyph icons, layout.  
**Xbox / phone risks:** overscan and notches, large UI scale, weaker GPUs, long UI loads if the HUD tree is fat. Keep one compact top-center badge, ASCII payload, no factory grids.

`$actionbar_text` is a possible second channel. This pack uses titles for the badge and leaves actionbar as a script fallback, because UHC Core already uses actionbar for match HUD.

**Title hiding is deferred.** Overriding vanilla `title_text` bindings can break match announcements. The HUD sketch is additive only until a live 26.70 BDS test proves a safe hide path.

### 3.4 Arabic / RTL, December 2026

This is the largest UX change of the year.

1. **MCPE-235981** filed 11 Feb 2026: Bedrock drew Arabic/Persian as isolated LTR glyphs (`م ا ل س` for `سلام`). Resolved **Fixed in 26.70.21 Preview / 26.70**, updated 8 Dec 2026 ([bugs.mojang.com/browse/MCPE-235981](https://bugs.mojang.com/browse/MCPE-235981)).
2. Official 26.70 changelog, 8 Dec 2026: *“Arabic and Persian text in-game is now shown with joined letters and in right-to-left order, including in chat, on signs and while typing (MCPE-235981).”*
3. Historical breakage: MCPE-181171 / MCPE-9992; Geyser [issue #3394](https://github.com/GeyserMC/Geyser/issues/3394) (closed as a client bug); Geyser [issue #6232](https://github.com/GeyserMC/Geyser/issues/6232) filed 12 Mar 2026 asking Geyser to reshape Bedrock text, closed the same day with a pointer to third-party fixers.
4. Community fixer [Arabic Text Fixer](https://www.curseforge.com/minecraft-bedrock/addons/arabic-text-fixer) last updated **8 Oct 2026** (not mid-November): still reshapes chat/signs/items for 26.50-era clients.

**Do not assume every surface is fixed.** The changelog names chat, signs, and typing. JSON UI labels, `TextPrimitive`, NPC nametags, item hover names, and Xbox/phone font fallbacks still need a real-device pass. Clients that have not updated past 26.70 still need visual-order text.

**Working approach used here:**

- Store logical UTF-8 in `.lang` files and script strings.
- Default `arabicMode: "native"` for 26.70+.
- Keep `arabic_shaper.js` as a pure-JS visual-fallback (joining forms, lam-alef, LTR token preservation, `§` codes).
- Per-player toggle in Settings.
- HUD payload stays ASCII (`LOBBY 12 ±500`) so the badge never depends on shaping.
- Mixed lines: Arabic label, then a space, then the Latin/number token (`الحدود ±500`). Never reverse digits or `UHC`.
- After Muse verifies Xbox + iOS + Android + Windows on 26.70, turn **off** the always-on reshaper in root `arabic.js`. Until then, keep a global fallback switch.

Lobby chrome uses clear Modern Standard Arabic: `ردهة الانتظار`, `فترة السماح`, `نافذة العودة`, `المظهر`, `لوحة الصدارة`.

---

## 4. Feasibility matrix

Legend: **Yes** = vanilla BDS can ship it. **Partial** = workaround with limits. **No** = needs another stack or is not honest to fake.

| Feature | Vanilla BDS + Script API + RP JSON UI | PowerNukkitX / Endstone / Java+Geyser | PocketMine-MP (EOL) |
|---|---|---|---|
| Interactive NPCs | **Partial.** Vanilla `minecraft:npc` plus `playerInteractWithEntity` can open forms. Custom models/animations need entity RP work and still look simpler than Hive NPCs. | **Yes.** Plugin NPCs are the featured-server look. | Historical yes; client 26.70 cannot join last PMMP. |
| Floating holograms | **Partial / Yes for labels.** `TextPrimitive` (26.30+, visibility fixes in 26.70). No persistence across reload; 1000-shape cap; Arabic on this surface is unproven. Armor-stand nametags remain the fallback. | **Yes.** Packet holograms, clickable armor stands. | Historical yes. |
| Live leaderboards | **Partial.** Scoreboard sidebar, `TextPrimitive` refreshed on an interval, or forms. No featured-server animated boards. | **Yes.** | Historical yes. |
| Portals / waiting landmarks | **Yes.** A physical landmark or portal frame can mark spawn. This UHC does not use an in-game queue portal or ready state. Match start stays external. | **Yes.** | Historical yes. |
| Join camera cutscenes and fades | **Partial / Yes.** `camera.fade` and `minecraft:free` work. The join helper must `clear()` on timer, movement, and leave. Ease APIs still have preview caveats. | **Yes**, plus packet camera tricks. | Limited. |
| Particle / sound design | **Yes.** Vanilla particles and vanilla sound **event IDs** (`random.orb`, `random.click`). No custom `sound_definitions.json` aliases. Budget tightly on Xbox/phone. | **Yes.** | Yes, different API. |
| Custom HUD + BossBars | **Partial.** JSON UI badge via prefixed titles; vanilla boss bars via wither/dragon or `/bossbar` if enabled. No CSS-like HUD. Keep bindings few. Do not override vanilla `title_text` until proven. | **Yes.** Richer HUDs, sometimes client-pack dependent. | Plugin scoreboards/bossbars. |
| Custom forms / menus | **Yes.** `ActionFormData` / `ModalFormData` / `MessageFormData`. Buttons need short labels for phone and controller. Requires `@minecraft/server-ui` on the Core pack that runs the scripts. | **Yes**, plus chest GUIs. | Chest GUIs / forms depending on version. |
| Lobby hotbar items | **Yes.** Custom items `uhc:menu_compass` etc. Give on join in lobby phase only. | **Yes.** | Yes. |
| Win effects | **Yes.** Title, vanilla sound event, totem/endrod particles, short fade. No client shaders. | **Yes.** | Yes. |
| Custom fonts / glyphs | **Partial.** `glyph_E0.png` icons work. A full Arabic replacement font is risky after 26.70 native shaping and can break Latin HUD. Prefer vanilla font + a few PUA icons. | Packs still help; Java fonts differ. | Packs. |
| Arabic RTL rendering | **Partial → Yes on 26.70 chat/signs/typing.** Dual-mode pipeline required until every surface is verified. JSON UI / holograms / item names still need device tests. | Depends on Geyser + client version. | Old clients need reshapers. |
| Marketplace cosmetics / pets | **No** as featured servers do it. Lobby particles and titles only. | Closer, still not Marketplace. | No. |
| Client mods | **No.** Forbidden. | Some Java clients; Bedrock still vanilla. | No. |

Honest summary: vanilla BDS can deliver a waiting lobby with hotbar, forms, hologram labels, camera fade, and seasonal build. It cannot deliver Hive-grade animated NPC crowds or packet hologram minigames. For a 30-player UHC that is enough, and it keeps combat vanilla.

---

## 5. Lobby and visual identity proposal

Theme for the mid-year / Ramadan-night relaunch: **obsidian night, crescent gold, lantern ember**. Readable on a phone in sunlight and on a TV across a room. No neon clutter, no tiny gray text.

### 5.1 Color

| Token | Hex | `§` | Use |
|---|---|---|---|
| Obsidian | `#121016` | `§0` | Panels, night sky builds |
| Deep night | `#1C1824` | `§8` | Secondary surfaces |
| Crescent gold | `#D4A84A` | `§6` | Titles, borders, compass |
| Lantern | `#FFBA4A` | `§e` | Warm highlights, join beat |
| Ember | `#C44030` | `§c` | PvP, danger, border close |
| Deep danger | `#8B1E1E` | `§4` | Final death, hard warnings |
| Grace emerald | `#2EA870` | `§a` | Grace remaining, safe waiting |
| Cream | `#F4E8D0` | `§f` | Body text |

Keep danger and grace as the only saturated accents. Gold is identity, not a warning.

### 5.2 Typography and glyphs

- Body: vanilla Bedrock font. It already has to carry Arabic after 26.70.
- Titles: `§6§l` gold bold, short. Phone forms wrap badly past ~20 Arabic characters.
- Icons: `font/glyph_E0.png` private-use sheet  
  - `U+E000` crescent  
  - `U+E001` compass  
  - `U+E002` banner  
  - `U+E003` star  
  - `U+E004` scroll  
  - `U+E005` alive  
  - `U+E006` danger  
  - `U+E007` border  
- HUD badge text is ASCII on purpose. Localized phase names belong in forms and chat, not in the title-driven badge.

Placeholder item/UI PNGs are original pixel art generated by `scripts/generate_lobby_textures.py`. Replace in place when final art exists.

### 5.3 Soundscape

Scripts play verified vanilla Bedrock sound **event IDs** directly. There is no `sounds/sound_definitions.json`. In that file, `name` must be a sound file path such as `sounds/random/orb`, not an event id such as `random.orb`. Dropping aliases avoids a broken path on BDS.

| Moment | Vanilla event ID |
|---|---|
| Join / return to lobby | `random.orb` |
| Open menu | `random.click` |
| Countdown tick | `note.hat` |
| Scatter / start | `raid.horn` |
| Grace ends | `mob.wither.spawn` |
| Border move | `beacon.deactivate` |
| Win | `ui.toast.challenge_complete` |

No custom `.ogg` files in this skeleton. Add recorded lantern beds later only if they stay under a small download size and use real file paths.

### 5.4 Particles

Vanilla only, lobby-only, low count:

- Lantern points: `minecraft:basic_flame_particle`
- Grace / safe waiting: `minecraft:villager_happy`
- Danger / border: `minecraft:basic_smoke_particle`
- Win: `minecraft:totem_particle` + `minecraft:endrod`
- Appearance spark: `minecraft:endrod`

Cap lobby emitters. Xbox and mid-range phones drop frames before chat does.

### 5.5 Physical lobby layout

Build once, keep spawn readable. Suggested origin `0 80 0` (Muse can rebase):

```
                    [warm-up / parkour ring]  z = -22
                              |
[rules plinth] ---- [SPAWN amphitheater] ---- [leaderboard plinth]
   x = -12                    |                      x = +12
                              |
                      camera intro at 0 92 -28 looking at spawn
```

- **Spawn amphitheater:** circular blackstone/obsidian seating, gold trim, hanging lanterns, crescent moon backdrop. Players land facing the crescent landmark.
- **Rules plinth:** lectern or NPC + scroll item. Short rules that match Core, not classic-UHC myths.
- **Leaderboard plinth:** top wins / kills. Refresh from Muse’s stats, not from this pack.
- **Warm-up ring:** jump pads or a short parkour. Adventure mode, no PvP, no item drop.
- **Season pass:** extra lanterns and a crescent banner for Ramadan nights.

There is no queue portal and no ready pad. Match start stays on the Telegram bot or website button. Scatter is random every game.

Adventure mode in lobby. Clear lobby items before scatter.

### 5.6 Menu tree

Controller-first `ActionFormData`. The compass is an **info menu** with four entries.

```
UHC info  (compass)
├── Teams                 → Muse teams UI
├── Rules                 → Core-accurate rules
├── Leaderboard           → Muse stats
└── Settings
    └── Arabic visual fallback toggle
```

Appearance stays on the optional hotbar star (`uhc:cosmetic_star`) and is not a compass entry. `ModalFormData` only for the Arabic toggle. Keep button text short: `الفرق`, `القوانين`, `لوحة الصدارة`, `الإعدادات`.

Hotbar (lobby phase only):

| Slot | Item |
|---|---|
| 1 | `uhc:menu_compass` |
| 2 | `uhc:team_banner` |
| 5 | `uhc:rules_scroll` |
| 8 | `uhc:cosmetic_star` |

Xbox uses the same slots. No off-hand requirement.

### 5.7 HUD layout

One badge, top-center, 176×22, 10 px from the top so phone notches and Xbox overscan miss it.

```
[ crescent ]  LOBBY 12 ±500
```

Protocol: after fold-in, Core calls `pushHud(player, { phase, alive, border }, { isTitleLocked: titleLocked })`. The helper:

1. Encodes ASCII `uhc:hud:LOBBY 12 ±500`.
2. Skips the send if Core `titleLocked(player)` is true.
3. Skips the send if the same payload was already sent to that player.
4. Otherwise sends a 2-tick title pulse.

JSON UI currently:

1. Adds the custom badge to `root_panel` only.
2. Preserves any title containing `uhc:hud:` in a local `property_bag`.
3. Strips the prefix and draws the rest.

**Deferred / unproven:** hiding vanilla `title_text` when the prefix is present. That override is **not** in `hud_screen.json` until live BDS 26.70 testing proves it cannot break match titles. Until then, a HUD pulse may briefly flash as a title. Change-only sending and `titleLock` reduce how often that happens.

No factory grids, no animated HUD, no second sidebar. Scoreboard HUD can stay as Muse already has it.

### 5.8 Join and win beats

Join (optional, skippable):

1. Fade obsidian 0.4 / 0.2 / 0.6 s.
2. Free camera at intro point looking at spawn.
3. Lantern particle + `random.orb`.
4. `playJoinPresentation` itself calls `camera.clear()` when:
   - the 40-tick timer expires,
   - the player moves past `0.45` blocks from the join origin,
   - or the player leaves (`world.beforeEvents.playerLeave`).
   Interval and timeout handles are cleared with the session. No leaked runs.

Win:

1. `ui.toast.challenge_complete`
2. Totem/endrod at the winner
3. Gold title + cream subtitle
4. Return to lobby dressing, not a second cinematic

If camera APIs throw on a platform, skip to fade + sound. Never leave a free camera active.

### 5.9 Rules text must match Core

Confirmed from root gameplay scripts, excluding `config.js`:

| Rule | Core behavior | Source |
|---|---|---|
| Natural regeneration | **On** (`naturalregeneration` true) at restore, match start, match end, and watchdog | `main.js` |
| PvP | Off during grace; on when grace ends | `main.js` |
| Grace | Default 10 minutes | `state.js` |
| Respawn window | Default 90 minutes; then death is final | `state.js`, `main.js` |
| Keep inventory | False | `main.js` |
| Border | Starts shrinking after grace; outside damage after grace | `main.js`, `border.js` |
| Scatter | Random ring/jitter each game | `teams.js` |
| Match start | External command path (`start`) | `main.js` |

Lobby rules copy must not say “no natural regeneration”.

---

## 6. Arabic / RTL UX architecture

```
logical UTF-8  (.lang, script strings, Muse messages)
        │
        ▼
 per-player mode? ── native (default, 26.70+) ──► send unchanged
        │
        └── visual-fallback ──► arabic_shaper.js
                                  joining forms
                                  lam-alef
                                  keep UHC / digits / § codes
                                  reverse Arabic runs only
```

Rules for writers:

- Write Arabic in logical order in source. Never pre-reverse `.lang` files.
- Put numbers and Latin ids after the Arabic label.
- Do not mix reshaped and native strings in one line.
- Test chat, forms, item names, scoreboard, `TextPrimitive`, JSON UI badge, signs, and Xbox on-screen keyboard separately.
- Root `arabic.js` currently reshapes everything. After 26.70 device proof, Muse should gate it behind the same native/fallback switch or Arabic will double-reverse.

Iraqi dialect in current match chat can stay. Lobby chrome in this pack uses clear Modern Standard Arabic that still reads on a TV.

---

## 7. Integration contract for Muse

### 7.1 What to enable

- **Resource pack:** `packs/resource_pack` (`a3c8e1f2-7b4d-4e91-9c2a-5f6d8e0b1a73`). Enable on the world.
- **Staging behavior folder:** `packs/behavior_pack` holds custom items and drop-in scripts. It has **no script module and no entry file**. Do not treat it as a second runtime script pack.

### 7.2 Fold scripts into UHC Core

BDS script modules cannot import files from another behavior pack. At merge:

1. Copy `packs/behavior_pack/scripts/lobby/*.js` into the Core pack, for example `scripts/lobby/`.
2. Copy the four item JSON files into Core `items/` if Core will own the custom items.
3. Add this dependency to Core `manifest.json`:

```json
{
  "module_name": "@minecraft/server-ui",
  "version": "2.4.0"
}
```

4. Import the folded modules from Core gameplay code. Example after the copy:

```js
import { showMainMenu, playJoinPresentation, playVictoryPresentation, showAppearance } from "./lobby/lobby_menus.js";
import { pushHud, forgetHudPayload } from "./lobby/hud_protocol.js";
import { titleLocked } from "./util.js";
```

There is no `index.js` and no cross-pack export barrel.

### 7.3 Call sites

| Trigger | Call | Notes |
|---|---|---|
| Player joins during `LOBBY` | `playJoinPresentation(player)` | Camera auto-clears on timer, movement, and leave. Give hotbar items in the same lobby-join hook Muse already owns. |
| Compass use | `showMainMenu(player, { teams, stats })` | Four entries: teams, rules, leaderboard, settings. Rules/settings have defaults. Teams/stats must call Muse. |
| Appearance star | `showAppearance(player)` | Optional hotbar item, not a compass entry. |
| Phase / alive / border tick | `pushHud(player, { phase, alive, border }, { isTitleLocked: titleLocked })` | ASCII payload. Change-only. Respect Core title lock. Do not reshape. |
| Match win | `playVictoryPresentation(player)` | Presentation only. |
| Player leaves | handled inside `lobby_menus.js` | Clears camera session, HUD cache, Arabic mode. |
| Scatter starts | remove lobby items | Gameplay still owns scatter. Camera should already be clear. |

This work will not:

- change border, teams, respawn, anti-cheat, or bot code
- start or stop matches
- add an in-game queue or ready state
- write to `config.js`
- replace root `arabic.js` until Muse decides

Suggested first integration slice: enable the resource pack only, confirm HUD badge + item names, then fold scripts into Core and add `@minecraft/server-ui`.

---

## 8. What shipped on this branch

Resource pack: manifest, UI defs, additive low-binding HUD, en/ar strings, item texture table, placeholder PNGs, `glyph_E0` sheet. No `terrain_texture.json`. No `sound_definitions.json`.

Staging behavior folder: data-only manifest, four lobby items, drop-in `scripts/lobby/` modules (`visual_config.js`, `arabic_shaper.js`, `hud_protocol.js`, `join_camera_session.js`, `lobby_menus.js`). No `index.js`.

Verification scripts: `scripts/verify_lobby_pack.py`, `tests/arabic_shaper.test.mjs`, `scripts/generate_lobby_textures.py`.

---

## 9. Unproven on a real BDS / device

These need Muse’s 26.70 world, not this Linux workspace:

- JSON UI `#hud_title_text_string` preserve behavior on live 26.70 clients
- Whether a later `title_text` hide override can be added without breaking match titles (**deferred; not shipped**)
- Whether a 2-tick HUD title pulse is acceptable while title hiding is deferred
- Arabic native rendering on Xbox, iOS, Android, Windows for forms, item names, scoreboard, `TextPrimitive`, and JSON UI labels
- Camera fade + free-camera intro feel, movement threshold, and leave cleanup
- Custom item icons after BDS atlas stitch
- Vanilla sound event playback on all three platforms
- Placeholder PNG readability at phone UI scale
- Folded-in `titleLocked` gate against Core `titleAll`

---

## 10. Open questions for Muse

1. After device tests, should root `arabic.js` default to native on 26.70 and keep reshape as fallback only?
2. Keep UHC Core on `@minecraft/server` 2.8.0, or bump Core when folding in lobby scripts and `@minecraft/server-ui` 2.4.0?
3. Lobby origin and map: new lobby dimension/build, or dress the current spawn?
4. Keep the optional appearance star on the hotbar, or compass + teams/rules only?
5. After live HUD tests, is a title-hide override safe, or should HUD stay actionbar-only?
6. Ramadan dressing: extra lanterns only, or a full hub reskin before relaunch?

---

## 11. Source list (accessed 26–27 Dec 2026 unless noted)

- https://minecraft.wiki/w/Featured_servers
- https://minecraft.wiki/w/Bedrock_Edition_26.70
- https://www.minecraft.net/en-us/article/minecraft--bedrock-edition-26-70-changelog (8 Dec 2026)
- https://jaylydev.github.io/scriptapi-docs/latest/
- https://www.diamondproduction.net/script-setup
- https://inpvp.net/stats?view=live
- https://gist.github.com/xRookieFight/e85b2a5dddf4e9999f402e63084de3e8/raw/52e7128479c4a65b6efd935b491798f78cb8373c/Featured-Servers-API.md (capture 27 Sep 2026)
- https://help.cubecraft.net/en-au/article/the-cubecraft-lobby-xfuo4z/ (17 Aug 2026)
- https://www.cubecraft.net/threads/cubecap-september-2026.418528/
- https://www.cubecraft.net/featured/
- https://bedrock.modonix.io/servers/the-hive-bedrock-server/ (4 Oct 2026)
- https://blockpatch.org/minecraft/the-hive/guide/ (22 Dec 2026)
- https://updates.playhive.com/changelog
- https://galaxite.fandom.com/wiki/Main_Hub
- https://eternalzero.cloud/blog/bedrock-server-software-bds-vs-pocketmine-vs-powernukkitx (3 Nov 2026)
- https://www.techbloat.com/do-minecraft-bedrock-servers-support-plugins-what-works-in-2026.html (15 Oct 2026)
- https://wiki.bedrock.dev/json-ui/dynamic-content-generation
- https://wiki.bedrock.dev/json-ui/preserve-title-texts.html
- https://wiki.bedrock.dev/json-ui/add-hud-elements.html
- https://github.com/Bedrock-OSS/bedrock-wiki/blob/wiki/docs/json-ui/best-practices.md
- https://bugs.mojang.com/browse/MCPE-235981
- https://github.com/GeyserMC/Geyser/issues/6232
- https://github.com/GeyserMC/Geyser/issues/3394
- https://www.curseforge.com/minecraft-bedrock/addons/arabic-text-fixer (updated 8 Oct 2026)
- https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/camera?view=minecraft-bedrock-stable
- https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/primitiveshapesmanager?view=minecraft-bedrock-stable
- https://learn.microsoft.com/en-us/minecraft/creator/reference/content/addonsreference/examples/addonmanifest
