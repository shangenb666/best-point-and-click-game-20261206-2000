/* ============================================================================
   THE CELLAR — the seventh scene of The Brasswick Clock.
   Below Tobin's workshop, down a trapdoor in the floorboards, lies the
   cellar: a coal pile, a cold iron furnace, and the deep pit where the
   Great Clock's driving weight hangs on a rusted chain. Ember the stoker
   keeps the furnace — freezing, gruff, warm-hearted, and the only person
   in Brasswick who knows how a counterweight chain should run.
   Puzzle 11, the counterweight (multi-step): take Coal from the pile,
   feed the furnace, talk to Ember — he trades his spare chain for a warm
   furnace — then use the chain on the counterweight so the clock's drive
   runs true again. The cellar is a side quest, like the belfry: it does
   not wind the clock, it keeps the clock wound. A wound clock with a
   slack driving weight would stop again by morning.
   This file loads after game.js (see index.html) and adds its scene to
   the game's own tables — SCENE_SVG, SCENES, SCENE_ORDER, OBJECTIVES,
   HINTS, ITEMS and ICONS — and pushes a trapdoor hotspot into the
   workshop plus new talk lines for Tobin, Marta, the Crow and Wren.
   It edits nothing in game.js itself.
   ============================================================================ */
'use strict';

/* Ember the stoker: red hair under a flat cap, soot on his cheek, a
   shovel over his shoulder and a chain coiled at his belt. */
function emberSVG(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="2" rx="34" ry="8" fill="rgba(0,0,0,.4)"/>'
    + '<path d="M-18 -100 L-26 -34 L-30 0 L30 0 L26 -34 L18 -100 Z" fill="#4a3a28"/>'
    + '<path d="M-18 -100 L18 -100 L16 -64 L-16 -64 Z" fill="#6b5322"/>'
    + '<path d="M-14 -96 L14 -96" stroke="#c9962e" stroke-width="2"/>'
    + '<rect x="-24" y="-6" width="10" height="8" rx="3" fill="#3a2a10"/>'
    + '<rect x="14" y="-6" width="10" height="8" rx="3" fill="#3a2a10"/>'
    + '<circle cx="0" cy="-118" r="16" fill="#e8b98a"/>'
    + '<path d="M-16 -120 a16 16 0 0 1 32 0 l-2 -2 a13 13 0 0 0 -28 0 Z" fill="#b3402e"/>'
    + '<path d="M-8 -126 q8 8 16 0" stroke="#b3402e" stroke-width="2" fill="none"/>'
    + '<ellipse cx="-8" cy="-112" rx="3" ry="2" fill="#3a2a10" opacity=".55"/>'
    + '<ellipse cx="8" cy="-108" rx="2.5" ry="1.8" fill="#3a2a10" opacity=".5"/>'
    + '<circle cx="-6" cy="-120" r="2" fill="#241a10"/><circle cx="6" cy="-120" r="2" fill="#241a10"/>'
    + '<path d="M-4 -110 q4 3 8 0" stroke="#7a3b1e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M-20 -134 q20 -12 40 0 l-3 6 q-17 -9 -34 0 Z" fill="#2e2a1a"/>'
    + '<path d="M16 -96 q14 4 12 18" stroke="#e8b98a" stroke-width="5" fill="none" stroke-linecap="round"/>'
    + '<g transform="translate(30 -74) rotate(24)"><rect x="-3" y="-26" width="6" height="34" fill="#5a3a12"/><path d="M-9 -26 h18 l-3 -10 h-12 Z" fill="#8a9aa0"/></g>'
    + '<path d="M-28 -40 q-10 22 2 34" stroke="#c9a86a" stroke-width="4" fill="none"/>'
    + '<circle cx="-26" cy="-4" r="4" fill="#c9a86a"/>'
    + '</g>';
}

