# The Brasswick Clock: a point-and-click adventure — 7 scenes, 81 hotspots, 11 puzzles, 15 inventory items, 6 talking characters, 230+ dialogue lines, 1 win ending

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/shangenb666/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/shangenb666/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Entry for the make.fun bounty: **[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)** — $100 pot, 50 places paid, judged head-to-head by an AI judge on screenshots and source outline.

Snow is falling on Brasswick, and the Great Clock has stopped at 11:58. If it does not
chime twelve, the Winter Lights stay dark and the festival is lost. Old Tobin has
sprained his ankle — so his apprentice, **Nora Quill, 19**, must fix the clock herself
before midnight: oil the drawer, open the tower, bribe the cat, light the stairs, fit
the cog, fish the pendulum weight out of the well, climb to the belfry to feed the
pigeons and free the Great Bell, feed the cellar furnace and free the counterweight,
and wind the clock on the roof.

## How to play

Open `game/index.html` in a desktop browser. No build step, no server needed, no
network requests — every file the game loads lives under `game/`, and all art is drawn
in code (inline SVG) and all sound is made in code (WebAudio).

- **Mouse:** click a glowing spot to look, talk, pick up, or use. Click an inventory
  item to select it, then click a glowing spot to use it there. Click two inventory
  items to combine them.
- **Keyboard:** `1`–`9` select an inventory item, `H` hint, `M` sound on/off,
  `R` restart, `Esc` put an item away, `Enter` start.
- The **objective line** in the top bar always tells you the next goal; the **Hint**
  button gives a contextual hint for the current stage; the counter shows puzzles
  solved out of 11.

## The seven scenes

1. **Tobin's Clockmaker Workshop** — 11 hotspots: Old Tobin, the rusty drawer, the wall
   of clocks (41 clocks, one stopped at 11:58), the wool ball, the brass hook, the
   tin of birdseed, the workbench, the workshop window, the door to the square, the
   trapdoor down to the cellar, Nora herself.
2. **Brasswick Town Square** — 9 hotspots: Baker Marta, the market stall, the frozen
   fountain, the crow on the lamp post, the pigeon loft, the snowy rooftops, the notice
   board, the locked clock tower door, Nora herself.
3. **Clock Tower Stairwell** — 8 hotspots: the sleeping tower cat, the dark stairwell,
   the old chest, Tobin's portrait, the hanging bell rope, the old stonework, the
   gear-room door, the tower window.
4. **The Gear Room** — 8 hotspots: the jammed gear, the empty cog slot, the bare
   pendulum, the old well, the crank handle, the oil barrel, the great gears, the
   oil-stained rag.
5. **The Clock Face Rooftop** — 7 hotspots: the Great Clock face, the crank socket,
   the Great Bell, the festival flag, the hatch to the belfry, the town lights,
   Brasswick below.
6. **The Belfry** — 24 hotspots: Old Wren the bell-keeper, the pigeons nested in the
   bell's mouth, the crooked clapper, three louvered shutters, Wren's logbook, the
   chime board, Wren's mug of tea, the moon through the louvers, the snowdrift, the
   spare rope coil, the star chart, the spare clapper, the pigeon ledge, the bell
   wheel, the coat peg, the moonbeam pool, Wren's toolbox, the bell rope, the Great
   Bell, the great beam, the hatch down to the roof, Nora herself. The bell chamber
   above the clock face: moonlight through the louvers, snow drifting in, and forty
   pigeons who answer to seed.
7. **The Cellar** — 14 hotspots: Ember the stoker, the coal pile, the iron furnace,
   the driving weight in its deep pit, the trapdoor stairs back up, the barrels, the
   pressure gauge, the ceiling pipes, the coal chute, Ember's shift ledger, his
   worktable, the cobweb, Crumb the cellar rat, Nora herself. Below the workshop
   floorboards: coal dust, cold iron, a furnace that wants feeding, and a chain
   that wants oiling — the clock's drive, kept alive from below.

## The eleven puzzles

1. Oil the rusty workbench drawer → find the **brass cog**.
2. Unlock the clock tower door with the **brass key**.
3. Fill the storm lantern with oil → **lit lantern**; light the dark stairwell.
4. Give the **wool ball** to the tower cat → it leaves the gear-room door.
5. Fit the **brass cog** into the empty slot in the gear room.
6. Oil the jammed gear → the tower's gears turn again.
7. Combine **rope + brass hook** → **hooked rope**; fish the **pendulum weight** out
   of the well and hang it on the pendulum.
8. Take the **crank handle** to the roof and wind the Great Clock → **midnight chimes,
   the Winter Lights blaze, you win.**
