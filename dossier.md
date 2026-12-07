# Dossier — The Brasswick Clock

Source outline for the make.fun judge: what the entry is made of and how each
system works. The playable game is the static files under `game/`; the handover
program is `main.ts` at the root with the kit library in `vendor/makefun-game.ts`.
Entry for [best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## File list

| File | What it is | Size |
| --- | --- | --- |
| `game/index.html` | Page shell: top bar, scene navigation, stage, dialogue box, inventory strip, title and win overlays | ~5 KB |
| `game/style.css` | All styling: brass/parchment/teal storybook theme, hotspot glow, inventory slots, overlays | ~11 KB |
| `game/game.js` | The entire game: scenes, hotspots, puzzles, dialogue, inventory, sound, screenshot presets | ~130 KB |
| `game/cellar.js` | The seventh scene, The Cellar: Ember, the furnace, the driving weight, the ledger; registers into the game's tables after game.js | ~39 KB |
| `screenshots/1-title.jpg` | Title screen over the workshop scene | 1280×800, ~104 KB |
| `screenshots/2-puzzle.jpg` | Gear-room puzzle mid-solve, dialogue visible | 1280×800, ~107 KB |
| `screenshots/3-inventory.jpg` | Inventory use: Oil Can selected, drawer opened | 1280×800, ~125 KB |
| `screenshots/4-ending.jpg` | Win screen on the clock roof | 1280×800, ~88 KB |
| `main.ts` | Kit handover program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` | kit starter, adapted |
| `vendor/makefun-game.ts` | Kit library (`buildDossier`), copied unchanged | kit |
| `README.md` | Spec list: scenes, hotspots, puzzles, items, characters | — |
| `LICENSE` | MIT | — |

## How the game is built

**No library, no engine, no network.** `game/index.html` loads only `./style.css`,
`./game.js` and `./cellar.js`, all under `game/`. Every image is an inline SVG string built by
JavaScript; every sound is a WebAudio oscillator blip generated in code. Nothing
is fetched, so the game plays from `file://` or any static server.

## Systems

### Painted scenes (`SCENE_SVG` in game.js)

Six scene painters return inline SVG (`viewBox 0 0 1280 572`) built from gradients,
layered shapes and a deterministic star field: the workshop (wall of three working
clock faces, workbench, window with moon, trapdoor to the cellar), the town square (rooftops, tower
silhouette, market stall, frozen fountain, lamppost), the tower stairwell (stone
blocks, arched window, portrait), the gear room (three meshing brass gears that
visually rotate once fixed, wall panel with cog slot, pendulum, well), and the
clock roof (giant clock face whose hands move to 12:00 on the win, bell, flag,
town windows that light up when the clock is wound). Scenes re-render from the
flag state, so a solved puzzle visibly changes the painting (oiled drawer, placed
cog, turning gears, lit windows).

### The Belfry (sixth scene)

A ladder from the clock roof climbs through a hatch into the bell chamber above
the clock face, where the Great Bell hangs from a great oak beam. The painter
(`SCENE_SVG.belfry`) draws three louvered shutters that visibly open as the player
solves them (the middle one rusted, with red rust streaks until oiled), the bell
with its crooked clapper and bent pin (straight and shining once fixed), three
pigeons nested in the bell's mouth that move to the ledge once fed, a chime board
of three little bells, Wren's toolbox crate and logbook stool, the bell rope, a
cobweb, snow drifting in through the open middle louver, and Wren himself beside
his mug of terrible tea. Moonlight shafts spill through the open louvers. The
scene re-renders from eight flags (`pigeonsFed`, `pinGiven`, `clapperFixed`,
`louverA`, `louverB`, `louverC`, `louversOpen`, `seedTaken`), so every step of
its two puzzles changes the painting.

### Characters

Nora, Tobin, Marta, the cat and the crow are SVG figures drawn in code
(`noraSVG`, `tobinSVG`, `martaSVG`, `catSVG`, `crowSVG`), with a small portrait
set for the dialogue box (`portraitFor`). Nora stands in every scene; clicking
her gives self-talk.

### Old Wren, bell-keeper of the Belfry

Wren is the fifth talking character, drawn by a new painter (`wrenSVG`: hunched
old man, flat cap, white beard, deep green coat) with his own dialogue portrait
in `portraitFor` and a new pigeon painter (`pigeonSVG`) for the forty pigeons he
keeps — three nested in the bell's mouth, two dozing on the top beam, the rest
implied by the ledge, the feathers and the logbook. Wren cycles 54 dialogue
lines and *remembers what the player did*: he only hands over the spare brass
clapper pin once the pigeons have been fed (the `onHotspot` gift branch checks
`pigeonsFed && !pinGiven`), and his lines change subject as the bell is freed.
His logbook is a readable hotspot with fourteen dated entries (1986, 1994, 1999,
2001, 2003, 2005, 2008, 2011, 2012, 2015, 2018, 2020, last year, tonight), and the chime board beside it rings nine notes
in rotation. New sounds for the scene: a pigeon coo (`SFX.coo`), a deep bell
note (`SFX.dong`) and wing flutter (`SFX.flutter`).

### The Cellar (seventh scene)

A trapdoor in the workshop floorboards climbs down to the cellar below, where
the Great Clock's driving weight hangs in a deep pit. The painter
(`SCENE_SVG.cellar`, in `game/cellar.js`) draws an arched stone ceiling with
ceiling pipes, a coal chute and the coal pile beneath it, the iron furnace with
its chimney and pressure gauge (the needle swings to forty once the furnace is
lit), the pit with its rusted slack chain and wedged weight (the chain runs
true and the weight sits square once fixed), the trapdoor stairs with warm light
from above, barrels, Ember's worktable and shift ledger, a cobweb, the cellar
rat, and Ember himself with his spare chain coiled at his belt until he trades
it away. The furnace glows orange once fed, the coal pile shrinks once the coal
is taken, and the whole cellar warms under the furnace light. The scene
re-renders from four flags (`coalTaken`, `furnaceLit`, `chainGiven`,
`counterweightFixed`), so every step of its puzzle changes the painting. The
cellar is locked until Nora carries a lit lantern (`isSceneLocked`), and
climbing down sets a tenth objective stage with its own hint.

### Ember, stoker of the Cellar

Ember is the sixth talking character, drawn by a new painter (`emberSVG`: red
hair under a flat cap, soot on his cheek, a shovel over his shoulder, a chain
coiled at his belt) with his own dialogue portrait in `portraitFor` and a new
sound for the furnace (`SFX.stoke`, a crackling sawtooth burst). Ember cycles
44 dialogue lines and *remembers what the player did*: he only hands over his
spare counterweight chain once the furnace has been fed (the `onHotspot` gift
branch checks `furnaceLit && !chainGiven`, beside Wren's pin branch), and his
lines change subject as the furnace roars and the weight runs true. His shift
ledger is a readable hotspot with ten dated entries (1987, 1994, 1998, 2003,
2009, 2011, 2015, 2019, last year, tonight), and the pressure gauge above the
furnace reads forty when she is happy. Tobin, Marta, the Crow and Wren each
gained new lines about Ember, the furnace and the driving weight, so the whole
town knows about the cellar.

### Hotspots (81)

Each scene defines hotspots as data: `{id, x, y, label, look, talk, use, click}`.
They render as HTML buttons over the SVG with a pulsing brass ring and a label on
hover, so they visibly look usable. A hotspot's `use(item)` runs the puzzle logic
for the selected inventory item; `talk` cycles an NPC's dialogue lines; `click`
runs plain interactions (exits, examining). When an item is selected, every
hotspot gets the `armed` style (brighter ring, label shown).

Per scene: workshop 11 (Tobin, drawer, clocks, wool, hook, seed tin, workbench,
window, door, trapdoor to the cellar, Nora), square 9 (Marta, stall, fountain, crow, pigeon loft, snowy
rooftops, notice board, tower door, Nora), tower 8 (cat, stairs, chest, portrait,
hanging bell rope, old stonework, gear-room door, window), gear room 8 (jammed
gear, cog slot, pendulum, well, crank, oil barrel, great gears, rag), roof 7
(clock face, socket, bell, flag, hatch to the belfry, town lights, Brasswick
below), belfry 24 (Wren, pigeons, clapper, three louvers, logbook, chime board,
Wren's mug of tea, moon, snowdrift, spare rope coil, star chart, spare clapper,
pigeon ledge, bell wheel, coat peg, moonbeam pool, toolbox, bell rope, bell,
great beam, hatch to the roof, Nora), cellar 14 (Ember, coal pile, furnace,
driving weight, trapdoor stairs, barrels, pressure gauge, ceiling pipes, coal
chute, shift ledger, worktable, cobweb, Crumb the rat, Nora).

### Puzzles (11, chained)

State is a `flags` object; each puzzle sets flags, changes inventory, advances
the objective and plays a success sound. The chain: drawer → cog → tower door →
lantern → stairs → cat → cog slot → gear oil → hooked rope → well weight →
pendulum → crank → roof socket → win. Wrong item use gives a specific hint line,
never a dead end.

The two Belfry puzzles sit beside the main chain as a side quest, reached from
the roof hatch once the gears turn (`isSceneLocked` opens the belfry with the
roof). Puzzle 9, the pigeon nest, is multi-step: take the birdseed tin from the
workshop shelf, scatter seed on the belfry ledge (the pigeons leave the bell's
mouth), talk to Wren (he trades a straight brass pin for fed pigeons), then use
the pin on the crooked clapper — the bell can sing again. Puzzle 10, the
louvers: open the left and right shutters by hand, oil the rusted middle hinge,
and a helper (`checkLouvers`) fires when all three stand open, so the bell's
voice can reach the town. Both count in the puzzles counter (`solvedCount`,
0–11), and entering the belfry sets a ninth objective stage with its own hint.

Puzzle 11, the counterweight, is the cellar's side quest, reached from the
workshop trapdoor once the lantern is lit. It is multi-step: take Coal from the
pile under the chute, feed it to the furnace so it roars, talk to Ember (he
trades his spare chain for a warm furnace), then use the chain on the driving
weight in the deep pit — the clock's drive runs true again and keeps ticking
till spring. It counts in the puzzles counter too, and climbing down sets a
tenth objective stage with its own hint.

#### Cellar state flags

| Flag | Set when | Painting change |
| --- | --- | --- |
| `coalTaken` | Coal taken from the pile under the chute | Pile shrinks to half |
| `furnaceLit` | Coal fed to the furnace | Firebox glows orange, flames, warm light pool |
| `chainGiven` | Ember trades his spare chain for a warm furnace | Chain coil leaves Ember's belt, Chain enters the inventory |
| `counterweightFixed` | Chain used on the driving weight | Chain runs true, weight sits square, pit rim glows |

#### Cellar walkthrough (the side quest, in order)

1. Workshop: fill the storm lantern with oil and light it (or the trapdoor stays shut in the dark).
2. Workshop: open the **trapdoor** in the floorboards and climb down to the **Cellar**.
3. Cellar: take **Coal** from the pile under the chute.
4. Cellar: use the **Coal** on the **furnace** — it roars.
5. Talk to **Ember** — he trades his spare **chain** for a warm furnace.
6. Use the **chain** on the **driving weight** in the pit — the clock's drive runs true.
7. Read Ember's **shift ledger**, check the **pressure gauge**, and meet **Crumb the rat** while you're down there.
8. Climb back up the trapdoor stairs to the workshop and wind the clock.

#### Belfry state flags

| Flag | Set when | Painting change |
| --- | --- | --- |
| `seedTaken` | Birdseed tin taken from the workshop shelf | Tin disappears from the shelf |
| `pigeonsFed` | Birdseed scattered on the belfry ledge | Pigeons leave the bell's mouth for the ledge |
| `pinGiven` | Wren trades his spare pin for fed pigeons | Brass Pin enters the inventory |
| `clapperFixed` | Brass Pin used on the crooked clapper | Clapper hangs straight, pin shines, bell can ring |
| `louverA` / `louverB` | Left / right shutter clicked open | Slats angle open, moonlight shaft appears |
| `louverC` | Middle hinge oiled open | Rust streaks vanish, snow drifts in |
| `louversOpen` | All three louvers open (`checkLouvers`) | Bell's voice can reach the town |

#### Belfry sound design

The belfry adds three sounds to the WebAudio synth: a pigeon coo (`SFX.coo`,
two soft sine notes a fifth apart), a deep bell note (`SFX.dong`, a low sine
with a triangle undertone that rings for over a second), and wing flutter
(`SFX.flutter`, four quick triangle blips). The coo plays when the pigeons are
fed or clicked; the dong plays with the chime when the clapper is fixed and
when the bell rope is pulled; the chime board reuses the pickup blip so its
notes stay light against the bell's weight. As everywhere in the game, sound
only starts after the first user gesture.

#### Belfry walkthrough (the side quest, in order)

1. Workshop: take the **Birdseed** tin from the shelf above the bench.
2. Roof: climb the ladder through the hatch to the **Belfry**.
3. Belfry: use the **Birdseed** on the **pigeons** — they move to the ledge.
4. Talk to **Wren** — he trades a straight **Brass Pin** for fed pigeons.
5. Use the **Brass Pin** on the **clapper** — the bell can sing again.
6. Open the left and right **louvers**; oil the rusted middle one.
7. Pull the **bell rope** to hear the Great Bell. Read the **logbook**, ring the
   **chime board**, meet the pigeons by name on the **ledge**, and look at the
   **star chart**, the **spare clapper**, and the **bell wheel** while you're up there.
8. Climb back down the hatch to the roof and wind the clock.

#### Why the belfry matters

The main chain saves the clock; the belfry saves the *sound* of the clock. A
wound clock with a jammed bell and shut louvers would ring midnight to an empty
room — nobody in Brasswick would hear it. The belfry makes the win audible: the
bell free, the louvers open, the rope pulled once, and the whole town hears
twelve. That is why Wren's trade (seed for a pin) and the rusted louver (oil
for a hinge) mirror the main chain's own trades — the game teaches its rules
twice, once downstairs and once up in the bell chamber.

#### Meet the pigeons

Wren's forty pigeons have seven named characters, met by clicking the fed
pigeons on the ledge in rotation: **Duchess** (fat, runs the flock from the best
ledge), **Major** (grey, limping, runs the Duchess's errands), **Biscuit** (steals
crumbs, once stole the crow's), **Professor** (watches everything, never steals),
**Mrs. Crumb** (judges everyone), **Little Dot** (small as a thimble, rules from
the highest beam), **Sergeant Beak** (inspects the bell wheel and finds it
wanting). The other three dozen are implied by the ledge, the feathers, the
flying pigeons outside the louvers, and Wren's logbook.

### Inventory (15 items + ticket)

`ITEMS` defines name, description and a hand-drawn SVG icon per item. The strip
starts with 2 objects (Brass Key, Oil Can) and grows to 8 slots. Selecting an
item shows its description in the dialogue box; clicking a second item tries a
`COMBINES` rule (lantern+oil → lit lantern, rope+hook → hooked rope); a failed
combine says so in character.

New in the belfry: **Birdseed** (a tin of millet and sunflower seed from Tobin's
shelf; scattered on the ledge to move the pigeons) and the **Brass Pin** (Wren's
spare clapper pin, straight and true; it frees the Great Bell's clapper). Both
have hand-drawn icons (`birdseed`, `brasspin`) and are consumed by their puzzle
step, like the cog and the weight.

New in the cellar: **Coal** (a good black lump from the pile under the chute;
fed to the furnace to make it roar) and the **Counterweight Chain** (Ember's
spare chain, oiled link by link; it frees the driving weight in the pit). Both
have hand-drawn icons (`coal`, `chain`) and are consumed by their puzzle step,
like the birdseed and the pin.

### Dialogue (230+ lines)

`say(speaker, text)` fills the parchment dialogue box with a speaker portrait.
NPCs cycle 20 lines each (Wren 40, Ember 44); every hotspot has an examine line; every puzzle step has
a success and a failure line; the win has its own chime sequence. Dialogue is the
game's hint channel as well as its story.

### Objective, hints, counters

The top bar shows the current objective (10 stages, the ninth set when Nora
first climbs to the belfry, the tenth when she first climbs down to the cellar), a puzzles-solved counter (`solvedCount`, 0–11), a
move counter, and the scene name. `H` (or the Hint button)
shows a contextual hint for the current objective stage for 7 seconds. Scene
navigation on the left lists all seven places; locked ones show a padlock and
explain what is missing when clicked.

### Sound

A tiny WebAudio synth (`beep` + `SFX`): click, pickup, success arpeggio, fail,
talk blips, meow, caw, win fanfare, clock chime, furnace stoke. AudioContext is only created
after the first user gesture, so the page loads with no console warnings.

### Keyboard

`1`–`9` select inventory slots, `H` hint, `M` mute, `R` restart, `Esc` deselect,
`Enter` start from the title screen. Focus outlines are visible for keyboard play.

### Screenshot presets

`?shot=` in the URL sets a deterministic state before first render, so the four
screenshots are real renders of the game's own code: `title` (title overlay over
the workshop), `scene` (workshop with Tobin's dialogue), `puzzle` (gear room,
cog placed, dialogue about oiling the gear), `inventory` (workshop, Oil Can
selected, drawer just opened), `ending` (roof, clock wound, win overlay with
stats), `belfry` (the bell chamber, pigeons fed, Wren handing over the brass
pin), `cellar` (the cellar, furnace lit, Ember handing over the chain). Screenshots were taken with headless Chromium at 1280×800 and converted
to JPEG (each under the 256 KiB cap).

### Verification performed before handover

- `node --check game/game.js` and `node --check game/cellar.js` pass; `game/index.html` + `game/game.js` +
  `game/cellar.js` + `game/style.css` load from `file://` with **zero console messages** (sound only
  starts after a user gesture, so the AudioContext never warns on load).
- All seven `?shot=` states render: title (workshop behind the overlay),
  workshop 11 hotspots, gear room 8, roof 7, belfry 24, cellar 14, inventory 10 armed hotspots with the Oil Can
  selected — matching the per-scene counts in this dossier.
- All four screenshots are 1280×800 JPEGs, 87–125 KB each (under the 256 KiB cap),
  and were visually inspected: painted scene + character + glowing hotspots +
  dialogue line + inventory strip with 2+ objects in every frame.
- No network requests: the only loads are `./style.css`, `./game.js` and `./cellar.js` under
  `game/`; no external fonts, images, audio or libraries.

### Win condition

Using the Crank Handle on the roof socket sets `clockWound`, plays the win
fanfare, and after a short beat shows the win overlay with puzzles solved (11/11),
moves, time, and items found — plus the roof scene behind it with lit town
windows and the clock hands at twelve.

## Originality

Story, names (Nora Quill, Old Tobin, Baker Marta, Brasswick), art, dialogue and
sound are all original, written and drawn for this entry. Nothing is copied from
any commercial game.