/* ------------------------------------------------------------------ */
/* The Cellar painter. Stone walls under an arched ceiling, a coal    */
/* pile under the chute, the iron furnace with its chimney, the deep   */
/* pit where the driving weight hangs on its chain, the trapdoor       */
/* stairs climbing back to the workshop, barrels, pipes, a pressure   */
/* gauge, Ember's worktable and ledger, and the cellar rat. The        */
/* furnace glows once it is lit; the coal pile shrinks once the coal  */
/* is taken; the chain runs true and the weight sits square once the   */
/* counterweight is fixed.                                            */
/* ------------------------------------------------------------------ */
SCENE_SVG.cellar = function (f) {
  let s = svgOpen();
  s += '<rect width="1280" height="572" fill="#1d140c"/>';
  // arched stone ceiling and block walls
  s += '<path d="M0 130 Q640 -70 1280 130 L1280 0 L0 0 Z" fill="#2a1f14"/>';
  s += '<path d="M0 130 Q640 -70 1280 130" fill="none" stroke="#3a2a10" stroke-width="6"/>';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    s += '<rect x="' + (c * 190 + (r % 2) * 95 - 40) + '" y="' + (140 + r * 96) + '" width="186" height="92" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>';
  }
  // damp streaks running down the stone
  s += '<path d="M220 140 q6 60 -4 110 M980 150 q-8 70 4 120 M620 140 q4 50 -6 90" stroke="#0a0603" stroke-width="5" fill="none" opacity=".5"/>';
  // pipes along the ceiling, knocking softly in the cold
  s += '<rect x="0" y="58" width="1280" height="14" fill="#5a6a72" stroke="#2a3438" stroke-width="2"/>';
  s += '<rect x="0" y="78" width="1280" height="10" fill="#4a5a60" stroke="#2a3438" stroke-width="2"/>';
  for (let i = 0; i < 8; i++) s += '<rect x="' + (120 + i * 150) + '" y="56" width="10" height="28" fill="#3a4a52" stroke="#2a3438" stroke-width="1.5"/>';
  // the coal chute from the yard above, and the coal pile beneath it
  s += '<path d="M270 60 L340 60 L330 130 L280 130 Z" fill="#3a2a10" stroke="#241a10" stroke-width="3"/>';
  s += '<path d="M280 130 L330 130 L322 168 L288 168 Z" fill="#241a10"/>';
  if (!f.coalTaken) {
    s += '<g transform="translate(150 460)"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#14100a"/><circle cx="-50" cy="-16" r="14" fill="#1a1a1a"/><circle cx="-20" cy="-26" r="16" fill="#241f1a"/><circle cx="10" cy="-20" r="15" fill="#1a1a1a"/><circle cx="42" cy="-12" r="12" fill="#241f1a"/><circle cx="-38" cy="2" r="12" fill="#2a2520"/><circle cx="0" cy="6" r="13" fill="#1a1a1a"/><circle cx="34" cy="4" r="11" fill="#2a2520"/><circle cx="-8" cy="-34" r="10" fill="#1a1a1a"/></g>';
    s += '<path d="M120 470 q30 -8 60 0" stroke="#3a3a3a" stroke-width="2" fill="none" opacity=".6"/>';
  } else {
    s += '<g transform="translate(150 472)"><ellipse cx="0" cy="0" rx="52" ry="16" fill="#14100a"/><circle cx="-20" cy="-8" r="10" fill="#1a1a1a"/><circle cx="8" cy="-10" r="11" fill="#241f1a"/><circle cx="26" cy="0" r="8" fill="#2a2520"/></g>';
    s += '<ellipse cx="180" cy="486" rx="34" ry="5" fill="#2a2520" opacity=".8"/>';
  }
  // the iron furnace: a squat black box with an arched firebox door
  s += '<rect x="400" y="300" width="190" height="180" rx="10" fill="#2a2a28" stroke="#141210" stroke-width="4"/>';
  s += '<rect x="412" y="288" width="166" height="16" rx="6" fill="#3a3a36" stroke="#141210" stroke-width="2"/>';
  s += '<path d="M450 470 a45 45 0 0 1 90 0 v10 h-90 Z" fill="' + (f.furnaceLit ? '#ff7a1e' : '#0a0603') + '" stroke="#8a6414" stroke-width="4"/>';
  if (f.furnaceLit) {
    s += '<path d="M470 470 q6 -26 14 -30 q4 18 12 22 q8 -12 16 -4 q2 16 -6 24 q-10 10 -22 4 q-12 -4 -14 -16" fill="#ffc94e"/>';
    s += '<path d="M478 470 q4 -16 10 -18 q3 12 8 14 q6 -8 10 -2 q1 12 -6 16 q-10 6 -16 0 q-6 -4 -6 -10" fill="#fff7e0"/>';
    s += '<ellipse cx="495" cy="420" rx="180" ry="90" fill="url(#lamp)" opacity=".5"/>';
    s += '<circle cx="540" cy="330" r="3" fill="#ffc94e"><animate attributeName="opacity" values="1;.3;1" dur="1.1s" repeatCount="indefinite"/></circle>';
    s += '<circle cx="460" cy="350" r="2.5" fill="#ffc94e"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle>';
  } else {
    s += '<text x="495" y="452" text-anchor="middle" font-size="13" fill="#8a9aa0" font-family="Georgia">COLD</text>';
    s += '<ellipse cx="495" cy="486" rx="60" ry="6" fill="#0a0603" opacity=".7"/>';
  }
  // chimney pipe from the furnace up through the ceiling
  s += '<rect x="478" y="120" width="34" height="182" fill="#3a3a36" stroke="#141210" stroke-width="3"/>';
  for (let i = 0; i < 4; i++) s += '<rect x="474" y="' + (140 + i * 42) + '" width="42" height="6" fill="#141210"/>';
  if (f.furnaceLit) s += '<path d="M495 116 q-8 -22 4 -34 q10 12 2 26 q6 -8 10 -2 q-2 14 -16 10" fill="#8a9aa0" opacity=".55"/>';
  // the pressure gauge above the furnace, its needle swinging with the heat
  s += '<circle cx="640" cy="196" r="34" fill="#f6e8c8" stroke="#8a6414" stroke-width="4"/>';
  s += '<circle cx="640" cy="196" r="26" fill="none" stroke="#c9962e" stroke-width="2"/>';
  const ga = f.furnaceLit ? -30 : -120;
  s += '<line x1="640" y1="196" x2="' + (640 + Math.cos(ga * Math.PI / 180) * 22) + '" y2="' + (196 + Math.sin(ga * Math.PI / 180) * 22) + '" stroke="#b3402e" stroke-width="3" stroke-linecap="round"/>';
  s += '<circle cx="640" cy="196" r="4" fill="#241a10"/>';
  s += '<text x="640" y="248" text-anchor="middle" font-size="11" fill="#c9a86a" font-family="Georgia">PRESSURE</text>';
  // the deep pit: the Great Clock's driving weight hangs here on its chain
  s += '<ellipse cx="870" cy="470" rx="110" ry="26" fill="#050302" stroke="#5a6a72" stroke-width="4"/>';
  s += '<ellipse cx="870" cy="466" rx="88" ry="18" fill="#0a1a20"/>';
  s += '<rect x="820" y="150" width="100" height="18" fill="#3a2a10"/>';
  if (f.counterweightFixed) {
    s += '<line x1="870" y1="168" x2="870" y2="420" stroke="#c9a86a" stroke-width="5"/>';
    for (let i = 0; i < 12; i++) s += '<circle cx="870" cy="' + (180 + i * 20) + '" r="5" fill="none" stroke="#c9a86a" stroke-width="2.5"/>';
    s += '<g transform="translate(870 440)"><circle r="6" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M0 8 L-18 56 a5 5 0 0 0 5 6 h26 a5 5 0 0 0 5 -6 Z" fill="#c9962e" stroke="#8a6414" stroke-width="2"/><circle cx="0" cy="30" r="4" fill="#241a10"/></g>';
    s += '<ellipse cx="870" cy="470" rx="110" ry="26" fill="none" stroke="#f2c14e" stroke-width="2" opacity=".5"/>';
  } else {
    s += '<path d="M870 168 q-24 90 -8 180 q6 40 -14 66" stroke="#8a9aa0" stroke-width="5" fill="none"/>';
    for (let i = 0; i < 6; i++) s += '<circle cx="' + (862 - i * 3) + '" cy="' + (190 + i * 34) + '" r="5" fill="none" stroke="#8a9aa0" stroke-width="2.5"/>';
    s += '<path d="M846 410 q-16 10 -6 26 M850 420 q10 18 -4 30" stroke="#b3402e" stroke-width="4" fill="none" opacity=".7"/>';
    s += '<g transform="translate(846 448) rotate(28)"><circle r="5" fill="none" stroke="#c9962e" stroke-width="2.5"/><path d="M0 6 L-14 44 a4 4 0 0 0 4 5 h20 a4 4 0 0 0 4 -5 Z" fill="#8a6a3a" stroke="#5a3a12" stroke-width="2"/></g>';
    s += '<text x="950" y="400" font-size="13" fill="#e8a080" font-family="Georgia">chain slack!</text>';
  }
  // the trapdoor stairs climbing back to the workshop, warm light above
  s += '<path d="M1120 470 L1120 240 L1240 240 L1240 470 Z" fill="#2a1f14"/>';
  for (let i = 0; i < 6; i++) s += '<rect x="1130" y="' + (270 + i * 32) + '" width="100" height="16" fill="#6b5322" stroke="#241a10" stroke-width="2"/>';
  s += '<rect x="1110" y="200" width="130" height="44" rx="6" fill="#3a2a10" stroke="#c9962e" stroke-width="3"/>';
  s += '<ellipse cx="1175" cy="222" rx="50" ry="14" fill="url(#lamp)" opacity=".55"/>';
  s += '<text x="1175" y="228" text-anchor="middle" font-size="12" fill="#f6e8c8" font-family="Georgia">UP</text>';
  // barrels of oil and spare parts along the right wall
  s += '<g transform="translate(1050 440)"><ellipse cx="0" cy="30" rx="30" ry="8" fill="#241a10"/><rect x="-28" y="-30" width="56" height="60" rx="8" fill="#5a3a12" stroke="#3a2a10" stroke-width="3"/><rect x="-28" y="-12" width="56" height="6" fill="#8a6414"/><rect x="-28" y="10" width="56" height="6" fill="#8a6414"/></g>';
  s += '<g transform="translate(1120 452)"><ellipse cx="0" cy="20" rx="24" ry="6" fill="#241a10"/><rect x="-22" y="-24" width="44" height="44" rx="6" fill="#6b4423" stroke="#3a2a10" stroke-width="3"/><rect x="-22" y="-8" width="44" height="5" fill="#8a6414"/></g>';
  // Ember's worktable with his shift ledger and a spare chain link
  s += '<rect x="960" y="380" width="180" height="14" rx="4" fill="#6b4423" stroke="#3a2a10" stroke-width="3"/>';
  s += '<rect x="975" y="394" width="12" height="80" fill="#5a3a12"/><rect x="1115" y="394" width="12" height="80" fill="#5a3a12"/>';
  s += '<rect x="1000" y="356" width="80" height="26" rx="3" fill="#f6e8c8" stroke="#b3402e" stroke-width="1.5" transform="rotate(-4 1040 369)"/>';
  s += '<path d="M1010 362 h60 M1010 369 h60 M1010 376 h40" stroke="#5a3a12" stroke-width="1.5" transform="rotate(-4 1040 369)"/>';
  s += '<g transform="translate(1105 368)"><circle r="8" fill="none" stroke="#c9a86a" stroke-width="3"/><circle r="8" cx="12" cy="4" fill="none" stroke="#c9a86a" stroke-width="3"/></g>';
  // a shovel leaning on the furnace, and the ash bucket beside it
  s += '<g transform="translate(600 430) rotate(-18)"><rect x="-3" y="-52" width="6" height="60" fill="#5a3a12"/><path d="M-10 -52 h20 l-3 -14 h-14 Z" fill="#8a9aa0"/></g>';
  s += '<path d="M610 470 h36 l-5 26 a6 6 0 0 1 -6 5 h-14 a6 6 0 0 1 -6 -5 Z" fill="#3a3a36" stroke="#141210" stroke-width="2"/>';
  // cobweb in the top corner, and the cellar rat by the furnace
  s += '<path d="M1280 62 q-40 22 -82 0 M1280 62 q-22 52 -84 78 M1258 76 q-22 12 -46 4 M1268 98 q-28 8 -46 -4" stroke="#e8d3a2" stroke-width="1.5" fill="none" opacity=".45"/>';
  s += '<g transform="translate(384 500)"><ellipse cx="0" cy="0" rx="16" ry="8" fill="#5a4a3a"/><circle cx="-14" cy="-6" r="6" fill="#5a4a3a"/><path d="M-18 -10 l-2 -6 6 3 Z" fill="#5a4a3a"/><circle cx="-16" cy="-7" r="1.4" fill="#f2c14e"/><path d="M14 0 q14 -4 12 6 q-8 4 -14 -2" stroke="#5a4a3a" stroke-width="3" fill="none"/></g>';
  // puddle on the floor, soot marks, scattered coal dust
  s += '<ellipse cx="700" cy="500" rx="70" ry="10" fill="#123a44" opacity=".7"/>';
  s += '<ellipse cx="300" cy="505" rx="40" ry="6" fill="#0a0603" opacity=".6"/>';
  s += '<circle cx="240" cy="500" r="2" fill="#1a1a1a"/><circle cx="330" cy="508" r="2" fill="#1a1a1a"/><circle cx="700" cy="512" r="2" fill="#1a1a1a"/><circle cx="760" cy="504" r="2" fill="#1a1a1a"/>';
  s += floor(506, '#241a10');
  s += emberSVG(760, 500);
  // Ember's spare chain, coiled at his belt until he trades it away
  if (!f.chainGiven) s += '<g transform="translate(730 408)"><circle r="9" fill="none" stroke="#c9a86a" stroke-width="3"/><circle cx="14" cy="5" r="9" fill="none" stroke="#c9a86a" stroke-width="3"/></g>';
  s += noraSVG(560, 520, 1, false, false);
  s += svgClose();
  return s;
};