9. **The pigeon nest (belfry, multi-step):** take the **birdseed** from the workshop
   shelf, scatter it on the belfry ledge so the pigeons leave the bell's mouth,
   talk to Old Wren — he trades a straight **brass pin** for fed pigeons — then
   use the pin on the crooked **clapper** so the Great Bell can sing again.
10. **The louvers (belfry):** open the left and right shutters by hand, oil the
    rusted middle hinge, and all three stand open so the bell's voice reaches
    the whole town.
11. **The counterweight (cellar, multi-step):** take **Coal** from the pile under
    the chute, feed it to the **furnace** so it roars, talk to **Ember** — he trades
    his spare **chain** for a warm furnace — then use the chain on the **driving
    weight** in the deep pit so the clock's drive runs true again and keeps ticking
    till spring.

## Inventory items (15)

Brass Key, Oil Can (the two you start with), Brass Cog, Wool Ball, Lantern, Lit
Lantern, Rope, Brass Hook, Hooked Rope, Pendulum Weight, Crank Handle, Birdseed,
Brass Pin, Coal, Counterweight Chain — plus a Festival Ticket, a gift from Baker Marta once the tower is open.

## Characters (6, all with cycling dialogue)

- **Nora Quill** — the player character, 19, apprentice clockmaker.
- **Old Tobin** — master clockmaker, sprained ankle, gives the quest and the hints.
- **Baker Marta** — sells buns, lends the lantern, gives the festival ticket.
- **The Crow** — a glossy black know-it-all on the lamp post; it knows where everything is.
- **Old Wren** — bell-keeper of the belfry, forty years up the ladder; he talks to his
  forty pigeons like staff, keeps a logbook of bell-ringing and pigeon gossip, and
  trades a straight clapper pin for fed pigeons. He remembers what you did.
- **Ember** — stoker of the cellar, red hair under a flat cap, soot on his cheek;
  he keeps the furnace and the driving weight, brews proper tea (none of Wren's
  bell water), keeps a shift ledger of every scoop and chain inspection, and
  trades his spare counterweight chain for a warm furnace. He remembers what you did.
- Plus the **Tower Cat**, who guards the gear-room door and can be bribed with wool.

## Meet the pigeons

Wren keeps forty pigeons in the belfry, and seven of them have names — click the
fed pigeons on the ledge to meet them in rotation:

- **Duchess** — fat as a bun, runs the flock from the best ledge. She once stole
  a whole currant bun off Marta's stall and fed it to her chicks.
- **Major** — grey, with a limp; he runs the Duchess's errands and took her left side in 2011.
- **Biscuit** — steals crumbs. Once stole the crow's crumb. The crow has never forgotten.
- **Professor** — watches everything for hours without moving. Very wise, or very cold.
- **Mrs. Crumb** — judges everyone, pigeons and people alike.
- **Little Dot** — small as a thimble; arrived in 2015, took the highest beam, never came down.
- **Sergeant Beak** — inspects the bell wheel and finds it wanting. He passed it after Wren oiled it.

The rest of the flock is implied by the ledge, the feathers on the floor, the two
pigeons dozing on the top beam, the pair flying past the louvers, and Wren's logbook.

## Wren's logbook

Fourteen dated entries, read by clicking the logbook on its stool in rotation:

- **1986:** "Winter Lights. Bell rang twelve clean. Pigeons stole the mayor's hat. A good night."
- **1994:** "The Duchess arrived, fat as a bun, and took the best ledge. She has ruled the flock ever since. I do not argue."
- **1999:** "The bell wheel jammed in the frost. I oiled it by lantern light and the Sergeant watched the whole time. He approved."
- **2001:** "Mrs. Crumb judged the new mayor and found him wanting. She has judged every mayor since. She has never been wrong."
- **2003:** "Snow to the sills. The middle louver stuck again. Oiled it with bacon fat. It held till spring."
- **2005:** "Little Dot chased the crow off the beam. The crow has never forgiven her. I have written it down so nobody else has to remember."
- **2008:** "Sergeant Beak inspected the bell wheel and found it wanting. I oiled it. He inspected it again. It passed."
- **2011:** "The Major arrived with a limp and took the Duchess's left side. He runs her errands now. A good bird, and loyal."
- **2012:** "The bell rang itself at three in the morning. Wind, or the tower remembering. I wrote it down and went back to bed."
- **2015:** "Little Dot arrived, small as a thimble, and took the highest beam. She has never come down. She rules from above."
- **2018:** "Biscuit stole the crow's crumb. The crow has never forgotten. I have written it down so nobody else has to remember."
- **2020:** "The Professor watched the snow for six hours without moving. I have decided he is either very wise or very cold."
- **Last year:** "Nora Quill, age eighteen, climbed up to see the bell. Asked forty questions. She'll do."
- **Tonight:** "The clock stopped at 11:58. Tobin's girl is coming. I have left the toolbox open and the tea on. We shall see."