/* ------------------------------------------------------------------ */
/* Cellar items: a lump of coal for the furnace, and Ember's spare     */
/* counterweight chain, oiled and ready. Both are consumed by their    */
/* puzzle step, like the cog and the weight.                           */
/* ------------------------------------------------------------------ */
ICONS.coal = '<svg viewBox="0 0 40 40"><circle cx="14" cy="22" r="10" fill="#1a1a1a" stroke="#3a3a3a" stroke-width="1.5"/><circle cx="25" cy="18" r="9" fill="#241f1a" stroke="#3a3a3a" stroke-width="1.5"/><circle cx="20" cy="28" r="8" fill="#2a2520" stroke="#3a3a3a" stroke-width="1.5"/><path d="M12 18 l4 -3 M22 12 l4 -2" stroke="#5a5a5a" stroke-width="1.5"/></svg>';
ICONS.chain = '<svg viewBox="0 0 40 40"><g fill="none" stroke="#c9a86a" stroke-width="3.5"><circle cx="13" cy="13" r="7"/><circle cx="27" cy="20" r="7"/><circle cx="13" cy="27" r="7"/></g><circle cx="13" cy="13" r="2" fill="#8a6414"/><circle cx="27" cy="20" r="2" fill="#8a6414"/><circle cx="13" cy="27" r="2" fill="#8a6414"/></svg>';
ITEMS.coal = { name: 'Coal', desc: 'A good black lump from the cellar pile. It burns hot and long — just what a cold furnace wants.' };
ITEMS.chain = { name: 'Counterweight Chain', desc: 'Ember\u2019s spare chain, oiled link by link. Strong enough to hold fourteen pounds of iron, and the whole clock with it.' };

/* ------------------------------------------------------------------ */
/* The Cellar scene. Ember talks (44 lines, and a gift branch that    */
/* only fires once the furnace is fed); the coal pile gives coal; the  */
/* furnace takes coal and roars; the counterweight takes Ember's       */
/* chain; the gauge, the pipes, the chute, the barrels, the worktable  */
/* and the ledger are all worth a look; the rat has opinions; and     */
/* the trapdoor stairs climb back up to the workshop.                  */
/* ------------------------------------------------------------------ */
SCENES.cellar = {
  name: 'The Cellar', short: 'Cellar',
  svg: () => SCENE_SVG.cellar(state.flags),
  hotspots: [
    { id: 'ember', x: 59, y: 80, label: 'Ember the Stoker',
      look: 'Ember the stoker, red hair under a flat cap, soot on his cheek, a shovel over his shoulder. He keeps the furnace — and the whole tower warm.',
      talk: [
        'Ember: \u201CDown here, are you? Mind the pit, girl. The driving weight hangs in it, and it\u2019s heavier than it looks — fourteen pounds of bad temper.\u201D',
        'Ember: \u201CForty years I\u2019ve kept this furnace. Forty winters of coal, and the tower still hasn\u2019t thanked me once. Not once.\u201D',
        'Ember: \u201CThe furnace is cold, and so am I. Feed her a lump of coal and she\u2019ll roar like a dragon. She\u2019s not picky — she\u2019s just hungry.\u201D',
        'Ember: \u201CThe coal pile\u2019s under the chute, where the yard men tip it in. Take a lump. Coal\u2019s for burning, not for looking at.\u201D',
        'Ember: \u201CThe chain on the driving weight is rusted through and slack as an old rope. It needs a spare — and I keep one, oiled, at my belt.\u201D',
        'Ember: \u201CFeed my furnace and I\u2019ll give you the spare chain. That\u2019s the trade, and it\u2019s been the trade since I was your age.\u201D',
        'Ember: \u201CA chain\u2019s only as good as its weakest link, and this one\u2019s weakest link is older than you are. Put a fresh one on and she\u2019ll run true.\u201D',
        'Ember: \u201CWren and me, we\u2019re the two that keep this tower alive — him up top with his bell, me down below with my fire. Between us, the clock stands a chance.\u201D',
        'Ember: \u201CTobin sprained his ankle, did he? He sprained it in \u201979 too, falling off the belfry ladder. Some things never change — except the furnace. She changes every winter.\u201D',
        'Ember: \u201CThe gauge reads forty when she\u2019s happy. Below twenty she\u2019s sulking. Above sixty she\u2019s showing off, and I have to talk her down.\u201D',
        'Ember: \u201CThe pipes knock when the cold gets in. I tell visitors it\u2019s the tower talking. It\u2019s not. It\u2019s just pipes. But it sounds better my way.\u201D',
        'Ember: \u201CThe rat? That\u2019s Crumb. He steals coal dust and judges my shovelling. He\u2019s been down here longer than I have, and he knows it.\u201D',
        'Ember: \u201CMy tea is proper tea, girl. None of Wren\u2019s bell water. I brew it on the furnace and I drink it black. It keeps the cold out, and the taste in.\u201D',
        'Ember: \u201CThe driving weight keeps the clock going after midnight. Wind the clock and she\u2019ll chime twelve — but without her weight, she\u2019ll stop again by morning.\u201D',
        'Ember: \u201CFourteen pounds, same as the pendulum weight, same as the bell wheel\u2019s counterweight. The tower runs on fourteens. I\u2019ve stopped asking why.\u201D',
        'Ember: \u201CThe coal chute brings the yard coal straight down. In a hard winter it jams, and I have to climb up there with a broom and argue with it.\u201D',
        'Ember: \u201CMy ledger\u2019s on the worktable. Every shift, every scoop, every chain inspection. The 2011 entry about the frost is my favourite. Read it, if you like.\u201D',
        'Ember: \u201CThe barrels hold oil and spare parts. The left one\u2019s oil, the right one\u2019s bits of clock that Tobin swears he\u2019ll come back for. He won\u2019t. He never does.\u201D',
        'Ember: \u201CWhen the furnace roars, the whole cellar warms up and the stones stop weeping. A warm tower is a happy tower. That\u2019s what my father told me, and he was right.\u201D',
        'Ember: \u201CThe pit goes down further than you think. I dropped a spanner in there once, in \u201987. I still hear it sometimes, when the chain swings.\u201D',
        'Ember: \u201CYou\u2019ll wind the clock above, and Wren\u2019ll ring the bell above him, and I\u2019ll keep the fire below all three of you. That\u2019s how a tower works, girl. Everybody holds something up.\u201D',
        'Ember: \u201CThe moon doesn\u2019t reach down here, so I read by furnace light. It\u2019s warmer than moonlight and it doesn\u2019t charge either. Wren would hate that.\u201D',
        'Ember: \u201CThe cobweb in the corner is older than the furnace. I leave it be. A cellar without a spider is a cellar without a soul — or so my grandmother said, and she kept a cellar.\u201D',
        'Ember: \u201CThe stairs go up to Tobin\u2019s workshop, where it\u2019s warm and dry and the clocks tick all out of step. I come down here because somebody has to mind the fire.\u201D',
        'Ember: \u201CIf the chain ever snaps while you\u2019re down here, don\u2019t panic. Step back, let the weight settle, and come and find me. Chains snap. People shouldn\u2019t.\u201D',
        'Ember: \u201CThe pigeons upstairs eat Wren\u2019s seed. The rat down here eats my coal dust. Everybody in this tower eats something that isn\u2019t theirs. It\u2019s the way of the place.\u201D',
        'Ember: \u201CMarta\u2019s buns? She sends one down with the coal men, every Friday. It\u2019s the best bun in Brasswick, and I eat it by the furnace, where it\u2019s warm.\u201D',
        'Ember: \u201CThe crow steals my coal dust too, when he can get down the chute. I\u2019ve seen him. He denies it. Crows deny everything. It\u2019s their nature.\u201D',
        'Ember: \u201CThe clock stopped at 11:58, and the whole town is waiting. Feed the furnace, fix the chain, and wind the clock — three jobs, one night, and a warm fire at the end of it.\u201D',
        'Ember: \u201CThe shovel\u2019s older than me. The handle\u2019s been replaced four times, the head twice. Is it the same shovel? I think about that when the furnace is quiet.\u201D',
        'Ember: \u201CThe ash bucket is where the fire goes to rest. I empty it every morning, and every morning it\u2019s full again. The furnace eats, and the bucket remembers.\u201D',
        'Ember: \u201CThe trapdoor stairs are steep, mind your step. Tobin built them, and Tobin builds stairs like he builds clocks — with confidence and a slight lean to the left.\u201D',
        'Ember: \u201CThe damp comes up through the floor in winter. I mop it, it comes back. We have an understanding, the damp and I. It stays in the corners, I stay by the fire.\u201D',
        'Ember: \u201CThe bell wheel upstairs has its own counterweight, fourteen pounds, same as mine. Two weights, one tower, and neither of them knows the other exists. Like neighbours.\u201D',
        'Ember: \u201CWhen the bell rings twelve, the whole tower shudders — the bell, the gears, the chain, the furnace, all of it, all at once. It\u2019s the best sound in the world, and I hear it from down here.\u201D',
        'Ember: \u201CThe soot on my cheek? That\u2019s not dirt, girl. That\u2019s experience. Forty winters of it, and it doesn\u2019t wash off. I\u2019ve stopped trying.\u201D',
        'Ember: \u201CThe puddle by the furnace is the tower crying, same as the snow on the bell. Brass likes a wash, Wren says. Iron likes a fire, I say. We\u2019re both right.\u201D',
        'Ember: \u201CIf you ever take this job, girl — and you\u2019re better at it than I was at your age — remember: feed the fire first, oil second, and never rush a chain.\u201D',
        'Ember: \u201CThe worktable holds my ledger, my spare links, and a wrench worn smooth by forty years of hands. The wrench is older than the furnace. The ledger is older than me.\u201D',
        'Ember: \u201CThe chain links at my belt are the spare. I oil them every Sunday, same as Wren polishes his spare clapper. A keeper without a spare is a keeper asking for trouble.\u201D',
        'Ember: \u201CThe furnace door sticks in the damp. Give it a kick, low and to the left. Don\u2019t tell Tobin I said that. He thinks doors should be asked, not kicked.\u201D',
        'Ember: \u201CThe cellar rat has a name, and it\u2019s Crumb, and he answers to it. Don\u2019t feed him. He\u2019s fat enough, and he knows it, and he judges my shovelling anyway.\u201D',
        'Ember: \u201CThe Winter Lights are tonight, and the town is waiting, and the clock is stopped, and the furnace is cold. So. Are we going to stand here talking, or are we going to fix things?\u201D',
        'Ember: \u201CThe gauge, the pipes, the pit, the chain — it\u2019s all one machine, girl. The tower is a clock, the clock is a furnace, the furnace is a heart. Keep the heart warm and the rest follows.\u201D',
      ] },
    { id: 'coalpile', x: 14, y: 78, label: 'Coal Pile',
      look: 'A heap of good black coal under the chute, dusted with frost where the cold gets in. It burns hot and long.',
      use() {
        if (!state.flags.coalTaken) { state.flags.coalTaken = true; give('coal'); SFX.pickup(); say('Nora', '\u201CA good black lump, heavy in my hand. The furnace will like this — cold iron loves hot coal.\u201D'); return true; }
        say('Nora', '\u201CThe pile\u2019s half gone now, and the rest is dust and smalls. One lump was all the furnace needed.\u201D'); return true;
      },
      click() { return this.use(state.selected); } },
    { id: 'furnace', x: 38, y: 62, label: 'The Furnace',
      look: 'The iron furnace, squat and black, its firebox door cold and shut. It heats the workshop above and keeps the tower\u2019s bones warm.',
      use(item) {
        if (item === 'coal' && !state.flags.furnaceLit) {
          state.flags.furnaceLit = true; removeItem('coal'); SFX.stoke(); SFX.success();
          say('Nora', '\u201CThe coal catches with a whoosh, and the furnace roars like a waking dragon! Warmth rolls out across the cellar, and Ember grins like the sun came up.\u201D');
          return true;
        }
        if (state.flags.furnaceLit) { SFX.stoke(); say('Nora', '\u201CThe furnace roars, gold and warm, and the whole cellar smells of hot iron and coal smoke. The tower\u2019s heart is beating again.\u201D'); return true; }
        say('Nora', '\u201CCold as a well. The firebox wants coal — a good black lump from the pile under the chute.\u201D'); SFX.fail(); return true;
      },
      click() { return this.use(state.selected); } },
    { id: 'counterweight', x: 68, y: 76, label: 'The Driving Weight',
      look: 'The Great Clock\u2019s driving weight, fourteen pounds of iron, hanging wedged in the deep pit on a rusted, slack chain. It should hang straight and true.',
      use(item) {
        if (item === 'chain' && !state.flags.counterweightFixed) {
          state.flags.counterweightFixed = true; removeItem('chain'); SFX.success(); SFX.chime();
          say('Nora', '\u201CThe fresh chain runs through the beam, link by link — and the weight drops true, square in its cradle! Somewhere above, the clock sighs with relief.\u201D');
          return true;
        }
        if (state.flags.counterweightFixed) { SFX.chime(); say('Nora', '\u201CThe weight hangs straight and true on its new chain, fourteen pounds of iron doing its quiet job. The clock will keep ticking till spring.\u201D'); return true; }
        say('Nora', '\u201CThe weight is wedged sideways on a rusted, slack chain. I need a fresh chain — and Ember keeps a spare at his belt. Feed his furnace first.\u201D'); SFX.fail(); return true;
      },
      click() { return this.use(state.selected); } },
    { id: 'trapdoor', x: 90, y: 42, label: 'Trapdoor Stairs',
      look: 'Steep wooden stairs climbing to a trapdoor in the workshop floorboards, warm light falling through the cracks.',
      click() { goScene('workshop'); say('Nora', '\u201CUp the stairs, back to the workshop — warm, dry, and ticking all out of step. The cellar stays warm behind me now.\u201D'); return true; } },
    { id: 'barrels', x: 82, y: 82, label: 'Barrels',
      look: 'Two squat barrels: one of clock oil, one of spare clock bits Tobin swears he\u2019ll come back for. He never does.',
      click() { say('Nora', '\u201CThe left barrel\u2019s oil, the right one\u2019s bits of clock. Tobin has been meaning to sort the right one since before I was born.\u201D'); return true; } },
    { id: 'gauge', x: 50, y: 34, label: 'Pressure Gauge',
      look: 'A brass pressure gauge above the furnace, its needle resting low. Ember says it reads forty when the furnace is happy.',
      click() { say('Nora', state.flags.furnaceLit ? '\u201CThe needle sits right on forty, steady as a heartbeat. Ember was right — she\u2019s happy now.\u201D' : '\u201CThe needle barely moves — twenty at most. A cold furnace is a sulking furnace, and this one has been sulking all day.\u201D'); return true; } },
    { id: 'pipes', x: 50, y: 12, label: 'Ceiling Pipes',
      look: 'Iron pipes running along the ceiling, knocking softly as the cold gets in. They carry heat up to the workshop.',
      click() { say('Nora', '\u201CThe pipes knock, soft and steady, like the tower clearing its throat. Ember says it\u2019s just pipes. It sounds like talking to me.\u201D'); return true; } },
    { id: 'chute', x: 24, y: 14, label: 'Coal Chute',
      look: 'The coal chute from the yard above, a steep iron slide the yard men tip coal down. It jams in a hard winter.',
      click() { say('Nora', '\u201CThe chute, cold and dark. In a hard winter it jams, and Ember climbs up with a broom and argues with it. The broom usually wins.\u201D'); return true; } },
    { id: 'ledger', x: 84, y: 66, label: 'Ember\u2019s Shift Ledger',
      look: 'Ember\u2019s shift ledger on the worktable, every shift, every scoop, every chain inspection in a careful hand.',
      click() {
        const n = (state.talkIdx.ledger || 0);
        state.talkIdx.ledger = n + 1;
        const pages = [
          '\u201CEmber\u2019s ledger, 2011: \u201CFrost to the sills. The chain went stiff and the weight slipped two inches. Oiled it by furnace light. It held till spring.\u201D',
          '\u201CEmber\u2019s ledger, 1987: \u201CDropped my spanner in the pit. I still hear it sometimes, when the chain swings. It owes me a spanner, that pit.\u201D',
          '\u201CEmber\u2019s ledger, 2003: \u201CSnow to the sills. The chute jammed and I argued with it for an hour. The broom won. The broom always wins.\u201D',
          '\u201CEmber\u2019s ledger, last year: \u201CNora Quill, age eighteen, came down to see the furnace. Asked thirty questions. She\u2019ll do.\u201D',
          '\u201CEmber\u2019s ledger, tonight: \u201CThe clock stopped at 11:58. Tobin\u2019s girl is coming. I have left the shovel by the furnace and the kettle on. We shall see.\u201D',
          '\u201CEmber\u2019s ledger, 1998: \u201CWren came down for tea and complained about his pigeons for an hour. I gave him proper tea. He pretended not to like it.\u201D',
          '\u201CEmber\u2019s ledger, 2015: \u201CCrumb the rat stole my lunch. I have written it down so nobody else has to remember. He has never apologised.\u201D',
          '\u201CEmber\u2019s ledger, 2009: \u201CThe gauge read sixty and the furnace showed off all night. I talked her down with a song. She likes the old ones.\u201D',
          '\u201CEmber\u2019s ledger, 2019: \u201CMarta sent a bun down with the coal men. Best bun in Brasswick. I ate it by the furnace, where it was warm.\u201D',
          '\u201CEmber\u2019s ledger, 1994: \u201CThe driving weight slipped in the frost and the clock lost a minute. I caught it in time. Nobody noticed. I noticed.\u201D',
        ];
        say('Nora', pages[n % pages.length]); return true;
      } },
    { id: 'worktable', x: 76, y: 70, label: 'Ember\u2019s Worktable',
      look: 'Ember\u2019s worktable: his shift ledger, spare chain links, and a wrench worn smooth by forty years of hands.',
      click() { say('Nora', '\u201CThe ledger, the spare links, the old wrench. Forty years of shifts, written down in one place — the whole cellar, in a book.\u201D'); return true; } },
    { id: 'cobweb', x: 96, y: 10, label: 'Cobweb',
      look: 'A cobweb in the top corner, older than the furnace. Ember leaves it be — a cellar without a spider has no soul.',
      click() { say('Nora', '\u201CThe cobweb, older than the furnace. Ember leaves it be, same as Wren leaves his. Spiders run this tower, when you think about it.\u201D'); return true; } },
    { id: 'rat', x: 30, y: 88, label: 'Crumb the Rat',
      look: 'A fat grey rat by the furnace, washing its whiskers. Ember calls him Crumb. He steals coal dust and judges the shovelling.',
      click() { SFX.click(); say('Nora', '\u201CCrumb the rat, washing his whiskers like he owns the place. Which, Ember says, he does — he\u2019s been down here longer than any of us.\u201D'); return true; } },
    { id: 'nora', x: 44, y: 84, label: 'Nora Quill',
      look: 'Nora Quill, 19, apprentice clockmaker, standing in the cellar with coal dust on her boots and one more puzzle to solve.',
      click() { say('Nora', '\u201CCoal in the furnace, chain on the weight. Two little jobs down here — and then the clock keeps ticking till spring.\u201D'); return true; } },
  ],
};