## The chime board

Nine notes, rung by clicking the board in rotation — Wren's morning pattern,
the one that wakes the tower:

- A bright E, clear as a dropped coin — Wren's favourite.
- A warm G, low and round — the tower answers with a hum.
- A deep C that shakes the dust off the beams — the pigeons all look up.
- All three together, a chord that hangs in the cold air like a held breath.
- E, G, C, then E again — Wren's morning pattern.
- A low C that rolls through the floorboards and up through your boots.
- A bright E that startles the pigeons on the beam.
- A low G that settles over the belfry like a blanket — Wren hums along, off-key.
- A clear C that hangs in the cold air and fades slowly, like the tower is thinking.

## Walkthrough (the full solution, in order)

1. Workshop: use the **Oil Can** on the **Rusty Drawer** → take the **Brass Cog**.
   Take the **Wool Ball** from the coat hook and the **Brass Hook** from the bench.
   Take the **Birdseed** tin from the shelf above the bench. Talk to Tobin for the quest.
2. Square: take the **Lantern** from Marta's stall; use the **Oil Can** on it (or
   combine Lantern + Oil Can in the inventory) → **Lit Lantern**. Talk to Marta and
   the Crow for hints. Use the **Brass Key** on the **tower door**.
3. Tower: take the **Rope** from the old chest. Give the **Wool Ball** to the **cat**.
   Use the **Lit Lantern** on the **dark stairwell** → climb to the gear room.
4. Gear room: use the **Brass Cog** on the **empty cog slot**, then the **Oil Can**
   on the **jammed gear** → the gears turn; take the **Crank Handle** from behind
   the big gear. Combine **Rope + Brass Hook** → **Hooked Rope**; use it on the
   **well** → take the **Pendulum Weight**; use it on the **pendulum**.
5. Roof: use the **Crank Handle** on the **crank socket** → the clock winds to
   twelve, the bell rings, the Winter Lights blaze. You win.
6. Belfry (side quest, from the roof hatch once the gears turn): use the
   **Birdseed** on the **pigeons** → talk to **Old Wren** → take the **Brass Pin**
   → use it on the **clapper**. Open the left and right **louvers**, oil the
   middle one, and pull the **bell rope** to hear the bell sing. Read Wren's
   **logbook** and ring the **chime board** while you're up there.
7. Cellar (side quest, from the workshop trapdoor once the lantern is lit): take
   **Coal** from the pile under the chute → feed it to the **furnace** → talk to
   **Ember** → take the **Counterweight Chain** → use it on the **driving weight**
   in the pit. Read Ember's **shift ledger** and check the **pressure gauge** while
   you're down there — the needle reads forty when the furnace is happy.

## Screenshot presets

Appending `?shot=` to the URL jumps the game to a deterministic state for
screenshots: `title`, `scene`, `puzzle`, `inventory`, `ending`, `belfry`, `cellar`. The four
screenshots in `screenshots/` were taken this way with headless Chromium at
1280×800 and are real renders of the game's own code, never edited.

## Files

- `game/index.html` — the page shell (top bar, scene nav, stage, dialogue, inventory).
- `game/style.css` — storybook styling: brass, parchment, deep teal night.
- `game/game.js` — the whole game: painted SVG scenes, hotspots, puzzles, dialogue,
  inventory combinations, sound synth, screenshot presets (`?shot=title|scene|puzzle|inventory|ending|belfry|cellar`).
- `game/cellar.js` — the seventh scene, The Cellar: Ember the stoker, the furnace,
  the coal pile, the driving weight and its chain, the shift ledger, and the trapdoor
  from the workshop; it registers itself into the game's tables after game.js loads.
- `screenshots/` — 4 real renders of the game's own code (1280×800 JPEG):
  `1-title.jpg` title screen, `2-puzzle.jpg` the gear-room puzzle with dialogue,
  `3-inventory.jpg` inventory use (Oil Can selected, drawer opened),
  `4-ending.jpg` the win screen on the clock roof.
- `dossier.md` — source outline: file list and how each system works.
- `main.ts` + `vendor/makefun-game.ts` — the kit's handover program and library
  (copies `game/` and `screenshots/` to `/output` and writes `dossier.json`).

## License

MIT — see `LICENSE`. Copyright (c) 2026 shangenb666. Original story, art, names and
sound; nothing copied from any commercial game.