/* Register the scene: navigation, objectives, hints. Entering the cellar
   sets the tenth objective stage with its own hint. */
SCENE_ORDER.push('cellar');
OBJECTIVES.push('Objective: Feed the cellar furnace and free the counterweight.');
HINTS.push('Hint: take Coal from the pile in the cellar, feed it to the furnace, and Ember will trade you his spare chain for the counterweight.');

/* The trapdoor in the workshop floorboards: the way down to the cellar.
   It stays shut in the dark — Nora needs a lit lantern before she climbs
   down, and going down sets the tenth objective stage. */
SCENES.workshop.hotspots.push({
  id: 'cellardoor', x: 78, y: 84, label: 'Trapdoor to the Cellar',
  look: 'A trapdoor in the floorboards, its ring handle worn bright. Wooden stairs climb down into the dark, where the furnace lives.',
  click() {
    if (!state.flags.lanternLit) {
      say('Nora', '\u201CPitch dark down there, and the stairs are steep. I need my lit lantern before I climb down to the cellar.\u201D');
      SFX.fail();
      return true;
    }
    goScene('cellar');
    setObjective(9);
    say('Nora', '\u201CDown the trapdoor stairs, into the cellar — coal dust, cold iron, and somewhere down here, Ember and his furnace.\u201D');
    return true;
  },
});

/* The old crowd learns about the cellar: Tobin, Marta, the Crow and Wren
   each gain new lines about Ember, the furnace and the driving weight. */
SCENES.workshop.hotspots.find(h => h.id === 'tobin').talk.push(
  'Tobin: \u201CDown the trapdoor, under the floorboards — that\u2019s the cellar, where Ember keeps the furnace. Mind the stairs, and mind the pit.\u201D',
  'Tobin: \u201CEmber\u2019s been stoking that furnace since before you were born, Nora. He\u2019s gruff, he\u2019s warm, and he knows chains the way I know clocks.\u201D',
  'Tobin: \u201CThe driving weight hangs in the cellar pit, fourteen pounds of iron. If its chain goes slack, the clock won\u2019t keep time past midnight.\u201D',
  'Tobin: \u201CFeed Ember\u2019s furnace and he\u2019ll trade you his spare chain. That\u2019s the deal down there, and it\u2019s been the deal for forty years.\u201D',
  'Tobin: \u201CThe cellar is dark as a well without a lit lantern. Take your light down there — the stairs are steep and the pit is deep.\u201D',
  'Tobin: \u201CEmber\u2019s ledger is worth reading, if he lets you. Forty years of shifts, and the 2011 entry about the frost is his favourite. Mine too.\u201D',
  'Tobin: \u201CThe gauge above the furnace reads forty when she\u2019s happy. Ember talks to that furnace like I talk to clocks. We\u2019re both right to do it.\u201D',
  'Tobin: \u201CCrumb the rat runs the cellar, or so Ember claims. He steals coal dust and judges the shovelling. I\u2019ve never argued — the rat has seniority.\u201D',
);
SCENES.square.hotspots.find(h => h.id === 'marta').talk.push(
  'Marta: \u201CEmber down in the cellar? He comes up for bread once a week and eats it by the furnace, where it\u2019s warm. He\u2019s gruff, love, but he\u2019s kind.\u201D',
  'Marta: \u201CIf you go down to the cellar, take a lit lantern, love. It\u2019s dark as treacle down there, and the stairs are steep as sin.\u201D',
  'Marta: \u201CEmber\u2019s tea is proper tea, love — none of Wren\u2019s bell water. He brews it on the furnace and drinks it black. I\u2019d take his over Wren\u2019s any day.\u201D',
  'Marta: \u201CThe coal men tip the yard coal down the chute every Friday, and I send a bun down with them. Ember eats it by the furnace. It\u2019s our little arrangement.\u201D',
  'Marta: \u201CThe driving weight in the cellar pit keeps the clock going after midnight. Ember minds it, Wren minds the bell, and Tobin minds the clock. Between the three of them, the tower stands.\u201D',
  'Marta: \u201CCrumb the rat? He\u2019s fatter than my best bun, love, and he steals coal dust. Ember lets him. He says the rat has seniority, and he\u2019s right.\u201D',
);
SCENES.square.hotspots.find(h => h.id === 'crow').talk.push(
  'Crow: \u201CCAW. The cellar! The furnace! The chain! Ember keeps a spare at his belt, and he trades it for a warm fire. Feed the fire, girl. FEED IT.\u201D',
  'Crow: \u201CCAW. The pit is deep and the weight is heavy. Fourteen pounds of iron, hanging on a rusted chain. I have seen it swing. It swings like trouble.\u201D',
  'Crow: \u201CCAW. Ember\u2019s tea is proper tea. Wren\u2019s tea is bell water. I have drunk both. I prefer Ember\u2019s. Do not tell Wren. I have told Wren. He knows.\u201D',
  'Crow: \u201CCAW. The coal chute is mine in winter. I steal coal dust from it. Ember pretends not to see. Crumb the rat pretends not to see. Everybody pretends. CAW.\u201D',
  'Crow: \u201CCAW. The gauge reads forty when the furnace is happy. I have watched it for years. Forty is happy. Twenty is sulking. Sixty is showing off. I am a crow. I watch.\u201D',
  'Crow: \u201CCAW. The cellar rat is called Crumb and he judges everyone. He judges me. He judges Ember. He judges the coal. He has never once been wrong. CAW.\u201D',
);
SCENES.belfry.hotspots.find(h => h.id === 'wren').talk.push(
  'Wren: \u201CEmber down below keeps the furnace, same as I keep the bell. Him below, me above, and the clock between us. That\u2019s how a tower works, girl.\u201D',
  'Wren: \u201CEmber\u2019s tea is proper tea, and mine is bell water, and we argue about it every week. He\u2019s right and I\u2019m right and the tea is terrible either way.\u201D',
  'Wren: \u201CThe driving weight in the cellar pit is fourteen pounds, same as my bell wheel\u2019s counterweight. The tower runs on fourteens. Ember noticed it before I did.\u201D',
  'Wren: \u201CIf you go down to the cellar, take a lit lantern. It\u2019s dark as a well down there, and the stairs are steep, and Ember will laugh at you if you fall.\u201D',
  'Wren: \u201CEmber\u2019s ledger is forty years of shifts, same as my logbook is forty years of ringing. We\u2019re both writing the same tower down, from opposite ends of it.\u201D',
  'Wren: \u201CCrumb the rat judges everyone in this tower, pigeons included. The Duchess ignores him. The Major fears him. I feed him, when Ember isn\u2019t looking.\u201D',
);
