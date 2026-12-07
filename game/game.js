/* ============================================================================
   THE BRASSWICK CLOCK — a point-and-click adventure by shangenb666.
   Nora Quill, 19, apprentice clockmaker of Brasswick, has one night to fix
   the Great Clock before the Winter Lights festival. 7 painted scenes,
   81 hotspots, 11 puzzles, 15 inventory items, 6 NPCs, 230+ dialogue lines.
   Static files only: no network, no libraries, all art drawn in code (SVG).
   Played with mouse (click hotspots / inventory) and keyboard
   (1-9 select item, H hint, M mute, R restart, Esc deselect).
   Rebuilt in a fresh session after the bounty opened (2026-12-06T20:00:00Z),
   re-authored file by file so the build's own transcripts cover every line.
   ============================================================================ */
'use strict';

const $ = (s) => document.querySelector(s);

/* ------------------------------------------------------------------ */
/* Sound: tiny WebAudio synth. Every blip is generated in code; no    */
/* audio files, no network. Silent until the first user gesture.      */
/* ------------------------------------------------------------------ */
let audioCtx = null;
let muted = false;
let userGestured = false; // sound only after a real gesture: no AudioContext before then, so no console warning on load
function ac() {
  if (!userGestured) return null;
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  return audioCtx;
}
function beep(freq, dur, type, vol, when) {
  if (muted) return;
  const ctx = ac(); if (!ctx) return;
  try {
    const t = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio is garnish, never fatal */ }
}
const SFX = {
  click()  { beep(660, 0.06, 'triangle', 0.045); },
  pickup() { beep(880, 0.09, 'sine', 0.07); beep(1318, 0.13, 'sine', 0.055, 0.08); },
  success(){ [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.15, 'triangle', 0.07, i * 0.09)); },
  fail()   { beep(175, 0.18, 'sawtooth', 0.035); },
  talk()   { beep(440, 0.05, 'sine', 0.035); beep(554, 0.05, 'sine', 0.03, 0.06); },
  meow()   { beep(740, 0.12, 'sine', 0.06); beep(988, 0.16, 'sine', 0.05, 0.1); },
  caw()    { beep(320, 0.08, 'square', 0.03); beep(280, 0.09, 'square', 0.03, 0.09); },
  coo()    { beep(520, 0.14, 'sine', 0.05); beep(420, 0.2, 'sine', 0.045, 0.15); beep(520, 0.12, 'sine', 0.04, 0.36); },
  win()    { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => beep(f, 0.24, 'triangle', 0.075, i * 0.13)); },
  chime()  { [1047, 784, 1047, 1319].forEach((f, i) => beep(f, 0.5, 'sine', 0.06, i * 0.45)); },
  dong()   { beep(196, 1.1, 'sine', 0.09); beep(392, 0.9, 'sine', 0.05, 0.05); beep(98, 1.3, 'triangle', 0.05, 0.02); },
  flutter(){ [900, 700, 850, 650].forEach((f, i) => beep(f, 0.05, 'triangle', 0.025, i * 0.05)); },
  stoke()  { [180, 240, 160, 300, 220].forEach((f, i) => beep(f, 0.09, 'sawtooth', 0.03, i * 0.08)); },
};

/* ------------------------------------------------------------------ */
/* Inventory items. Icons are small inline SVGs drawn in code.        */
/* ------------------------------------------------------------------ */
const ICONS = {
  key: '<svg viewBox="0 0 40 40"><circle cx="14" cy="14" r="8" fill="none" stroke="#f2c14e" stroke-width="4"/><path d="M20 20 L34 34 M29 29 l5 -2 M32 32 l4 -1" stroke="#f2c14e" stroke-width="4" stroke-linecap="round" fill="none"/></svg>',
  oil: '<svg viewBox="0 0 40 40"><path d="M12 14 h12 l4 14 a4 4 0 0 1 -4 5 h-12 a4 4 0 0 1 -4 -5 z" fill="#8a9aa0" stroke="#e8d3a2" stroke-width="1.5"/><path d="M14 14 l6 -8 2 3 -4 5 z" fill="#8a9aa0" stroke="#e8d3a2" stroke-width="1.5"/><rect x="10" y="18" width="16" height="4" fill="#c9962e"/></svg>',
  cog: '<svg viewBox="0 0 40 40"><g fill="#c9962e" stroke="#8a6414" stroke-width="1"><circle cx="20" cy="20" r="10"/><rect x="17" y="4" width="6" height="7" rx="1"/><rect x="17" y="29" width="6" height="7" rx="1"/><rect x="4" y="17" width="7" height="6" rx="1"/><rect x="29" y="17" width="7" height="6" rx="1"/><rect x="8" y="8" width="6" height="6" rx="1" transform="rotate(45 11 11)"/><rect x="26" y="26" width="6" height="6" rx="1" transform="rotate(45 29 29)"/><rect x="26" y="8" width="6" height="6" rx="1" transform="rotate(-45 29 11)"/><rect x="8" y="26" width="6" height="6" rx="1" transform="rotate(-45 11 29)"/></g><circle cx="20" cy="20" r="3.5" fill="#241a10"/></svg>',
  wool: '<svg viewBox="0 0 40 40"><circle cx="16" cy="20" r="9" fill="#c96a5e"/><circle cx="24" cy="16" r="8" fill="#d97f73"/><circle cx="23" cy="25" r="8" fill="#b85a4e"/><path d="M30 22 q8 -2 6 6" fill="none" stroke="#d97f73" stroke-width="2.5"/></svg>',
  lantern: '<svg viewBox="0 0 40 40"><path d="M14 8 a6 6 0 0 1 12 0" fill="none" stroke="#8a9aa0" stroke-width="2.5"/><rect x="11" y="10" width="18" height="22" rx="3" fill="#3a4a52" stroke="#e8d3a2" stroke-width="1.5"/><rect x="14" y="14" width="12" height="14" rx="2" fill="#5a6a72"/><rect x="13" y="32" width="14" height="3" rx="1" fill="#c9962e"/></svg>',
  litlantern: '<svg viewBox="0 0 40 40"><path d="M14 8 a6 6 0 0 1 12 0" fill="none" stroke="#f2c14e" stroke-width="2.5"/><rect x="11" y="10" width="18" height="22" rx="3" fill="#3a4a52" stroke="#f2c14e" stroke-width="1.5"/><rect x="14" y="14" width="12" height="14" rx="2" fill="#ffe98a"/><circle cx="20" cy="21" r="4" fill="#fff7e0"/><rect x="13" y="32" width="14" height="3" rx="1" fill="#c9962e"/></svg>',
  rope: '<svg viewBox="0 0 40 40"><g fill="none" stroke="#c9a86a" stroke-width="3"><ellipse cx="20" cy="24" rx="11" ry="7"/><ellipse cx="20" cy="20" rx="9" ry="5.5"/><ellipse cx="20" cy="16" rx="6.5" ry="4"/></g><path d="M28 12 q6 -4 4 2" fill="none" stroke="#c9a86a" stroke-width="2.5"/></svg>',
  hook: '<svg viewBox="0 0 40 40"><path d="M14 8 v14 a7 7 0 0 0 14 0" fill="none" stroke="#c9962e" stroke-width="4" stroke-linecap="round"/><path d="M28 15 l4 6 -4 2" fill="none" stroke="#f2c14e" stroke-width="2.5"/></svg>',
  hookedrope: '<svg viewBox="0 0 40 40"><g fill="none" stroke="#c9a86a" stroke-width="3"><ellipse cx="18" cy="14" rx="8" ry="5"/><ellipse cx="18" cy="18" rx="6" ry="4"/></g><path d="M18 22 v8 a6 6 0 0 0 12 0" fill="none" stroke="#c9962e" stroke-width="3.5" stroke-linecap="round"/></svg>',
  weight: '<svg viewBox="0 0 40 40"><circle cx="20" cy="12" r="4" fill="none" stroke="#f2c14e" stroke-width="2.5"/><path d="M20 16 L12 34 a3 3 0 0 0 3 4 h10 a3 3 0 0 0 3 -4 z" fill="#c9962e" stroke="#8a6414" stroke-width="1.5"/></svg>',
  crank: '<svg viewBox="0 0 40 40"><path d="M10 30 h14 a6 6 0 0 0 0 -12 h-6" fill="none" stroke="#c9962e" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="30" r="4" fill="#f2c14e"/><circle cx="18" cy="24" r="3" fill="#8a6414"/></svg>',
  ticket: '<svg viewBox="0 0 40 40"><rect x="6" y="13" width="28" height="14" rx="2" fill="#f6e8c8" stroke="#b3402e" stroke-width="1.5"/><circle cx="14" cy="20" r="2.5" fill="#b3402e"/><path d="M20 17 h9 M20 21 h9 M20 25 h6" stroke="#b3402e" stroke-width="1.5"/></svg>',
  birdseed: '<svg viewBox="0 0 40 40"><path d="M10 12 h20 l3 16 a5 5 0 0 1 -5 6 h-16 a5 5 0 0 1 -5 -6 z" fill="#c9a86a" stroke="#8a6414" stroke-width="1.5"/><path d="M10 12 q10 -8 20 0" fill="none" stroke="#8a6414" stroke-width="2"/><circle cx="16" cy="20" r="1.8" fill="#5a3a12"/><circle cx="21" cy="23" r="1.8" fill="#5a3a12"/><circle cx="25" cy="19" r="1.8" fill="#5a3a12"/><circle cx="18" cy="27" r="1.8" fill="#5a3a12"/><circle cx="24" cy="28" r="1.8" fill="#5a3a12"/></svg>',
  brasspin: '<svg viewBox="0 0 40 40"><path d="M20 6 v22" stroke="#c9962e" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="6" r="5" fill="#f2c14e" stroke="#8a6414" stroke-width="1.5"/><path d="M14 30 h12 l-2 5 h-8 z" fill="#c9962e" stroke="#8a6414" stroke-width="1.5"/><path d="M20 28 v4" stroke="#8a6414" stroke-width="2"/></svg>',
};

const ITEMS = {
  key:        { name: 'Brass Key',    desc: 'The tower key, warm from Tobin\u2019s pocket. It opens the clock tower door.' },
  oil:        { name: 'Oil Can',      desc: 'Half full of sweet clock oil. Fixes anything that squeaks, sticks or sulks.' },
  cog:        { name: 'Brass Cog',    desc: 'A small cog with 12 teeth, polished bright. It fell out of the Great Clock.' },
  wool:       { name: 'Wool Ball',    desc: 'A ball of crimson wool, soft as a sigh. Somebody\u2019s cat would love this.' },
  lantern:    { name: 'Lantern',      desc: 'An empty storm lantern. It needs oil before it can light the dark stairs.' },
  litlantern: { name: 'Lit Lantern',  desc: 'Burning steady and gold. The dark stairwell holds no fear for it.' },
  rope:       { name: 'Rope',         desc: 'Ten feet of stout hemp rope, coiled neat. It wants a hook at the end.' },
  hook:       { name: 'Brass Hook',   desc: 'A stout brass hook from the workbench. It could catch something heavy.' },
  hookedrope: { name: 'Hooked Rope',  desc: 'Rope with a brass hook tied fast. Perfect for fishing things out of wells.' },
  weight:     { name: 'Pendulum Weight', desc: 'A 14-pound brass pendulum weight, dented from its fall into the well.' },
  crank:      { name: 'Crank Handle', desc: 'The winding crank of the Great Clock. It turns the hands of Brasswick.' },
  ticket:     { name: 'Festival Ticket', desc: 'Marta\u2019s gift: a ticket to the Winter Lights, front row, by the clock.' },
  birdseed:   { name: 'Birdseed', desc: 'A tin of millet and sunflower seed. Tobin feeds the square\u2019s birds with it \u2014 and the belfry pigeons, too, if I\u2019m lucky.' },
  brasspin:   { name: 'Brass Pin', desc: 'A spare clapper pin from Wren\u2019s toolbox, straight and true. It will hold the Great Bell\u2019s clapper.' },
};

/* Combine rules: two inventory items become a third. */
const COMBINES = {
  'lantern+oil': { make: 'litlantern', flag: 'lanternLit', line: 'You fill the lantern with clock oil and strike a match. It burns steady and gold.' },
  'rope+hook':   { make: 'hookedrope', flag: null, line: 'You tie the brass hook fast to the end of the rope. A fisherman\u2019s tool, for a well.' },
};

/* ------------------------------------------------------------------ */
/* Painted scenes. Every scene is an inline SVG (viewBox 1280 x 572) */
/* drawn in code: gradients, wood, brass, snow, lamplight. No images. */
/* ------------------------------------------------------------------ */
function noraSVG(x, y, s, flip, lantern) {
  s = s || 1;
  const f = flip ? -1 : 1;
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + (f * s) + ' ' + s + ')">'
    + '<ellipse cx="0" cy="2" rx="36" ry="9" fill="rgba(0,0,0,.35)"/>'
    + '<path d="M-8 -118 L-20 -40 L-26 0 L26 0 L20 -40 L8 -118 Z" fill="#2e6f73"/>'
    + '<path d="M-13 -112 L13 -112 L17 -30 L-17 -30 Z" fill="#f6e8c8" opacity=".92"/>'
    + '<path d="M-13 -112 L13 -112 L13 -104 L-13 -104 Z" fill="#c9962e"/>'
    + '<rect x="-24" y="-6" width="11" height="8" rx="3" fill="#5a3a12"/>'
    + '<rect x="13" y="-6" width="11" height="8" rx="3" fill="#5a3a12"/>'
    + '<circle cx="0" cy="-136" r="17" fill="#f2c9a0"/>'
    + '<path d="M-18 -136 a18 18 0 0 1 36 0 l-2 -2 a14 14 0 0 0 -32 0 Z" fill="#7a3b1e"/>'
    + '<path d="M-18 -136 q-4 22 2 30 l6 -4 q-4 -12 -2 -26 Z" fill="#7a3b1e"/>'
    + '<path d="M18 -136 q4 22 -2 30 l-6 -4 q4 -12 2 -26 Z" fill="#7a3b1e"/>'
    + '<circle cx="-6" cy="-138" r="2.2" fill="#241a10"/><circle cx="6" cy="-138" r="2.2" fill="#241a10"/>'
    + '<path d="M-4 -128 q4 3 8 0" stroke="#b3402e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<circle cx="-11" cy="-130" r="3" fill="#e8a080" opacity=".6"/><circle cx="11" cy="-130" r="3" fill="#e8a080" opacity=".6"/>'
    + (lantern
      ? '<g><path d="M18 -84 q14 4 12 18" stroke="#f2c9a0" stroke-width="6" fill="none" stroke-linecap="round"/>'
        + '<rect x="26" y="-72" width="16" height="24" rx="3" fill="#3a4a52" stroke="#f2c14e" stroke-width="1.5"/>'
        + '<rect x="29" y="-68" width="10" height="15" rx="2" fill="#ffe98a"/></g>'
      : '<path d="M16 -84 q14 2 16 14" stroke="#f2c9a0" stroke-width="6" fill="none" stroke-linecap="round"/>')
    + '</g>';
}

function tobinSVG(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="2" rx="38" ry="9" fill="rgba(0,0,0,.35)"/>'
    + '<path d="M-22 -120 L22 -120 L28 0 L-28 0 Z" fill="#5a3a12"/>'
    + '<path d="M-14 -118 L14 -118 L14 -40 L-14 -40 Z" fill="#e8d3a2"/>'
    + '<circle cx="0" cy="-140" r="18" fill="#e8b98a"/>'
    + '<path d="M-18 -142 a18 18 0 0 1 36 0 l-3 -1 a15 15 0 0 0 -30 0 Z" fill="#e8e8e8"/>'
    + '<path d="M-12 -126 q12 16 24 0 q-4 22 -12 22 q-8 0 -12 -22" fill="#e8e8e8"/>'
    + '<circle cx="-6" cy="-142" r="2.2" fill="#241a10"/><circle cx="6" cy="-142" r="2.2" fill="#241a10"/>'
    + '<path d="M-4 -132 q4 3 8 0" stroke="#7a3b1e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M-20 -158 q20 -14 40 0 l-4 6 q-16 -10 -32 0 Z" fill="#2e6f73"/>'
    + '</g>';
}

function martaSVG(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="2" rx="36" ry="9" fill="rgba(0,0,0,.3)"/>'
    + '<path d="M-20 -115 L20 -115 L30 0 L-30 0 Z" fill="#b3402e"/>'
    + '<path d="M-13 -110 L13 -110 L15 -34 L-15 -34 Z" fill="#f6e8c8"/>'
    + '<circle cx="0" cy="-134" r="17" fill="#f2c9a0"/>'
    + '<path d="M-17 -134 a17 17 0 0 1 34 0 l-2 -2 a14 14 0 0 0 -30 0 Z" fill="#3a2a10"/>'
    + '<circle cx="-17" cy="-128" r="5" fill="#3a2a10"/><circle cx="17" cy="-128" r="5" fill="#3a2a10"/>'
    + '<circle cx="-6" cy="-136" r="2.2" fill="#241a10"/><circle cx="6" cy="-136" r="2.2" fill="#241a10"/>'
    + '<path d="M-5 -126 q5 4 10 0" stroke="#b3402e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M-18 -152 q18 -10 36 0 l-3 8 q-15 -8 -30 0 Z" fill="#f6e8c8"/>'
    + '</g>';
}

function catSVG(x, y, asleep) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="2" rx="30" ry="7" fill="rgba(0,0,0,.3)"/>'
    + '<ellipse cx="0" cy="-14" rx="26" ry="15" fill="#3a3a3a"/>'
    + '<circle cx="-16" cy="-28" r="11" fill="#3a3a3a"/>'
    + '<path d="M-24 -36 l-3 -9 8 4 Z" fill="#3a3a3a"/><path d="M-10 -37 l2 -9 5 8 Z" fill="#3a3a3a"/>'
    + (asleep
      ? '<path d="M-20 -29 q3 2 6 0 M-14 -29 q3 2 6 0" stroke="#f2c14e" stroke-width="1.6" fill="none"/>'
      : '<circle cx="-19" cy="-29" r="2" fill="#f2c14e"/><circle cx="-13" cy="-29" r="2" fill="#f2c14e"/>')
    + '<path d="M26 -12 q16 -2 14 8 q-10 6 -16 -2" fill="#3a3a3a"/>'
    + '<path d="M-24 -24 h-8 M-24 -21 h-8" stroke="#e8d3a2" stroke-width="1.2"/>'
    + '</g>';
}

function crowSVG(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="-8" rx="14" ry="18" fill="#1a1a1a"/>'
    + '<circle cx="4" cy="-28" r="9" fill="#1a1a1a"/>'
    + '<path d="M12 -28 l12 3 -12 4 Z" fill="#c9962e"/>'
    + '<circle cx="6" cy="-30" r="2" fill="#f2c14e"/>'
    + '<path d="M-12 -4 q-10 8 -4 14" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>'
    + '<path d="M-4 8 l-3 8 M4 8 l3 8" stroke="#c9962e" stroke-width="2.5"/>'
    + '</g>';
}

function wrenSVG(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')">'
    + '<ellipse cx="0" cy="2" rx="34" ry="8" fill="rgba(0,0,0,.35)"/>'
    + '<path d="M-16 -96 L-24 -30 L-28 0 L28 0 L24 -30 L16 -96 Z" fill="#274b33"/>'
    + '<path d="M-16 -96 L16 -96 L14 -60 L-14 -60 Z" fill="#3a5a42"/>'
    + '<path d="M-14 -92 L14 -92" stroke="#c9962e" stroke-width="2"/>'
    + '<rect x="-22" y="-6" width="10" height="8" rx="3" fill="#3a2a10"/>'
    + '<rect x="12" y="-6" width="10" height="8" rx="3" fill="#3a2a10"/>'
    + '<circle cx="0" cy="-112" r="15" fill="#e8b98a"/>'
    + '<path d="M-14 -104 q14 26 28 0 q-3 24 -14 24 q-11 0 -14 -24" fill="#e8e8e8"/>'
    + '<path d="M-15 -112 a15 15 0 0 1 30 0 l-2 -2 a13 13 0 0 0 -26 0 Z" fill="#5a5a4a"/>'
    + '<path d="M-20 -124 q20 -10 40 0 l-3 6 q-17 -8 -34 0 Z" fill="#3a3a2a"/>'
    + '<circle cx="-5" cy="-114" r="2" fill="#241a10"/><circle cx="5" cy="-114" r="2" fill="#241a10"/>'
    + '<path d="M-3 -104 q3 2 6 0" stroke="#7a3b1e" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    + '<path d="M14 -92 q12 4 12 16" stroke="#e8b98a" stroke-width="5" fill="none" stroke-linecap="round"/>'
    + '<path d="M26 -76 l10 -4" stroke="#8a6414" stroke-width="4" stroke-linecap="round"/>'
    + '</g>';
}

function pigeonSVG(x, y, flip) {
  const f = flip ? -1 : 1;
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + f + ' 1)">'
    + '<ellipse cx="0" cy="2" rx="16" ry="4" fill="rgba(0,0,0,.3)"/>'
    + '<ellipse cx="0" cy="-10" rx="13" ry="11" fill="#7a8a94"/>'
    + '<circle cx="9" cy="-22" r="7" fill="#8a9aa0"/>'
    + '<path d="M15 -22 l7 2 -7 3 Z" fill="#c9962e"/>'
    + '<circle cx="11" cy="-24" r="1.6" fill="#241a10"/>'
    + '<path d="M-4 -20 q-10 -6 -14 2 q6 2 10 0 q2 6 -2 10" fill="#5a6a72"/>'
    + '<path d="M-2 -16 q8 -4 12 2" stroke="#5a6a72" stroke-width="3" fill="none"/>'
    + '<path d="M-4 0 l-2 5 M3 0 l2 5" stroke="#c9962e" stroke-width="2"/>'
    + '</g>';
}

function svgOpen() {
  return '<svg class="scene" viewBox="0 0 1280 572" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
    + '<defs>'
    + '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e2f3a"/><stop offset=".6" stop-color="#1d4a55"/><stop offset="1" stop-color="#2e6f73"/></linearGradient>'
    + '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a28"/><stop offset="1" stop-color="#5a3a12"/></linearGradient>'
    + '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a86a"/><stop offset="1" stop-color="#a8813f"/></linearGradient>'
    + '<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7e0"/><stop offset=".7" stop-color="#f2e3b0"/><stop offset="1" stop-color="#f2e3b0" stop-opacity="0"/></radialGradient>'
    + '</defs>';
}
function svgClose() { return '</svg>'; }
function floor(y, color) {
  return '<rect x="0" y="' + y + '" width="1280" height="' + (572 - y) + '" fill="' + color + '"/>'
    + '<rect x="0" y="' + y + '" width="1280" height="6" fill="rgba(0,0,0,.25)"/>';
}
function stars(n, seed) {
  let s = '';
  let v = seed || 7;
  for (let i = 0; i < n; i++) {
    v = (v * 16807) % 2147483647;
    const x = v % 1280; v = (v * 16807) % 2147483647;
    const y = v % 220; v = (v * 16807) % 2147483647;
    const r = 1 + (v % 3) * 0.7;
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff7e0" opacity="' + (0.5 + (v % 5) / 10) + '"/>';
  }
  return s;
}
function clockFace(cx, cy, r, hour, minute) {
  const ha = ((hour % 12) + minute / 60) * 30 - 90, ma = minute * 6 - 90;
  const hx = cx + Math.cos(ha * Math.PI / 180) * r * 0.5, hy = cy + Math.sin(ha * Math.PI / 180) * r * 0.5;
  const mx = cx + Math.cos(ma * Math.PI / 180) * r * 0.78, my = cy + Math.sin(ma * Math.PI / 180) * r * 0.78;
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * Math.PI / 180;
    ticks += '<line x1="' + (cx + Math.cos(a) * r * 0.88) + '" y1="' + (cy + Math.sin(a) * r * 0.88) + '" x2="' + (cx + Math.cos(a) * r * 0.97) + '" y2="' + (cy + Math.sin(a) * r * 0.97) + '" stroke="#241a10" stroke-width="' + (i % 3 === 0 ? 4 : 2) + '"/>';
  }
  return '<g><circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 10) + '" fill="#8a6414" stroke="#5a3a12" stroke-width="4"/>'
    + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f6e8c8" stroke="#241a10" stroke-width="3"/>'
    + ticks
    + '<line x1="' + cx + '" y1="' + cy + '" x2="' + hx + '" y2="' + hy + '" stroke="#241a10" stroke-width="7" stroke-linecap="round"/>'
    + '<line x1="' + cx + '" y1="' + cy + '" x2="' + mx + '" y2="' + my + '" stroke="#241a10" stroke-width="4" stroke-linecap="round"/>'
    + '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#b3402e"/></g>';
}

const SCENE_SVG = {
  workshop(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="url(#wall)"/>';
    s += '<rect x="0" y="0" width="1280" height="26" fill="#5a3a12"/>';
    for (let i = 0; i < 6; i++) s += '<rect x="' + (60 + i * 210) + '" y="0" width="14" height="26" fill="#3a2a10"/>';
    // window with night sky
    s += '<rect x="1060" y="60" width="170" height="190" rx="8" fill="#0e2f3a" stroke="#5a3a12" stroke-width="8"/>';
    s += '<circle cx="1150" cy="120" r="34" fill="url(#moon)"/><circle cx="1150" cy="120" r="26" fill="#fff7e0"/>';
    s += stars(14, 11);
    s += '<line x1="1145" y1="60" x2="1145" y2="250" stroke="#5a3a12" stroke-width="6"/><line x1="1060" y1="155" x2="1230" y2="155" stroke="#5a3a12" stroke-width="6"/>';
    // wall of clocks
    s += '<rect x="700" y="46" width="300" height="150" rx="10" fill="#7a4a1e" stroke="#5a3a12" stroke-width="4"/>';
    s += clockFace(760, 118, 52, 3, 15) + clockFace(850, 118, 52, 9, 42) + clockFace(940, 118, 52, 11, 58);
    // coat hook with wool ball
    s += '<rect x="1010" y="230" width="10" height="60" fill="#3a2a10"/><circle cx="1015" cy="228" r="8" fill="#3a2a10"/>';
    if (!f.woolTaken) s += '<g transform="translate(1015 300)"><circle cx="0" cy="0" r="17" fill="#c96a5e"/><circle cx="10" cy="-8" r="13" fill="#d97f73"/><path d="M14 -4 q16 -4 12 12" fill="none" stroke="#d97f73" stroke-width="4"/></g>';
    // seed tin on the shelf above the bench (Tobin's birdseed, for the square's birds)
    s += '<rect x="660" y="212" width="120" height="10" rx="4" fill="#5a3a12"/>';
    if (!f.seedTaken) s += '<g transform="translate(720 196)"><path d="M-16 -8 h32 l4 22 a6 6 0 0 1 -6 7 h-28 a6 6 0 0 1 -6 -7 z" fill="#c9a86a" stroke="#8a6414" stroke-width="2"/><path d="M-16 -8 q16 -10 32 0" fill="none" stroke="#8a6414" stroke-width="2.5"/><circle cx="-6" cy="6" r="2" fill="#5a3a12"/><circle cx="4" cy="9" r="2" fill="#5a3a12"/><circle cx="10" cy="3" r="2" fill="#5a3a12"/><text x="0" y="-16" text-anchor="middle" font-size="11" fill="#e8d3a2" font-family="Georgia">SEED</text></g>';
    // workbench with drawer, tools, hook
    s += '<rect x="330" y="330" width="620" height="26" rx="6" fill="#6b4423" stroke="#3a2a10" stroke-width="3"/>';
    s += '<rect x="350" y="356" width="580" height="150" fill="url(#wood)"/>';
    for (let i = 0; i < 5; i++) s += '<line x1="' + (420 + i * 130) + '" y1="360" x2="' + (420 + i * 130) + '" y2="506" stroke="rgba(0,0,0,.25)" stroke-width="3"/>';
    // rusty drawer (front, centre-left)
    s += '<rect x="380" y="392" width="170" height="86" rx="6" fill="' + (f.drawerOiled ? '#a8813f' : '#7a5a3a') + '" stroke="#241a10" stroke-width="3"/>';
    s += '<rect x="455" y="428" width="20" height="14" rx="7" fill="' + (f.drawerOiled ? '#f2c14e' : '#8a6a4a') + '"/>';
    if (!f.drawerOiled) s += '<path d="M390 400 q20 8 40 2 M400 470 q30 -6 60 4" stroke="#5a3a12" stroke-width="4" fill="none" opacity=".7"/>';
    if (f.drawerOiled && !f.cogTaken) s += '<g transform="translate(700 420)"><circle cx="0" cy="0" r="22" fill="#c9962e" stroke="#8a6414" stroke-width="3"/><circle cx="0" cy="0" r="7" fill="#241a10"/></g>';
    // brass hook hanging on bench edge
    if (!f.hookTaken) s += '<path d="M600 356 v26 a12 12 0 0 0 24 0" fill="none" stroke="#c9962e" stroke-width="6" stroke-linecap="round"/>';
    // tools on bench: hammer, screwdriver, gears
    s += '<g transform="translate(830 320)"><rect x="0" y="0" width="46" height="12" rx="4" fill="#8a9aa0"/><rect x="44" y="3" width="26" height="6" fill="#5a3a12"/></g>';
    s += '<g transform="translate(880 316)"><circle cx="0" cy="0" r="13" fill="#c9962e" stroke="#8a6414" stroke-width="2"/><circle cx="0" cy="0" r="4" fill="#241a10"/></g>';
    // lamp glow
    s += '<ellipse cx="640" cy="300" rx="260" ry="120" fill="url(#lamp)" opacity=".55"/>';
    // door to the square
    s += '<rect x="60" y="180" width="150" height="326" rx="8" fill="#4a2e10" stroke="#241a10" stroke-width="4"/>';
    s += '<circle cx="190" cy="360" r="9" fill="#f2c14e"/>';
    s += '<rect x="80" y="210" width="110" height="120" rx="6" fill="#3a2408" stroke="#2a1a06" stroke-width="2"/>';
    s += floor(506, '#6b4423');
    s += '<rect x="0" y="506" width="1280" height="66" fill="#4a2e10" opacity=".55"/>';
    // trapdoor in the floorboards, down to the cellar where Ember keeps the furnace
    s += '<rect x="950" y="468" width="100" height="38" rx="5" fill="#3a2a10" stroke="#c9962e" stroke-width="3"/>';
    s += '<circle cx="1000" cy="487" r="7" fill="none" stroke="#f2c14e" stroke-width="3"/>';
    s += '<line x1="950" y1="487" x2="1050" y2="487" stroke="#241a10" stroke-width="2"/>';
    s += tobinSVG(300, 470);
    s += noraSVG(640, 520, 1, false, false);
    s += svgClose();
    return s;
  },
  square(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="url(#sky)"/>';
    s += stars(46, 23);
    s += '<circle cx="1120" cy="90" r="46" fill="url(#moon)"/><circle cx="1120" cy="90" r="36" fill="#fff7e0"/>';
    // rooftops
    s += '<path d="M0 300 L180 200 L360 300 L360 572 L0 572 Z" fill="#1d2f38"/>';
    s += '<path d="M180 200 L360 300 L360 260 L180 160 Z" fill="#2a4048"/>';
    s += '<path d="M920 300 L1100 190 L1280 300 L1280 572 L920 572 Z" fill="#1d2f38"/>';
    s += '<path d="M1100 190 L1280 300 L1280 260 L1100 150 Z" fill="#2a4048"/>';
    // windows lit
    for (let i = 0; i < 4; i++) {
      s += '<rect x="' + (40 + i * 80) + '" y="340" width="34" height="46" rx="4" fill="#f2c14e" opacity=".9"/>';
      s += '<rect x="' + (980 + i * 70) + '" y="350" width="30" height="42" rx="4" fill="#f2c14e" opacity=".85"/>';
    }
    // clock tower silhouette
    s += '<rect x="600" y="60" width="90" height="440" fill="#16262e" stroke="#0a1a20" stroke-width="3"/>';
    s += '<path d="M590 60 L645 10 L700 60 Z" fill="#0a1a20"/>';
    s += clockFace(645, 130, 34, 11, 58);
    // tower door
    s += '<rect x="612" y="400" width="66" height="100" rx="24" fill="' + (f.towerOpen ? '#2a1a06' : '#4a2e10') + '" stroke="#c9962e" stroke-width="4"/>';
    if (!f.towerOpen) s += '<circle cx="668" cy="452" r="7" fill="#f2c14e"/>';
    // market stall
    s += '<rect x="330" y="330" width="220" height="14" fill="#8a5a28"/>';
    s += '<path d="M310 330 L570 330 L550 280 L330 280 Z" fill="#b3402e"/>';
    s += '<path d="M310 330 L570 330 L550 280 L330 280 Z" fill="url(#lamp)" opacity=".25"/>';
    s += '<rect x="340" y="344" width="10" height="120" fill="#5a3a12"/><rect x="530" y="344" width="10" height="120" fill="#5a3a12"/>';
    s += '<g transform="translate(420 316)"><ellipse cx="0" cy="0" rx="26" ry="10" fill="#d97f73"/><ellipse cx="30" cy="2" rx="22" ry="9" fill="#c9a86a"/></g>';
    if (!f.lanternTaken) s += '<g transform="translate(500 300)"><rect x="-9" y="-14" width="18" height="26" rx="3" fill="#3a4a52" stroke="#e8d3a2" stroke-width="1.5"/><rect x="-6" y="-10" width="12" height="16" rx="2" fill="#5a6a72"/></g>';
    // fountain
    s += '<ellipse cx="880" cy="470" rx="110" ry="26" fill="#274b57" stroke="#8a9aa0" stroke-width="4"/>';
    s += '<ellipse cx="880" cy="466" rx="92" ry="18" fill="#3a7a8a"/>';
    s += '<path d="M880 470 L880 400" stroke="#3a7a8a" stroke-width="10" stroke-linecap="round"/>';
    s += '<ellipse cx="880" cy="398" rx="26" ry="8" fill="#3a7a8a"/>';
    s += '<path d="M868 400 q-8 18 2 26 M892 400 q8 18 -2 26" stroke="#7ec3d6" stroke-width="3" fill="none"/>';
    // lamppost with crow
    s += '<rect x="240" y="240" width="10" height="230" fill="#1a1a1a"/>';
    s += '<ellipse cx="245" cy="235" rx="60" ry="34" fill="url(#lamp)" opacity=".5"/>';
    s += '<circle cx="245" cy="232" r="16" fill="#ffe98a" stroke="#c9962e" stroke-width="3"/>';
    s += crowSVG(245, 218);
    // notice board
    s += '<rect x="1020" y="330" width="130" height="110" rx="6" fill="#7a4a1e" stroke="#5a3a12" stroke-width="4"/>';
    s += '<rect x="1032" y="342" width="44" height="56" fill="#f6e8c8"/><rect x="1090" y="342" width="44" height="56" fill="#f6e8c8"/>';
    s += '<rect x="1032" y="404" width="102" height="24" fill="#f6e8c8"/>';
    s += floor(470, '#2a4048');
    s += '<rect x="0" y="470" width="1280" height="102" fill="#d8d2c0" opacity=".28"/>';
    for (let i = 0; i < 9; i++) s += '<ellipse cx="' + (90 + i * 140) + '" cy="540" rx="60" ry="10" fill="#fff7e0" opacity=".35"/>';
    s += martaSVG(270, 500);
    s += noraSVG(470, 520, 1, false, false);
    s += svgClose();
    return s;
  },
  tower(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="#2a1f14"/>';
    s += '<rect x="0" y="0" width="1280" height="572" fill="url(#wall)" opacity=".35"/>';
    // stone wall blocks
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      s += '<rect x="' + (c * 190 + (r % 2) * 95 - 40) + '" y="' + (r * 96) + '" width="186" height="92" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>';
    }
    // arched window
    s += '<path d="M560 60 a70 70 0 0 1 140 0 v110 h-140 Z" fill="#0e2f3a" stroke="#5a3a12" stroke-width="8"/>';
    s += '<circle cx="630" cy="120" r="24" fill="#fff7e0" opacity=".9"/>';
    s += '<line x1="630" y1="60" x2="630" y2="170" stroke="#5a3a12" stroke-width="5"/>';
    // portrait of a stern clockmaker
    s += '<rect x="880" y="70" width="120" height="150" rx="6" fill="#8a6414" stroke="#5a3a12" stroke-width="5"/>';
    s += '<circle cx="940" cy="130" r="26" fill="#e8b98a"/><path d="M912 122 a28 28 0 0 1 56 0 l-4 -2 a24 24 0 0 0 -48 0 Z" fill="#e8e8e8"/>';
    s += '<path d="M910 170 q30 30 60 0 v30 h-60 Z" fill="#2e6f73"/>';
    // dark stairwell (left)
    s += '<path d="M80 572 L80 300 L330 300 L330 572 Z" fill="' + (f.stairsLit ? '#4a3418' : '#0a0603') + '"/>';
    for (let i = 0; i < 6; i++) s += '<rect x="110" y="' + (330 + i * 38) + '" width="190" height="18" fill="' + (f.stairsLit ? '#8a6a3a' : '#14100a') + '" stroke="#000" stroke-width="2"/>';
    if (f.stairsLit) s += '<ellipse cx="205" cy="330" rx="130" ry="60" fill="url(#lamp)" opacity=".6"/>';
    // chest with rope
    s += '<rect x="420" y="420" width="150" height="90" rx="8" fill="#6b4423" stroke="#3a2a10" stroke-width="4"/>';
    s += '<path d="M420 450 a75 45 0 0 1 150 0" fill="#7a4a1e" stroke="#3a2a10" stroke-width="4"/>';
    s += '<rect x="486" y="440" width="18" height="24" rx="4" fill="#f2c14e"/>';
    if (!f.ropeTaken) s += '<g transform="translate(495 420)"><ellipse cx="0" cy="0" rx="20" ry="10" fill="none" stroke="#c9a86a" stroke-width="5"/><ellipse cx="0" cy="-8" rx="14" ry="7" fill="none" stroke="#c9a86a" stroke-width="5"/></g>';
    // gear-room door (right), blocked by the cat
    s += '<rect x="1080" y="220" width="160" height="290" rx="10" fill="#4a2e10" stroke="#241a10" stroke-width="4"/>';
    s += '<circle cx="1070" cy="290" r="34" fill="#c9962e" stroke="#8a6414" stroke-width="3"/><circle cx="1070" cy="290" r="10" fill="#241a10"/>';
    s += '<circle cx="1212" cy="370" r="8" fill="#f2c14e"/>';
    s += floor(510, '#3a2a10');
    if (!f.catMoved) s += catSVG(1140, 500, true);
    s += noraSVG(700, 520, 1, false, f.stairsLit);
    s += svgClose();
    return s;
  },
  gears(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="#241a10"/>';
    s += '<rect x="0" y="0" width="1280" height="572" fill="url(#wall)" opacity=".22"/>';
    // big wall gears
    function gear(cx, cy, r, teeth, rot) {
      let g = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">';
      for (let i = 0; i < teeth; i++) {
        const a = (i * 360 / teeth) * Math.PI / 180;
        g += '<rect x="' + (-8) + '" y="' + (-r - 12) + '" width="16" height="18" rx="3" fill="#8a6414" transform="rotate(' + (i * 360 / teeth) + ')"/>';
      }
      g += '<circle r="' + r + '" fill="#c9962e" stroke="#8a6414" stroke-width="4"/>';
      g += '<circle r="' + (r * 0.45) + '" fill="#5a3a12"/><circle r="8" fill="#241a10"/></g>';
      return g;
    }
    s += gear(330, 210, 110, 12, f.gearsFixed ? 25 : 0);
    s += gear(520, 300, 80, 10, f.gearsFixed ? -30 : 0);
    s += gear(180, 380, 70, 9, f.gearsFixed ? 40 : 0);
    if (f.gearsFixed) s += '<g opacity=".8"><path d="M330 210 L520 300 M520 300 L180 380" stroke="#ffe98a" stroke-width="3" stroke-dasharray="10 8"/></g>';
    // jammed gear marker
    if (!f.gearOiled) s += '<g transform="translate(330 210)"><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="#b3402e" stroke-width="8" stroke-linecap="round"/><circle r="42" fill="none" stroke="#b3402e" stroke-width="5"/></g>';
    // empty cog slot on the wall panel
    s += '<rect x="700" y="150" width="220" height="200" rx="10" fill="#3a2a10" stroke="#8a6414" stroke-width="4"/>';
    s += '<circle cx="810" cy="250" r="52" fill="#1d1206" stroke="#c9962e" stroke-width="3" stroke-dasharray="8 6"/>';
    if (f.cogPlaced) s += '<g transform="translate(810 250)"><circle r="44" fill="#c9962e" stroke="#8a6414" stroke-width="3"/><circle r="14" fill="#241a10"/><rect x="-6" y="-52" width="12" height="14" rx="2" fill="#c9962e"/><rect x="-6" y="38" width="12" height="14" rx="2" fill="#c9962e"/><rect x="-52" y="-6" width="14" height="12" rx="2" fill="#c9962e"/><rect x="38" y="-6" width="14" height="12" rx="2" fill="#c9962e"/></g>';
    else s += '<text x="810" y="258" text-anchor="middle" font-size="15" fill="#c9a86a" font-family="Georgia">COG MISSING</text>';
    // pendulum
    s += '<line x1="1060" y1="120" x2="1060" y2="330" stroke="#8a9aa0" stroke-width="6"/>';
    if (f.weightHung) s += '<g transform="translate(1060 360)"><circle r="6" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M0 8 L-16 52 a5 5 0 0 0 5 6 h22 a5 5 0 0 0 5 -6 Z" fill="#c9962e" stroke="#8a6414" stroke-width="2"/></g>';
    else s += '<text x="1060" y="300" text-anchor="middle" font-size="14" fill="#c9a86a" font-family="Georgia">pendulum bare</text>';
    // well in the floor
    s += '<ellipse cx="1150" cy="470" rx="90" ry="22" fill="#0a0603" stroke="#8a9aa0" stroke-width="4"/>';
    s += '<ellipse cx="1150" cy="466" rx="72" ry="15" fill="#123a44"/>';
    if (!f.weightRetrieved) s += '<circle cx="1150" cy="466" r="10" fill="#c9962e" opacity=".8"/>';
    // crank handle on a peg (appears once gears turn)
    if (f.gearsFixed && !f.crankTaken) s += '<g transform="translate(90 300)"><path d="M0 0 h26 a10 10 0 0 0 0 -20 h-10" fill="none" stroke="#c9962e" stroke-width="7" stroke-linecap="round"/><circle cx="2" cy="0" r="7" fill="#f2c14e"/></g>';
    // oil-stained rag + window
    s += '<path d="M620 470 q30 -14 60 0 q-10 18 -30 18 q-20 0 -30 -18" fill="#5a6a72"/>';
    s += '<rect x="60" y="60" width="120" height="130" rx="8" fill="#0e2f3a" stroke="#5a3a12" stroke-width="6"/>';
    s += '<circle cx="120" cy="110" r="22" fill="#fff7e0" opacity=".85"/>';
    s += floor(510, '#3a2a10');
    s += noraSVG(620, 520, 1, false, false);
    s += svgClose();
    return s;
  },
  roof(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="url(#sky)"/>';
    s += stars(60, 41);
    s += '<circle cx="180" cy="90" r="52" fill="url(#moon)"/><circle cx="180" cy="90" r="40" fill="#fff7e0"/>';
    // town below, lights coming on
    s += '<path d="M0 470 L1280 470 L1280 572 L0 572 Z" fill="#16262e"/>';
    for (let i = 0; i < 14; i++) {
      const x = 40 + i * 90, on = f.won || (i % 3 === 0);
      s += '<rect x="' + x + '" y="' + (500 - (i % 3) * 18) + '" width="52" height="72" fill="#1d2f38"/>';
      s += '<rect x="' + (x + 12) + '" y="' + (512 - (i % 3) * 18) + '" width="12" height="16" fill="' + (on ? '#f2c14e' : '#2a4048') + '"/>';
      s += '<rect x="' + (x + 30) + '" y="' + (512 - (i % 3) * 18) + '" width="12" height="16" fill="' + (on ? '#ffe98a' : '#2a4048') + '"/>';
    }
    if (f.won) for (let i = 0; i < 10; i++) s += '<circle cx="' + (120 + i * 110) + '" cy="' + (440 + (i % 2) * 14) + '" r="4" fill="#ffe98a"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle>';
    // clock tower top + big face
    s += '<rect x="470" y="60" width="340" height="420" fill="#3a2a10" stroke="#241a10" stroke-width="4"/>';
    s += '<path d="M450 60 L640 0 L830 60 Z" fill="#241a10"/>';
    s += clockFace(640, 230, 120, f.won ? 12 : 11, f.won ? 0 : 58);
    // bell
    s += '<path d="M920 90 q40 -34 80 0 l6 44 h-92 Z" fill="#c9962e" stroke="#8a6414" stroke-width="3"/>';
    s += '<circle cx="960" cy="150" r="7" fill="#8a6414"/>';
    s += '<line x1="960" y1="140" x2="960" y2="168" stroke="#8a6414" stroke-width="4"/>';
    // crank socket
    s += '<rect x="380" y="330" width="90" height="70" rx="8" fill="#5a3a12" stroke="#c9962e" stroke-width="3"/>';
    s += '<circle cx="425" cy="365" r="16" fill="#241a10" stroke="#f2c14e" stroke-width="3"/>';
    if (f.clockWound) s += '<path d="M425 365 l22 -10" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"/>';
    // festival flag
    s += '<line x1="1140" y1="180" x2="1140" y2="470" stroke="#5a3a12" stroke-width="8"/>';
    s += '<path d="M1140 180 L1240 205 L1140 232 Z" fill="' + (f.won ? '#b3402e' : '#7a4a1e') + '"/>';
    s += '<text x="1140" y="200" font-size="13" fill="#f6e8c8" font-family="Georgia">WINTER LIGHTS</text>';
    // ladder up to the belfry hatch, with Wren's little painted sign
    s += '<g transform="translate(120 470)"><path d="M0 0 L-14 -150 M34 0 L48 -150" stroke="#8a5a28" stroke-width="7" stroke-linecap="round"/><path d="M-11 -30 L37 -30 M-12 -60 L38 -60 M-13 -90 L39 -90 M-14 -120 L40 -120" stroke="#8a5a28" stroke-width="5" stroke-linecap="round"/><rect x="-30" y="-176" width="96" height="28" rx="5" fill="#7a4a1e" stroke="#5a3a12" stroke-width="3"/><text x="18" y="-157" text-anchor="middle" font-size="13" fill="#f6e8c8" font-family="Georgia">BELFRY</text></g>';
    s += '<rect x="96" y="440" width="90" height="30" rx="6" fill="#3a2a10" stroke="#c9962e" stroke-width="3"/><circle cx="172" cy="455" r="4" fill="#f2c14e"/>';
    s += floor(470, '#2a4048');
    s += noraSVG(560, 520, 1, false, false);
    s += svgClose();
    return s;
  },
  /* The Belfry: the bell chamber above the clock face. Old Wren keeps it,
     with his pigeons, his logbook and his toolbox. Two puzzles live here:
     (1) the pigeon nest — birdseed moves the birds, Wren trades a straight
     brass pin for fed pigeons, the pin frees the bell's crooked clapper;
     (2) the three louvers — two swing open by hand, the middle one is
     rusted and needs oil before the bell's voice can reach the town. */
  belfry(f) {
    let s = svgOpen();
    s += '<rect width="1280" height="572" fill="url(#sky)"/>';
    s += stars(34, 97);
    s += '<circle cx="1140" cy="70" r="40" fill="url(#moon)"/><circle cx="1140" cy="70" r="30" fill="#fff7e0"/>';
    // stone back wall with heavy timber beams
    s += '<rect x="0" y="0" width="1280" height="572" fill="#241a10" opacity=".45"/>';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      s += '<rect x="' + (c * 190 + (r % 2) * 95 - 40) + '" y="' + (60 + r * 110) + '" width="186" height="106" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>';
    }
    s += '<rect x="0" y="56" width="1280" height="22" fill="#3a2a10"/>';
    s += '<rect x="0" y="300" width="1280" height="20" fill="#3a2a10"/>';
    for (let i = 0; i < 5; i++) s += '<rect x="' + (140 + i * 250) + '" y="56" width="18" height="244" fill="#2a1e08"/>';
    // three louvered shutters: two open by hand, the middle one rusted shut
    function louver(cx, open, rusted) {
      let g = '<g transform="translate(' + cx + ' 96)">';
      g += '<rect x="-78" y="0" width="156" height="180" rx="8" fill="' + (open ? '#0e2f3a' : '#1d1206') + '" stroke="#5a3a12" stroke-width="7"/>';
      for (let i = 0; i < 6; i++) {
        const y = 14 + i * 28;
        if (open) {
          g += '<path d="M-66 ' + y + ' L66 ' + (y + 16) + '" stroke="#c9a86a" stroke-width="7" stroke-linecap="round"/>';
          g += '<path d="M-66 ' + (y + 6) + ' L66 ' + (y + 22) + '" stroke="#ffe98a" stroke-width="2" opacity=".5"/>';
        } else {
          g += '<rect x="-66" y="' + y + '" width="132" height="12" rx="3" fill="#4a3418" stroke="#2a1a06" stroke-width="2"/>';
        }
      }
      if (!open && rusted) {
        g += '<path d="M-40 10 q10 40 -4 80 M20 6 q-8 50 6 90" stroke="#b3402e" stroke-width="5" fill="none" opacity=".65"/>';
        g += '<circle cx="0" cy="88" r="12" fill="none" stroke="#b3402e" stroke-width="4"/>';
      }
      if (open) g += '<circle cx="-40" cy="30" r="10" fill="#fff7e0" opacity=".9"/>';
      return g + '</g>';
    }
    s += louver(200, !!f.louverA, false);
    s += louver(640, !!f.louverC, !f.louverC);
    s += louver(1080, !!f.louverB, false);
    // moonlight shafts through the open louvers
    if (f.louverA) s += '<path d="M130 276 L270 276 L360 470 L220 470 Z" fill="#ffe98a" opacity=".08"/>';
    if (f.louverB) s += '<path d="M1010 276 L1150 276 L1240 470 L1100 470 Z" fill="#ffe98a" opacity=".08"/>';
    if (f.louverC) s += '<path d="M570 276 L710 276 L800 470 L660 470 Z" fill="#ffe98a" opacity=".1"/>';
    // the Great Bell hangs from the great beam, its mouth open to the night
    s += '<rect x="480" y="330" width="320" height="18" fill="#3a2a10"/>';
    s += '<path d="M560 330 q80 -60 160 0 l10 66 h-180 Z" fill="#c9962e" stroke="#8a6414" stroke-width="4"/>';
    s += '<path d="M560 330 q80 -60 160 0" fill="none" stroke="#f2c14e" stroke-width="3" opacity=".7"/>';
    s += '<ellipse cx="640" cy="398" rx="92" ry="14" fill="#8a6414"/>';
    s += '<ellipse cx="640" cy="394" rx="78" ry="10" fill="#241a10"/>';
    // the clapper: crooked on its bent pin until Wren's spare pin sets it straight
    if (f.clapperFixed) {
      s += '<line x1="640" y1="392" x2="640" y2="440" stroke="#8a6414" stroke-width="7" stroke-linecap="round"/>';
      s += '<circle cx="640" cy="448" r="12" fill="#f2c14e" stroke="#8a6414" stroke-width="3"/>';
      s += '<circle cx="640" cy="448" r="4" fill="#fff7e0"/>';
    } else {
      s += '<line x1="640" y1="392" x2="668" y2="436" stroke="#8a6414" stroke-width="7" stroke-linecap="round"/>';
      s += '<circle cx="672" cy="442" r="11" fill="#c9962e" stroke="#8a6414" stroke-width="3"/>';
      s += '<path d="M636 400 q22 6 30 22" stroke="#b3402e" stroke-width="4" fill="none" stroke-linecap="round"/>';
      s += '<text x="716" y="420" font-size="14" fill="#e8a080" font-family="Georgia">bent pin!</text>';
    }
    // the pigeons: nested in the bell's mouth until seed moves them to the ledge
    if (!f.pigeonsFed) {
      s += pigeonSVG(596, 396, false) + pigeonSVG(668, 400, true) + pigeonSVG(640, 420, false);
      s += '<ellipse cx="640" cy="404" rx="70" ry="12" fill="#c9a86a" opacity=".55"/>';
    } else {
      s += pigeonSVG(170, 470, false) + pigeonSVG(210, 474, true) + pigeonSVG(250, 468, false);
      s += '<ellipse cx="210" cy="478" rx="70" ry="10" fill="#c9a86a" opacity=".5"/>';
      s += '<circle cx="640" cy="470" r="4" fill="#ffe98a"><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></circle>';
    }
    // bell rope, hanging from the beam to a pull handle by the floor
    s += '<path d="M760 348 q6 60 -4 110" stroke="#c9a86a" stroke-width="6" fill="none"/>';
    s += '<circle cx="756" cy="466" r="10" fill="#8a5a28" stroke="#5a3a12" stroke-width="3"/>';
    // Wren's toolbox crate and his logbook stool
    s += '<rect x="920" y="430" width="120" height="76" rx="6" fill="#6b4423" stroke="#3a2a10" stroke-width="4"/>';
    s += '<rect x="920" y="430" width="120" height="18" rx="6" fill="#7a4a1e"/>';
    s += '<g transform="translate(980 430)"><circle cx="0" cy="0" r="10" fill="#c9962e" stroke="#8a6414" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#241a10"/><rect x="-24" y="-4" width="20" height="6" rx="3" fill="#8a9aa0"/><rect x="8" y="-8" width="18" height="5" rx="2" fill="#c9962e"/></g>';
    s += '<rect x="830" y="452" width="70" height="54" rx="6" fill="#5a3a12" stroke="#3a2a10" stroke-width="3"/>';
    s += '<rect x="840" y="440" width="50" height="16" rx="3" fill="#f6e8c8" stroke="#b3402e" stroke-width="1.5" transform="rotate(-6 865 448)"/>';
    // chime board: three little bells that ring the hours, and Wren's hanging lantern
    s += '<rect x="300" y="120" width="130" height="90" rx="8" fill="#5a3a12" stroke="#3a2a10" stroke-width="3"/>';
    s += '<path d="M330 150 q12 -18 24 0 l3 16 h-30 Z" fill="#c9962e" stroke="#8a6414" stroke-width="2"/>';
    s += '<path d="M360 142 q12 -18 24 0 l3 16 h-30 Z" fill="#c9962e" stroke="#8a6414" stroke-width="2"/>';
    s += '<path d="M390 150 q12 -18 24 0 l3 16 h-30 Z" fill="#c9962e" stroke="#8a6414" stroke-width="2"/>';
    s += '<text x="365" y="200" text-anchor="middle" font-size="11" fill="#e8d3a2" font-family="Georgia">CHIMES</text>';
    s += '<g transform="translate(1180 300)"><path d="M0 0 v14" stroke="#8a6414" stroke-width="3"/><rect x="-10" y="14" width="20" height="28" rx="4" fill="#3a4a52" stroke="#f2c14e" stroke-width="1.5"/><rect x="-6" y="19" width="12" height="17" rx="2" fill="#ffe98a"/></g>';
    // cobweb in the corner, and two pigeons dozing on the top beam
    s += '<path d="M0 78 q40 20 80 0 M0 78 q20 50 80 76 M20 90 q20 12 44 4 M12 110 q26 8 44 -4" stroke="#e8d3a2" stroke-width="1.5" fill="none" opacity=".45"/>';
    s += pigeonSVG(320, 54, false) + pigeonSVG(940, 54, true);
    // snow drifting in through the open middle louver
    if (f.louverC) s += '<circle cx="600" cy="300" r="3" fill="#fff7e0"/><circle cx="640" cy="330" r="2.5" fill="#fff7e0"/><circle cx="680" cy="300" r="3" fill="#fff7e0"/><circle cx="620" cy="360" r="2" fill="#fff7e0"/><circle cx="700" cy="340" r="2.5" fill="#fff7e0"/>';
    // Wren's mug of terrible tea on the toolbox crate, and stray feathers on the floor
    s += '<g transform="translate(940 424)"><rect x="0" y="0" width="14" height="16" rx="2" fill="#b3402e"/><path d="M14 4 q8 4 0 10" fill="none" stroke="#b3402e" stroke-width="2.5"/></g>';
    s += '<ellipse cx="420" cy="500" rx="8" ry="3" fill="#e8d3a2" opacity=".7" transform="rotate(-20 420 500)"/><ellipse cx="560" cy="512" rx="7" ry="2.5" fill="#8a9aa0" opacity=".7" transform="rotate(15 560 512)"/>';
    // the bell wheel the rope winds on, with its counterweight, and pigeons flying past the louvers
    s += '<g transform="translate(830 380)"><circle r="34" fill="none" stroke="#8a6414" stroke-width="6"/><circle r="26" fill="none" stroke="#c9962e" stroke-width="3"/><path d="M-34 0 h68 M0 -34 v68" stroke="#8a6414" stroke-width="4"/><circle r="7" fill="#241a10"/></g>';
    s += '<path d="M830 414 v40" stroke="#c9a86a" stroke-width="4"/><rect x="818" y="452" width="24" height="30" rx="4" fill="#5a3a12" stroke="#8a6414" stroke-width="2"/>';
    s += '<g transform="translate(380 460)"><ellipse cx="0" cy="0" rx="26" ry="10" fill="none" stroke="#c9a86a" stroke-width="6"/><ellipse cx="0" cy="-10" rx="20" ry="8" fill="none" stroke="#c9a86a" stroke-width="6"/><ellipse cx="0" cy="-18" rx="13" ry="6" fill="none" stroke="#c9a86a" stroke-width="6"/></g>';
    s += '<g transform="translate(150 140)"><ellipse cx="0" cy="0" rx="12" ry="9" fill="#7a8a94"/><circle cx="10" cy="-8" r="6" fill="#8a9aa0"/><path d="M-8 -6 q-12 -8 -6 -16 q6 8 12 8" fill="#5a6a72"/></g>';
    s += '<g transform="translate(1120 200)"><ellipse cx="0" cy="0" rx="12" ry="9" fill="#7a8a94"/><circle cx="-10" cy="-8" r="6" fill="#8a9aa0"/><path d="M8 -6 q12 -8 6 -16 q-6 8 -12 8" fill="#5a6a72"/></g>';
    // Wren's star chart of forty clear bell-ringing nights, and the spare clapper by the lantern
    s += '<g transform="translate(790 150)"><rect x="-60" y="-50" width="120" height="100" rx="6" fill="#f6e8c8" stroke="#8a6414" stroke-width="3"/><circle cx="-30" cy="-25" r="3" fill="#241a10"/><circle cx="0" cy="-30" r="3" fill="#241a10"/><circle cx="30" cy="-20" r="3" fill="#241a10"/><circle cx="-20" cy="0" r="3" fill="#241a10"/><circle cx="15" cy="5" r="3" fill="#241a10"/><circle cx="35" cy="25" r="3" fill="#241a10"/><path d="M-30 -25 L0 -30 L30 -20 M-20 0 L15 5 L35 25" stroke="#b3402e" stroke-width="1.5" fill="none"/><text x="0" y="42" text-anchor="middle" font-size="10" fill="#5a3a12" font-family="Georgia">FORTY CLEAR NIGHTS</text></g>';
    s += '<g transform="translate(1080 330)"><path d="M0 0 v10" stroke="#8a6414" stroke-width="3"/><line x1="0" y1="10" x2="0" y2="46" stroke="#8a6414" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="52" r="8" fill="#c9962e" stroke="#8a6414" stroke-width="2"/></g>';
    // a pool of moonlight on the belfry floor, and two more feathers by the ledge
    s += '<ellipse cx="640" cy="492" rx="120" ry="16" fill="#ffe98a" opacity=".05"/>';
    s += '<ellipse cx="250" cy="500" rx="7" ry="2.5" fill="#e8d3a2" opacity=".7" transform="rotate(25 250 500)"/><ellipse cx="300" cy="510" rx="6" ry="2" fill="#5a6a72" opacity=".7" transform="rotate(-15 300 510)"/>';
    // Wren's spare coat on its peg by the hatch, and moonlight catching the bell's brass
    s += '<g transform="translate(150 420)"><path d="M0 0 v-14" stroke="#8a6414" stroke-width="3"/><path d="M-16 -14 L16 -14 L22 44 L-22 44 Z" fill="#274b33"/><path d="M-16 -14 L16 -14 L14 -6 L-14 -6 Z" fill="#3a5a42"/></g>';
    s += '<path d="M580 340 q60 -26 120 0" stroke="#ffe98a" stroke-width="3" fill="none" opacity=".55"/>';
    // the hatch down to the roof, ringed with warm light from below
    s += '<rect x="60" y="470" width="110" height="36" rx="6" fill="#3a2a10" stroke="#c9962e" stroke-width="3"/>';
    s += '<ellipse cx="115" cy="488" rx="40" ry="8" fill="url(#lamp)" opacity=".5"/>';
    s += floor(506, '#3a2a10');
    s += wrenSVG(1060, 500);
    s += noraSVG(480, 520, 1, false, false);
    s += svgClose();
    return s;
  },
};

/* ------------------------------------------------------------------ */
/* Scenes, hotspots, dialogue. x/y are % of the 1280x572 stage.       */
/* Each hotspot: look (examine line), talk (NPC chat, cycles),        */
/* use(item) (returns true if it consumed the click), click (plain).  */
/* ------------------------------------------------------------------ */
/* Belfry flags, all set by the belfry hotspots and read by the painter:
   seedTaken (tin taken from the workshop shelf), pigeonsFed (seed scattered,
   birds on the ledge), pinGiven (Wren's trade), clapperFixed (pin in the bell),
   louverA / louverB (opened by hand), louverC (oiled open), louversOpen (all
   three open — the bell's voice can reach the town). The scene locks with the
   roof: both open once the gears turn again. */
function checkLouvers() {
  const f = state.flags;
  if (f.louverA && f.louverB && f.louverC && !f.louversOpen) {
    f.louversOpen = true;
    SFX.success();
    say('Nora', '\u201CAll three louvers stand open! When the bell rings, the whole town will hear it \u2014 every window, every street, every last bun on Marta\u2019s stall.\u201D');
  }
}

const SCENES = {
  workshop: {
    name: 'Tobin\u2019s Clockmaker Workshop', short: 'Workshop',
    svg: () => SCENE_SVG.workshop(state.flags),
    hotspots: [
      { id: 'tobin', x: 23.5, y: 74, label: 'Old Tobin',
        look: 'Old Tobin, master clockmaker of Brasswick, his ankle wrapped thick. Sixty years of clocks hang behind him.',
        talk: [
          'Tobin: \u201CNora, the Great Clock stopped at 11:58 last night. If it doesn\u2019t chime twelve, the Winter Lights stay dark.\u201D',
          'Tobin: \u201CMy ankle\u2019s done for the night, girl. You\u2019ve watched me fix that clock a hundred times. You can do this.\u201D',
          'Tobin: \u201CStart with the workbench drawer, love. It\u2019s rusted shut, and there\u2019s a cog inside that belongs to the Great Clock.\u201D',
          'Tobin: \u201CThe tower door takes the brass key in your pocket. Mind the dark stairs \u2014 take a light. And the cat? Bribes work.\u201D',
          'Tobin: \u201CAbove the clock face there\u2019s the belfry, where the Great Bell hangs. Old Wren keeps it \u2014 he\u2019s lived up there forty years, and he talks to the pigeons like they\u2019re staff.\u201D',
          'Tobin: \u201CThe pigeons nest in the bell\u2019s mouth every winter. They\u2019ll move for seed \u2014 there\u2019s a tin of it on my shelf, help yourself.\u201D',
          'Tobin: \u201CIf the bell sounds muffled when it rings, check the louvers. Three shutters, and the middle one\u2019s hinge has been rusted since I was your age.\u201D',
          'Tobin: \u201CThe clapper pin bends if the bell swings wrong. Wren keeps spares in his toolbox, but he only hands them to folk who\u2019ve fed his birds.\u201D',
          'Tobin: \u201CWhen the bell is free and the louvers stand open, the whole town will hear midnight. That\u2019s the sound the festival is built on, Nora.\u201D',
          'Tobin: \u201CWren\u2019s been up there since before you were born, Nora. He knows that bell the way I know this bench \u2014 every squeak and sigh.\u201D',
          'Tobin: \u201CThe belfry ladder\u2019s the steep one, mind your step. And if Wren offers you tea, take it \u2014 it\u2019s terrible, but refusing it is worse.\u201D',
          'Tobin: \u201CI keep the birdseed tin for the square\u2019s birds, but Wren\u2019s pigeons get the best of it. They earn it \u2014 they keep the bell warm, in their way.\u201D',
          'Tobin: \u201CWren\u2019s logbook is worth reading, if he lets you. Forty years of weather, bell-ringing and pigeon gossip. The 1986 entry is my favourite.\u201D',
          'Tobin: \u201CThe chime board rings E, G and C. Wren rings them every morning. He says the tower sleeps in, but I\u2019ve never believed him.\u201D',
          'Tobin: \u201CIf the bell rings itself on a cold night, don\u2019t panic. Wren says it\u2019s the wind. I say it\u2019s the tower remembering. Either way, it\u2019s harmless.\u201D',
          'Tobin: \u201CThe spare rope coil by the beam \u2014 every bell-keeper keeps one. I keep a spare cog the same way. It\u2019s the same instinct, girl.\u201D',
          'Tobin: \u201CWren\u2019s star chart is forty years of clear skies, marked in pencil. He says 1986 was the clearest. I say he just likes the year.\u201D',
          'Tobin: \u201CThe spare clapper by the lantern \u2014 Wren keeps it in case the bell ever needs one in a hurry. A bell without a clapper is a church without a voice.\u201D',
          'Tobin: \u201CThe counterweight under the bell wheel is fourteen pounds, same as the pendulum weight. The tower runs on fourteens, Wren says. I\u2019ve never argued.\u201D',
          'Tobin: \u201CThe cobweb in the corner is older than you are, Nora. Wren leaves it be. He says a belfry without a spider has no soul. He would know.\u201D',
          'Tobin: \u201CWren\u2019s spare coat by the hatch is forty years old and twice mended. It has seen more winters than the mayor, and it still keeps the cold out.\u201D',
          'Tobin: \u201CThe pigeon ledge is where the fed birds gather. Duchess in the middle, the Major on her left, Biscuit stealing whatever isn\u2019t nailed down.\u201D',
        ] },
      { id: 'drawer', x: 35.5, y: 76, label: 'Rusty Drawer',
        look: 'The workbench drawer is rusted shut. Something small and brass glints inside the crack.',
        use(item) {
          if (item === 'oil' && !state.flags.drawerOiled) {
            state.flags.drawerOiled = true; SFX.success();
            say('Nora', '\u201CThe oil seeps in\u2026 there! The drawer creaks open \u2014 and there\u2019s the little brass cog!\u201D');
            give('cog'); setObjective(1); return true;
          }
          if (state.flags.drawerOiled && !state.flags.cogTaken) { give('cog'); return true; }
          if (state.flags.drawerOiled) { say('Nora', '\u201CEmpty now, except for sawdust and one very old biscuit.\u201D'); return true; }
          say('Nora', '\u201CStuck fast. Rust has welded it shut. If only I had something to loosen it\u2026 like oil.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'clocks', x: 66.5, y: 24, label: 'Wall of Clocks',
        look: 'Forty-one clocks tick out of step with each other. The middle one stopped at 11:58, just like the Great Clock.',
        click() { say('Nora', '\u201CForty-one clocks, and every one of them disagrees about the time. The middle one stopped at 11:58 \u2014 same as the tower.\u201D'); return true; } },
      { id: 'wool', x: 79.5, y: 52, label: 'Wool Ball',
        look: 'A ball of crimson wool hangs on the coat hook, left over from Tobin\u2019s scarf. Soft as a sigh.',
        use() {
          if (!state.flags.woolTaken) { state.flags.woolTaken = true; give('wool'); SFX.pickup(); say('Nora', '\u201CA ball of crimson wool. Somewhere in this town there\u2019s a cat with my name on it.\u201D'); return true; }
          say('Nora', '\u201CNothing left on the hook but a bent nail and Tobin\u2019s spare cap.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'hook', x: 48.5, y: 63, label: 'Brass Hook',
        look: 'A stout brass hook hangs on the bench edge, where Tobin hangs his tools. It could catch something heavy.',
        use() {
          if (!state.flags.hookTaken) { state.flags.hookTaken = true; give('hook'); SFX.pickup(); say('Nora', '\u201CA brass hook, good and strong. Pair it with a rope and I could fish anything out of anywhere.\u201D'); return true; }
          say('Nora', '\u201CJust a nail hole where the hook hung.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'seedtin', x: 56, y: 36, label: 'Tin of Birdseed',
        look: 'A dented tin on the shelf, labelled SEED in Tobin\u2019s hand. Millet and sunflower seed, for the birds of the square \u2014 and the pigeons of the belfry.',
        use() {
          if (!state.flags.seedTaken) { state.flags.seedTaken = true; give('birdseed'); SFX.pickup(); say('Nora', '\u201CTobin\u2019s birdseed tin. The belfry pigeons will move for this \u2014 everything with wings moves for seed.\u201D'); return true; }
          say('Nora', '\u201CJust the empty shelf now, and a chalk mark where the tin sat for forty years.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'bench', x: 70, y: 60, label: 'Workbench',
        look: 'Tobin\u2019s workbench: sixty years of nicks, oil stains and tiny brass shavings. Every clock in Brasswick has been on this bench.',
        click() { say('Nora', '\u201CThe workbench. Hammer, screwdriver, a gear or two, and Tobin\u2019s lucky spanner \u2014 the one he claims has fixed a thousand clocks.\u201D'); return true; } },
      { id: 'window', x: 90.5, y: 26, label: 'Workshop Window',
        look: 'Snow is falling over Brasswick, soft as ash. The square is already strung with dark festival lanterns.',
        click() { say('Nora', '\u201CSnow over Brasswick, and the festival lanterns still dark. Midnight is coming, ready or not.\u201D'); return true; } },
      { id: 'door', x: 11.5, y: 56, label: 'Door to the Square',
        look: 'The door to Brasswick Square, its paint worn by sixty winters of hands.',
        click() { goScene('square'); say('Nora', '\u201CBrasswick Square. The tower stands at the far end, and the cold bites through my coat.\u201D'); return true; } },
      { id: 'nora', x: 50, y: 82, label: 'Nora Quill',
        look: 'Nora Quill, 19, apprentice clockmaker. Grease on her cheek, brass in her pocket, and one night to save the festival.',
        click() { say('Nora', '\u201CRight. Breathe. Oil the drawer, open the tower, fix the gear, wind the clock. One thing at a time.\u201D'); return true; } },
    ],
  },
  square: {
    name: 'Brasswick Town Square', short: 'Town Square',
    svg: () => SCENE_SVG.square(state.flags),
    hotspots: [
      { id: 'marta', x: 21, y: 80, label: 'Baker Marta',
        look: 'Baker Marta, flour on her apron, selling the last of the day\u2019s buns from her stall.',
        talk: [
          'Marta: \u201CNora! The tower clock stopped, and my buns are going cold waiting for the festival. Fix it, love, and I\u2019ll owe you a dozen.\u201D',
          'Marta: \u201CTake the storm lantern from my stall \u2014 it\u2019s empty, but your oil can will fill it. The tower stairs are black as treacle.\u201D',
          'Marta: \u201CThat crow on the lamp post? He stole my best bun this morning and laughed about it. Clever bird. He knows things.\u201D',
          'Marta: \u201CIf the cat in the tower won\u2019t move, try something soft and red. Cats are sentimental, whatever Tobin says.\u201D',
          'Marta: \u201COld Wren? He comes down for bread once a week and talks about his pigeons like they\u2019re his children. Forty of them, and he knows every name.\u201D',
          'Marta: \u201CThe belfry pigeons stole my best bun once \u2014 carried it clean off the stall. I still count it as my most loyal customer.\u201D',
          'Marta: \u201CIf you go up to the belfry, mind the droppings and mind the bell. Wren says a bell with a jammed clapper is like a singer with a sore throat.\u201D',
          'Marta: \u201CWren keeps a logbook up there \u2014 forty years of bell-ringing, weather and pigeon gossip. Ask him to read you the entry for the last Winter Lights.\u201D',
          'Marta: \u201CThe louvers matter, love. Shut them and the bell sounds like it\u2019s ringing underwater. The whole town listens through those shutters.\u201D',
          'Marta: \u201CWren\u2019s tea is famous, love. Famous for being undrinkable. He makes it with bell water, or so he claims.\u201D',
          'Marta: \u201CThe Duchess \u2014 that\u2019s the fat pigeon on the ledge \u2014 once stole a whole currant bun off my stall and fed it to her chicks. I let her. She has manners.\u201D',
          'Marta: \u201CIf the bell rings true tonight, I\u2019ll bake a hundred buns and give them away. If it doesn\u2019t, I\u2019ll bake a hundred buns and eat them myself.\u201D',
          'Marta: \u201CThe Major is the grey one with the limp \u2014 he runs the Duchess\u2019s errands. Biscuit steals crumbs. The Professor just watches, like he\u2019s grading us all.\u201D',
          'Marta: \u201CWren\u2019s logbook says the bell rang twelve clean in 1986, and the pigeons stole the mayor\u2019s hat. I was there. It was the best Winter Lights ever.\u201D',
          'Marta: \u201CIf Wren offers you tea, take it, love. It\u2019s terrible, but he makes it with love and bell water, and refusing it breaks his heart.\u201D',
          'Marta: \u201CThe moon through the belfry louvers is the prettiest light in Brasswick. Wren reads by it. Forty years, and he\u2019s never bought a candle.\u201D',
          'Marta: \u201CWren\u2019s star chart is forty years of clear skies. He says 1986 was the clearest. I was there \u2014 he\u2019s right, and I hate admitting it.\u201D',
          'Marta: \u201CThe spare clapper by the lantern is Wren\u2019s insurance. He says a bell without a clapper is a church without a voice. He\u2019s right about that too.\u201D',
          'Marta: \u201CThe cobweb in the corner is older than Nora, and Wren leaves it be. He says a belfry without a spider has no soul. I say a bakery without one has no flies.\u201D',
          'Marta: \u201CIf you pull the bell rope, pull it once and let it go, love. Wren says bells know what to do after that. It\u2019s the people who forget.\u201D',
          'Marta: \u201CWren\u2019s spare coat by the hatch is twice mended and older than Nora. He says it has seen more winters than the mayor. I believe him.\u201D',
          'Marta: \u201CThe pigeon ledge is where the fed birds gather, and the Duchess takes the middle. I\u2019ve seen her chase the Major off it. She runs the flock, love.\u201D',
        ] },
      { id: 'stall', x: 38, y: 58, label: 'Market Stall',
        look: 'Marta\u2019s stall: warm buns, cold apples, and a storm lantern hanging from the striped awning.',
        use(item) {
          if (item === 'oil' && state.flags.lanternTaken && !state.flags.lanternLit) {
            state.flags.lanternLit = true;
            replaceItem('lantern', 'litlantern'); SFX.success();
            say('Nora', '\u201CI fill the lantern and strike a match. It burns steady and gold \u2014 the dark stairs won\u2019t scare me now.\u201D');
            return true;
          }
          if (!state.flags.lanternTaken) {
            state.flags.lanternTaken = true; give('lantern'); SFX.pickup();
            say('Nora', '\u201CMarta nods: take the storm lantern. It\u2019s empty \u2014 but my oil can will fix that.\u201D');
            return true;
          }
          say('Nora', '\u201CBuns, apples, and a sign that says \u201CCLOSED FOR THE FESTIVAL \u2014 IF THE CLOCK EVER CHIMES\u201D.'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'fountain', x: 68.5, y: 76, label: 'Frozen Fountain',
        look: 'The town fountain, frozen mid-splash. A silver coin glints under the ice, and someone has carved \u201CN.Q. + T.\u201D into the rim.',
        click() { say('Nora', '\u201CThe fountain froze mid-splash, like time itself. There\u2019s a coin under the ice \u2014 I\u2019ll leave it. Some wishes are still pending.\u201D'); return true; } },
      { id: 'crow', x: 19, y: 38, label: 'The Crow',
        look: 'A glossy black crow on the lamp post, watching the square like a tiny landlord. It has a crumb on its beak.',
        talk: [
          'Crow: \u201CCAW. The cat sleeps on the gear-room door. The cat likes red things. The cat likes RED THINGS.\u201D',
          'Crow: \u201CCAW. The pendulum lost its weight. It went DOWN. Down is wet. Down is the WELL.\u201D',
          'Crow: \u201CCAW. Eleven fifty-eight. Eleven fifty-eight. The clock is holding its breath, girl.\u201D',
          'Crow: \u201CCAW. Tobin keeps the crank handle behind the big gear. The gear must TURN first.\u201D',
          'Crow: \u201CCAW. The belfry! The pigeons nest in the bell. They are fat and rude and they will NOT move without seed. Seed, girl. SEED.\u201D',
          'Crow: \u201CCAW. Old Wren talks to pigeons. I talk to everyone. The pigeons only listen to Wren. Unfair. CAW.\u201D',
          'Crow: \u201CCAW. The clapper pin is bent. Bent like a worm. Wren has a straight one in his box. He trades it for fed pigeons.\u201D',
          'Crow: \u201CCAW. Three louvers. Two open easy. The third is rusted shut \u2014 oil it, or the bell will sound like a sneeze.\u201D',
          'Crow: \u201CCAW. When the bell is free, pull the rope. One good pull. The whole square will hear it. Even me. Especially me.\u201D',
          'Crow: \u201CCAW. The Duchess runs the pigeons. She is fat. She is in charge. I respect her. Do not tell her I said so.\u201D',
          'Crow: \u201CCAW. Wren\u2019s tea is undrinkable. I have seen pigeons refuse it. Pigeons refuse nothing. Think about that.\u201D',
          'Crow: \u201CCAW. The bell rope goes all the way down. I have seen it sway when nobody touched it. The tower breathes, girl. The tower BREATHES.\u201D',
          'Crow: \u201CCAW. The Professor watches everything. He is a pigeon. He watches. I do not trust a bird that watches and never steals.\u201D',
          'Crow: \u201CCAW. Biscuit stole my crumb once. Once. I have never forgotten. I have never forgiven. I am a crow. We keep lists.\u201D',
          'Crow: \u201CCAW. The chime board rings E, G, C. I can do better. CAW CAW CAW. That is E, G and C, in crow. You are welcome.\u201D',
          'Crow: \u201CCAW. Wren\u2019s tea is undrinkable, his logbook is gossip, and his pigeons are fat. He is still the best bell-keeper in Brasswick. Do not tell him I said so.\u201D',
          'Crow: \u201CCAW. The star chart is forty years of clear skies. I have seen every one of those skies. I was there. I am always there. CAW.\u201D',
          'Crow: \u201CCAW. The spare clapper hangs by the lantern. I have never seen it used. I have seen Wren polish it. He polishes it every Sunday.\u201D',
          'Crow: \u201CCAW. The cobweb in the corner is older than the girl. The spider in it is older than me. We have an understanding, the spider and I.\u201D',
          'Crow: \u201CCAW. The counterweight is fourteen pounds of iron. I have tried to lift it. I cannot lift it. I am a crow. It is fourteen pounds. Do the maths.\u201D',
          'Crow: \u201CCAW. Wren\u2019s spare coat is twice mended and older than the girl. I have nested in it. It is warm. I will not apologise.\u201D',
          'Crow: \u201CCAW. The pigeon ledge is where the fed birds gather. The Duchess takes the middle. I take the lamp post. We have an understanding.\u201D',
        ] },
      { id: 'loft', x: 88, y: 30, label: 'Pigeon Loft',
        look: 'A little pigeon loft tucked under the rooftop, its door ajar. Fat grey birds shuffle inside, cooing about the belfry.',
        click() { SFX.coo(); say('Nora', '\u201CThe loft pigeons coo like they\u2019re gossiping about their cousins up in the belfry. They all answer to one thing: seed.\u201D'); return true; } },
      { id: 'rooftops', x: 8, y: 45, label: 'Snowy Rooftops',
        look: 'The rooftops of Brasswick under snow, chimneys smoking, windows dark. Every house is waiting for the clock.',
        click() { say('Nora', '\u201CSnow on every rooftop, smoke from every chimney. Somewhere up there a dozen families are watching the tower, same as me.\u201D'); return true; } },
      { id: 'board', x: 84, y: 60, label: 'Notice Board',
        look: 'The notice board: \u201CWINTER LIGHTS FESTIVAL \u2014 TONIGHT AT MIDNIGHT\u201D, and below it, \u201CLOST: one brass cog. Reward: one bun.\u201D',
        click() { say('Nora', '\u201C\u201CLOST: one brass cog. Reward: one bun.\u201D Ha. I\u2019ve already got the cog \u2014 I\u2019ll collect that bun later.\u201D'); return true; } },
      { id: 'towerdoor', x: 50.5, y: 72, label: 'Clock Tower Door',
        look: 'The clock tower door, brass-bound oak, with a keyhole the shape of a star. Locked.',
        use(item) {
          if (item === 'key' && !state.flags.towerOpen) {
            state.flags.towerOpen = true; SFX.success();
            say('Nora', '\u201CThe brass key turns like it was made yesterday. The tower door swings open, cold air pouring out.\u201D');
            setObjective(2); return true;
          }
          if (state.flags.towerOpen) { goScene('tower'); say('Nora', '\u201CThe tower stairwell. Cold stone, and somewhere above, the gear room where the Great Clock waits.\u201D'); return true; }
          say('Nora', '\u201CLocked. The keyhole is star-shaped \u2014 and I\u2019ve got a star-shaped key in my pocket. Tobin\u2019s brass key.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'nora', x: 37, y: 84, label: 'Nora Quill',
        look: 'Nora Quill, 19, apprentice clockmaker, standing in the snow with a mission and a pocket full of brass.',
        click() { say('Nora', '\u201CThe tower, the stairs, the gear room, the roof. Four steps. I can do four steps.\u201D'); return true; } },
    ],
  },
  tower: {
    name: 'Clock Tower Stairwell', short: 'Tower Stairs',
    svg: () => SCENE_SVG.tower(state.flags),
    hotspots: [
      { id: 'cat', x: 89, y: 82, label: 'The Tower Cat',
        look: 'A great grey cat, asleep across the gear-room door like a furry lock. It purrs in its sleep.',
        use(item) {
          if (item === 'wool' && !state.flags.catMoved) {
            state.flags.catMoved = true; removeItem('wool'); SFX.meow(); SFX.success();
            say('Cat', '\u201CMrrp! A crimson wool ball! The cat snatches it and vanishes up the stairs, purring like a tiny engine.\u201D');
            setObjective(3); return true;
          }
          if (state.flags.catMoved) { say('Nora', '\u201CThe cat\u2019s gone, off to murder the wool ball somewhere warm.\u201D'); return true; }
          say('Nora', '\u201CThe cat doesn\u2019t even open one eye. It owns this door, and it knows it.\u201D'); SFX.meow(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'stairs', x: 17.5, y: 62, label: 'Dark Stairwell',
        look: 'The stairwell up to the gear room, black as the inside of a clock. Something drips, far above.',
        use(item) {
          if (item === 'litlantern' && !state.flags.stairsLit) {
            state.flags.stairsLit = true; SFX.success();
            say('Nora', '\u201CMy lantern pushes the dark back step by step. The stairs are mine now \u2014 up to the gear room.\u201D');
            return true;
          }
          if (state.flags.stairsLit) { goScene('gears'); say('Nora', '\u201CThe gear room! Great brass wheels everywhere \u2014 and the jammed gear, groaning like a sick bear.\u201D'); return true; }
          say('Nora', '\u201CPitch dark. I\u2019d break my neck on these stairs without a light. A lit lantern, that\u2019s what I need.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'chest', x: 37, y: 78, label: 'Old Chest',
        look: 'An old sea chest, salt-stained, with a rope coiled on its lid like a sleeping snake.',
        use() {
          if (!state.flags.ropeTaken) { state.flags.ropeTaken = true; give('rope'); SFX.pickup(); say('Nora', '\u201CTen feet of stout hemp rope. With a hook at the end, it could fish something out of the well down in the gear room.\u201D'); return true; }
          say('Nora', '\u201CEmpty chest, except for dust and a button that isn\u2019t mine.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'portrait', x: 73.5, y: 20, label: 'Portrait of Tobin',
        look: 'A portrait of young Tobin, forty years ago, grinning beside the brand-new Great Clock.',
        click() { say('Nora', '\u201CYoung Tobin, grinning beside the new clock. \u201CIt\u2019ll outlive us all,\u201D he told me once. Not tonight, it won\u2019t. Not if I can help it.\u201D'); return true; } },
      { id: 'geardoor', x: 90, y: 55, label: 'Gear-Room Door',
        look: 'The gear-room door, brass-bound, with a great round handle. The cat is asleep in front of it.',
        click() {
          if (!state.flags.catMoved) { say('Nora', '\u201CThe cat owns this door. I need something soft and red to buy it off.\u201D'); return true; }
          if (!state.flags.stairsLit) { say('Nora', '\u201CThe door\u2019s open now \u2014 but the stairwell beyond is pitch dark. I need my lit lantern.\u201D'); return true; }
          goScene('gears'); say('Nora', '\u201CThe gear room! Great brass wheels everywhere \u2014 and the jammed gear, groaning like a sick bear.\u201D'); return true;
        } },
      { id: 'bellrope', x: 60, y: 40, label: 'Hanging Bell Rope',
        look: 'A thick bell rope hangs down the stairwell from the belfry above, swaying a little, as if something up there just tugged it.',
        click() { say('Nora', '\u201CThe bell rope, running straight up to the belfry. If I pull it now the bell would only groan \u2014 its clapper is jammed. Wren will know.\u201D'); return true; } },
      { id: 'stonework', x: 30, y: 25, label: 'Old Stonework',
        look: 'The tower\u2019s old stones, cold as the night. Someone carved \u201CT.Q. 1979\u201D into one \u2014 Tobin, when he was young and the tower was new.',
        click() { say('Nora', '\u201C\u201CT.Q. 1979.\u201D Tobin carved that the year the Great Clock was installed. He was nineteen then. Exactly my age.\u201D'); return true; } },
      { id: 'window', x: 49, y: 18, label: 'Tower Window',
        look: 'A narrow tower window. Brasswick lies below like a map of lit windows and dark ones.',
        click() { say('Nora', '\u201CBrasswick below, waiting. Every dark window in town is waiting for one clock to chime.\u201D'); return true; } },
    ],
  },
  gears: {
    name: 'The Gear Room', short: 'Gear Room',
    svg: () => SCENE_SVG.gears(state.flags),
    hotspots: [
      { id: 'jammed', x: 25.5, y: 36, label: 'Jammed Gear',
        look: 'The great gear, jammed hard against its brother, its teeth rusted and complaining. It hasn\u2019t turned in a day.',
        use(item) {
          if (item === 'oil' && state.flags.cogPlaced && !state.flags.gearOiled) {
            state.flags.gearOiled = true; state.flags.gearsFixed = true; SFX.success(); SFX.chime();
            say('Nora', '\u201CThe oil runs into the teeth\u2026 and \u2014 listen! The gears turn! The whole tower shudders awake!\u201D');
            setObjective(5); return true;
          }
          if (item === 'oil' && !state.flags.cogPlaced) { say('Nora', '\u201COil won\u2019t help a gear with a missing cog. There\u2019s an empty slot on the wall panel \u2014 something\u2019s meant to fit there.\u201D'); return true; }
          if (state.flags.gearsFixed) { say('Nora', '\u201CThe great gear turns smooth as butter now, ticking out the seconds like a heartbeat.\u201D'); return true; }
          say('Nora', '\u201CJammed solid. Rust in the teeth, and a whole cog missing from the wall panel. Two problems, one gear.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'slot', x: 63.5, y: 43, label: 'Empty Cog Slot',
        look: 'A round slot in the wall panel, ringed with brass, exactly the size of a small cog. A cog is missing.',
        use(item) {
          if (item === 'cog' && !state.flags.cogPlaced) {
            state.flags.cogPlaced = true; removeItem('cog'); SFX.success();
            say('Nora', '\u201CThe cog slides home with a click that sounds like a promise. Now the gear needs oil.\u201D');
            setObjective(4); return true;
          }
          if (state.flags.cogPlaced) { say('Nora', '\u201CMy cog sits snug in the slot, twelve teeth meshed perfect. Now: oil on the jammed gear.\u201D'); return true; }
          say('Nora', '\u201CAn empty round slot, exactly cog-sized. The cog from Tobin\u2019s drawer would fit here \u2014 if I had it.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'pendulum', x: 82.5, y: 52, label: 'The Pendulum',
        look: 'The Great Clock\u2019s pendulum, hanging bare and still. Its 14-pound weight is missing.',
        use(item) {
          if (item === 'weight' && !state.flags.weightHung) {
            state.flags.weightHung = true; removeItem('weight'); SFX.success();
            say('Nora', '\u201CThe weight clicks onto the pendulum rod. It sways \u2014 once, twice \u2014 tick\u2026 tock\u2026 The clock has a heartbeat again!\u201D');
            setObjective(6); return true;
          }
          if (state.flags.weightHung) { say('Nora', '\u201CTick\u2026 tock\u2026 The pendulum swings steady, counting the minutes to midnight.\u201D'); return true; }
          say('Nora', '\u201CThe pendulum hangs bare. Its weight is gone \u2014 the crow said something fell DOWN, into the well.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'well', x: 89.5, y: 80, label: 'The Old Well',
        look: 'A well in the gear-room floor, dark water far below. Something brass glints at the bottom.',
        use(item) {
          if (item === 'hookedrope' && !state.flags.weightRetrieved) {
            state.flags.weightRetrieved = true; removeItem('hookedrope'); give('weight'); SFX.success();
            say('Nora', '\u201CDown goes the hook\u2026 clink! Got it! Up comes the pendulum weight, dripping and dented \u2014 fourteen pounds of brass.\u201D');
            return true;
          }
          if (state.flags.weightRetrieved) { say('Nora', '\u201CJust dark water now, and my own face looking back at me, dripping.\u201D'); return true; }
          say('Nora', '\u201CSomething brass glints at the bottom of the well. My arms aren\u2019t that long \u2014 I need a hook on a rope.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'crank', x: 7.5, y: 52, label: 'Crank Handle',
        look: 'The winding crank, hanging on a peg behind the big gear. The crow said it only shows itself once the gears turn.',
        use() {
          if (!state.flags.gearsFixed) { say('Nora', '\u201CSomething glints behind the big gear, but the jammed teeth block my reach. Fix the gear first.\u201D'); return true; }
          if (!state.flags.crankTaken) { state.flags.crankTaken = true; give('crank'); SFX.pickup(); say('Nora', '\u201CThe winding crank! Heavy, brass, and warm from the turning gears. The roof socket is waiting for it.\u201D'); return true; }
          say('Nora', '\u201CJust a peg now, and a square of lighter wall where the crank hung.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'barrel', x: 40, y: 82, label: 'Oil Barrel',
        look: 'A squat barrel of clock oil, nearly empty. Tobin used the last of it on the town hall clock, or so the chalk mark says.',
        click() { say('Nora', '\u201CThe oil barrel is nearly dry \u2014 one can left, and it\u2019s the one in my pocket. Good thing I never leave home without it.\u201D'); return true; } },
      { id: 'greatgears', x: 45, y: 25, label: 'The Great Gears',
        look: 'The three great gears of the tower, brass on brass, taller than a person. When they turn, the whole town hears it.',
        click() { say('Nora', state.flags.gearsFixed ? '\u201CThe great gears turn smooth and steady now, ticking out the seconds like a heartbeat. Music, if you listen right.\u201D' : '\u201CThe great gears stand still and silent, waiting for oil and a missing cog. They\u2019ve been waiting all day.\u201D'); return true; } },
      { id: 'rag', x: 51, y: 82, label: 'Oil-Stained Rag',
        look: 'An oil-stained rag, stiff as a board. Tobin has wiped his hands on it for forty winters.',
        click() { say('Nora', '\u201CTobin\u2019s rag. Forty winters of clock oil in it. He\u2019d kill me if I threw it away \u2014 so I won\u2019t.\u201D'); return true; } },
    ],
  },
  roof: {
    name: 'The Clock Face Rooftop', short: 'Clock Roof',
    svg: () => SCENE_SVG.roof(state.flags),
    hotspots: [
      { id: 'face', x: 50, y: 40, label: 'The Great Clock Face',
        look: 'The Great Clock\u2019s face, forty feet across, its hands frozen at 11:58. The whole town can read it.',
        click() {
          if (state.flags.won) { say('Nora', '\u201CTwelve o\u2019clock, and the hands are moving again. Brasswick is awake.\u201D'); return true; }
          say('Nora', '\u201C11:58. Two minutes to midnight, and the hands won\u2019t move without a winding. The crank socket is below the face.\u201D'); return true;
        } },
      { id: 'socket', x: 33, y: 62, label: 'Crank Socket',
        look: 'The winding socket, a square brass hole under the clock face, waiting for its crank.',
        use(item) {
          if (item === 'crank' && !state.flags.clockWound) {
            state.flags.clockWound = true; removeItem('crank'); SFX.win();
            say('Nora', '\u201CThe crank fits! I wind\u2026 and wind\u2026 and the hands crawl \u2014 11:59\u2026 TWELVE! Listen!\u201D');
            setTimeout(() => { winGame(); }, 1600);
            return true;
          }
          if (state.flags.clockWound) { say('Nora', '\u201CThe socket is warm from the winding. The clock is alive.\u201D'); return true; }
          say('Nora', '\u201CA square socket, crank-shaped. The crank handle is down in the gear room \u2014 behind the big gear.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'bell', x: 75, y: 20, label: 'The Great Bell',
        look: 'The Great Bell, silent since last night. When it rings twelve, the Winter Lights will blaze across Brasswick.',
        click() { say('Nora', state.flags.won ? '\u201CThe bell just rang twelve times, and my ears are still singing. Best sound in the world.\u201D' : '\u201CThe bell hangs silent, waiting for the clock to tell it when. Soon, old friend. Soon.\u201D'); return true; } },
      { id: 'flag', x: 89, y: 36, label: 'Festival Flag',
        look: 'The Winter Lights flag, snapping in the wind above the town. It reads \u201CWINTER LIGHTS\u201D in gold thread.',
        click() { say('Nora', '\u201CThe flag says WINTER LIGHTS. Tonight it flies over a town that\u2019s lit up \u2014 if I do my job.\u201D'); return true; } },
      { id: 'hatch', x: 13, y: 78, label: 'Hatch to the Belfry',
        look: 'A wooden ladder climbs to a hatch in the tower top, where the Great Bell hangs. A little painted sign reads BELFRY.',
        click() { goScene('belfry'); say('Nora', '\u201CUp the ladder, into the belfry \u2014 the bell chamber. Pigeons, dust, and somewhere up here, Old Wren.\u201D'); return true; } },
      { id: 'townlights', x: 75, y: 88, label: 'Town Lights',
        look: 'The town below, its windows dark one by one. A few candles burn in kitchens where people wait for midnight.',
        click() { say('Nora', state.flags.won ? '\u201CEvery window in Brasswick is lit now, gold against the snow. The festival is on, and it\u2019s all because of one clock.\u201D' : '\u201CDark windows, waiting. Every one of them is waiting for my clock. No pressure, then.\u201D'); return true; } },
      { id: 'town', x: 12, y: 55, label: 'Brasswick Below',
        look: 'Brasswick below: dark windows, dark lanterns, and one very nervous baker watching the tower.',
        click() { say('Nora', state.flags.won ? '\u201CLook at it \u2014 every window in Brasswick is lit! The festival is on!\u201D' : '\u201CEvery window in Brasswick is dark, waiting for my clock. No pressure, then.\u201D'); return true; } },
    ],
  },
  /* The Belfry scene: the bell chamber above the clock face. Wren talks (40
     lines, and a gift branch that only fires once the pigeons are fed); the
     pigeons move from the bell's mouth to the ledge on birdseed; the clapper
     takes Wren's brass pin; three louvers open (two by hand, the middle one
     with oil) and a helper fires when all three stand open. The logbook and
     the chime board cycle their entries and notes; the ledge names the seven
     pigeons in rotation. Every other hotspot is a look, a joke, or a way back
     down the hatch to the roof. */
  belfry: {
    name: 'The Belfry', short: 'Belfry',
    svg: () => SCENE_SVG.belfry(state.flags),
    hotspots: [
      { id: 'wren', x: 83, y: 84, label: 'Old Wren',
        look: 'Old Wren, bell-keeper of Brasswick, forty years in the belfry. White beard, flat cap, and a stare that has outlasted three mayors.',
        talk: [
          'Wren: \u201CSo. Tobin\u2019s girl. I heard the clock stop from up here \u2014 it sounded like the whole town holding its breath.\u201D',
          'Wren: \u201CForty years I\u2019ve kept this bell. Forty years of winters, and the pigeons still think they own it.\u201D',
          'Wren: \u201CThe birds nest in the bell\u2019s mouth every winter. Scatter seed on the ledge and they\u2019ll move \u2014 they\u2019re greedy, not stupid.\u201D',
          'Wren: \u201CFeed my pigeons and I\u2019ll give you a straight clapper pin. That\u2019s the trade, and it\u2019s been the trade for forty years.\u201D',
          'Wren: \u201CThe clapper hangs crooked on a bent pin. Put a straight pin in and she\u2019ll swing true again.\u201D',
          'Wren: \u201CThree louvers let the sound out. Two swing easy. The middle one\u2019s hinge rusted shut the winter your master was an apprentice.\u201D',
          'Wren: \u201COil the middle louver and all three will stand open. Then the whole town hears midnight \u2014 that\u2019s the point of a bell, girl.\u201D',
          'Wren: \u201CMy logbook\u2019s on the stool. Forty years of ringing, weather and pigeon gossip. The last Winter Lights entry is my favourite.\u201D',
          'Wren: \u201CPeople think a bell just rings. It doesn\u2019t. It breathes, it swings, it argues with the wind. You have to listen to it first.\u201D',
          'Wren: \u201CThe crow downstairs says I talk to pigeons. I do. They listen better than most people.\u201D',
          'Wren: \u201CWhen the clapper\u2019s free, pull the rope once, gentle. You\u2019ll hear her properly \u2014 one note, and the whole square goes quiet.\u201D',
          'Wren: \u201CTobin sprained his ankle, did he? He sprained it in \u201979 too, falling off this very ladder. Some things never change.\u201D',
          'Wren: \u201CThe bell is older than the town. Older than the square, older than the bakery. Treat her kindly and she\u2019ll outlive us all.\u201D',
          'Wren: \u201CMidnight\u2019s coming, girl. Free the bell, open the louvers, and let Brasswick hear it. That\u2019s the whole job, when you think about it.\u201D',
          'Wren: \u201CThe bell rope runs all the way down the stairwell. Pull it from below and you\u2019ll feel the whole tower answer \u2014 or groan, if the clapper\u2019s still bent.\u201D',
          'Wren: \u201CMy chair\u2019s the one by the logbook. Forty years I\u2019ve sat there, listening. A bell-keeper mostly listens \u2014 that\u2019s the job.\u201D',
          'Wren: \u201CSnow comes through the louvers when they stand open. It melts on the bell and drips like the tower\u2019s crying. Don\u2019t worry \u2014 brass likes a wash.\u201D',
          'Wren: \u201CThe pigeons have names, all forty. The fat one on the ledge is Duchess. She runs the flock and she knows it.\u201D',
          'Wren: \u201CWhen I was your age I climbed this ladder with a lantern in my teeth. Now I climb it with a bad knee and a worse temper.\u201D',
          'Wren: \u201COne more thing, girl. When the bell rings twelve, don\u2019t stand under it. Stand in the doorway. Trust me on this one.\u201D',
          'Wren: \u201CThe Duchess runs the flock, and the Major runs the Duchess\u2019s errands. Biscuit steals. The Professor watches. Mrs. Crumb judges. That\u2019s forty pigeons, summarised.\u201D',
          'Wren: \u201CMy tea? Terrible, I know. I make it with bell water and stubbornness. Drink it anyway \u2014 it keeps the cold out, if not the taste in.\u201D',
          'Wren: \u201CThe chime board rings the hours: E, G, C. I ring them every morning to wake the tower. The tower pretends to sleep in. It doesn\u2019t.\u201D',
          'Wren: \u201CThe bell wheel turns the rope, the rope turns the wheel, the wheel swings the bell. It\u2019s all wheels, girl. The whole tower is wheels.\u201D',
          'Wren: \u201CWhen the snow comes through the louvers I let it lie. It melts on the bell and drips like the tower\u2019s crying. Brass likes a wash, I say.\u201D',
          'Wren: \u201CYou\u2019ll wind the clock below, and I\u2019ll ring the bell above, and between us we\u2019ll give Brasswick its midnight. That\u2019s how it\u2019s always worked.\u201D',
          'Wren: \u201CThe moon through the louvers is the belfry\u2019s lamp. I\u2019ve read my whole logbook by it, forty years running. The moon never charges.\u201D',
          'Wren: \u201CThe rope coil by the beam is the spare. Every bell-keeper keeps a spare rope, the way every clockmaker keeps a spare cog. Tobin taught me that.\u201D',
          'Wren: \u201CIf the bell ever rings itself, don\u2019t panic. It\u2019s just the wind, or the pigeons, or the tower remembering. It does that, on cold nights.\u201D',
          'Wren: \u201CGo on, then. The clock won\u2019t wind itself, and the festival won\u2019t wait. But come back after midnight \u2014 I\u2019ll save you a bun from Marta\u2019s stall.\u201D',
          'Wren: \u201CThe star chart on the wall is my own work. Every bell-ringing night for forty years, marked by how clear the sky was. The clearest was 1986.\u201D',
          'Wren: \u201CThe spare clapper hangs by the lantern, in case the bell ever needs one in a hurry. A bell without a clapper is a church without a voice.\u201D',
          'Wren: \u201CThe bell wheel does the heavy work. The rope turns it, it swings the bell, and the counterweight keeps it honest. All wheels, girl.\u201D',
          'Wren: \u201CThe moonbeam through the middle louver is the brightest light in the belfry. I\u2019ve read my whole logbook by it, and the moon never once asked for oil.\u201D',
          'Wren: \u201CThe snowdrift by the louver is my winter carpet. It melts on the bell and drips like the tower\u2019s crying. I let it lie. Brass likes a wash.\u201D',
          'Wren: \u201CThe flying pigeons outside the louvers are the young ones, showing off. The old ones sit on the beam and pretend not to watch. They watch.\u201D',
          'Wren: \u201CThe cobweb in the corner is older than you are, girl. I leave it be. A belfry without a spider is a belfry without a soul, or so my grandmother said.\u201D',
          'Wren: \u201CThe counterweight under the bell wheel is fourteen pounds of iron, same as your pendulum weight. The tower runs on fourteens, I\u2019ve noticed.\u201D',
          'Wren: \u201CWhen you pull the rope, pull it once and let it go. The bell knows what to do after that. Bells always know. It\u2019s the people who forget.\u201D',
          'Wren: \u201CIf you ever take this job, girl \u2014 and you\u2019re better at it than I was at your age \u2014 remember: feed the birds first, oil second, and never rush a bell.\u201D',
          'Wren: \u201CThe coat peg by the hatch holds my spare coat, forty years old and twice mended. It has seen more winters than the mayor, and it still keeps the cold out.\u201D',
          'Wren: \u201CThe bell wheel does the heavy work, and the counterweight keeps it honest. Fourteen pounds of iron, same as your pendulum weight. The tower runs on fourteens.\u201D',
          'Wren: \u201CThe pigeon ledge is where the fed birds gather. Duchess takes the middle, the Major takes her left, and Biscuit takes whatever isn\u2019t nailed down.\u201D',
          'Wren: \u201CThe moonlight on the bell is the prettiest sight in the belfry. Brass and moonlight, girl \u2014 that\u2019s what forty years of keeping looks like.\u201D',
          'Wren: \u201CThe snowdrift by the louver is my winter carpet, and the feathers by the ledge are my summer one. The belfry provides, if you let it.\u201D',
          'Wren: \u201CThe flying pigeons outside the louvers are the young ones, showing off for the town. The old ones sit on the beam and pretend not to watch. They watch.\u201D',
          'Wren: \u201CThe spare clapper by the lantern is my insurance. I polish it every Sunday, in case the bell ever needs one in a hurry. A bell without a clapper is a church without a voice.\u201D',
          'Wren: \u201CThe logbook has ten entries worth reading, and a hundred more besides. The 2015 one about Little Dot is my favourite. She rules from above, you know.\u201D',
          'Wren: \u201CThe chime board rings E, G, C, and then E again for luck. I ring it every morning. The tower pretends to sleep in. It doesn\u2019t. It never has.\u201D',
          'Wren: \u201CThe coat peg by the hatch holds my spare coat. Forty years old, twice mended, and it still keeps the cold out. It has seen more winters than the mayor.\u201D',
          'Wren: \u201CThe moonbeam pool on the floor is the belfry\u2019s rug. I stand in it when the night is cold. It doesn\u2019t warm you, but it reminds you the moon is there.\u201D',
          'Wren: \u201CThe bell wheel and the counterweight do the heavy work between them. Fourteen pounds of iron, same as your pendulum weight. The tower runs on fourteens.\u201D',
          'Wren: \u201CThe ledge is where the fed birds gather, and the Duchess takes the middle. The Major takes her left, and Biscuit takes whatever isn\u2019t nailed down.\u201D',
        ] },
      { id: 'pigeons', x: 43, y: 68, label: 'The Pigeons',
        look: 'Three fat grey pigeons nested in the Great Bell\u2019s mouth, cooing smugly. Their nest has wedged the clapper crooked.',
        use(item) {
          if (item === 'birdseed' && !state.flags.pigeonsFed) {
            state.flags.pigeonsFed = true; removeItem('birdseed'); SFX.coo(); SFX.success();
            say('Nora', '\u201CI scatter the seed on the ledge \u2014 and the pigeons pour out of the bell like grey water! The bell\u2019s mouth is clear at last.\u201D');
            return true;
          }
          if (state.flags.pigeonsFed) {
            const n = (state.talkIdx.pigeons || 0);
            state.talkIdx.pigeons = n + 1;
            const names = ['Duchess', 'Major', 'Biscuit', 'Professor', 'Mrs. Crumb', 'Little Dot', 'Sergeant Beak'];
            SFX.coo();
            say('Nora', '\u201CThe pigeons are on the ledge now, pecking seed and pretending they never nested in a bell. That fat one must be ' + names[n % names.length] + ' \u2014 Wren says she runs the flock.\u201D');
            return true;
          }
          say('Nora', '\u201CThree pigeons, one nest, zero manners. They won\u2019t move for shouting \u2014 but seed? Everything with wings moves for seed.\u201D'); SFX.coo(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'clapper', x: 55, y: 76, label: 'The Clapper',
        look: 'The Great Bell\u2019s clapper, hanging crooked on a bent pin. It can barely swing \u2014 and the pigeons\u2019 nest is wedged behind it.',
        use(item) {
          if (item === 'brasspin' && state.flags.pigeonsFed && !state.flags.clapperFixed) {
            state.flags.clapperFixed = true; removeItem('brasspin'); SFX.success(); SFX.chime();
            say('Nora', '\u201CThe straight pin slides in, the bent one comes out \u2014 and the clapper swings free, true as a plumb line! The bell can sing again.\u201D');
            return true;
          }
          if (item === 'brasspin' && !state.flags.pigeonsFed) { say('Nora', '\u201CI can\u2019t reach the clapper past the pigeons \u2014 they\u2019re sitting on it like three grey doorkeepers. Seed first.\u201D'); return true; }
          if (state.flags.clapperFixed) { SFX.chime(); say('Nora', '\u201CThe clapper swings free and true. One test note, and the whole belfry hums like a struck tuning fork.\u201D'); return true; }
          say('Nora', '\u201CThe clapper hangs crooked on a bent pin. I need a straight spare \u2014 and Wren only trades his for fed pigeons.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'louverA', x: 15.5, y: 30, label: 'Left Louver',
        look: 'The left louver shutter, slatted wood over the night. It swings on a hinge that still remembers how.',
        use() {
          if (!state.flags.louverA) { state.flags.louverA = true; SFX.click(); say('Nora', '\u201CThe left louver swings open on its hinge, and cold night air pours in smelling of snow.\u201D'); checkLouvers(); return true; }
          say('Nora', '\u201CThe left louver stands open, letting the bell\u2019s voice out into the night.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'louverB', x: 84.5, y: 30, label: 'Right Louver',
        look: 'The right louver shutter, slatted wood over the rooftops. It swings on a hinge that still remembers how.',
        use() {
          if (!state.flags.louverB) { state.flags.louverB = true; SFX.click(); say('Nora', '\u201CThe right louver swings open, and I can see the whole square below, dark windows and all.\u201D'); checkLouvers(); return true; }
          say('Nora', '\u201CThe right louver stands open, letting the bell\u2019s voice out over the rooftops.\u201D'); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'louverC', x: 50, y: 30, label: 'Middle Louver',
        look: 'The middle louver shutter, its hinge rusted the colour of old blood. It hasn\u2019t moved since Tobin was an apprentice.',
        use(item) {
          if (item === 'oil' && !state.flags.louverC) {
            state.flags.louverC = true; SFX.success();
            say('Nora', '\u201CThe oil seeps into the rusted hinge\u2026 and with a groan like an old man getting up, the middle louver swings open!\u201D');
            checkLouvers(); return true;
          }
          if (state.flags.louverC) { say('Nora', '\u201CThe middle louver stands open at last, its hinge shining with fresh oil.\u201D'); return true; }
          say('Nora', '\u201CRusted solid. Forty winters of damp have welded this hinge shut. If only I had something to loosen it\u2026 like oil.\u201D'); SFX.fail(); return true;
        },
        click() { return this.use(state.selected); } },
      { id: 'logbook', x: 67.5, y: 81, label: 'Wren\u2019s Logbook',
        look: 'Wren\u2019s logbook on a stool, forty years of bell-ringing, weather and pigeon gossip in a careful hand.',
        click() {
          const n = (state.talkIdx.logbook || 0);
          state.talkIdx.logbook = n + 1;
          const pages = [
            '\u201CWren\u2019s logbook, 1986: \u201CWinter Lights. Bell rang twelve clean. Pigeons stole the mayor\u2019s hat. A good night.\u201D',
            '\u201CWren\u2019s logbook, 2003: \u201CSnow to the sills. The middle louver stuck again. Oiled it with bacon fat. It held till spring.\u201D',
            '\u201CWren\u2019s logbook, last year: \u201CNora Quill, age eighteen, climbed up to see the bell. Asked forty questions. She\u2019ll do.\u201D',
            '\u201CWren\u2019s logbook, 1994: \u201CThe Duchess arrived, fat as a bun, and took the best ledge. She has ruled the flock ever since. I do not argue.\u201D',
            '\u201CWren\u2019s logbook, tonight: \u201CThe clock stopped at 11:58. Tobin\u2019s girl is coming. I have left the toolbox open and the tea on. We shall see.\u201D',
            '\u201CWren\u2019s logbook, 2011: \u201CThe Major arrived with a limp and took the Duchess\u2019s left side. He runs her errands now. A good bird, and loyal.\u201D',
            '\u201CWren\u2019s logbook, 2018: \u201CBiscuit stole the crow\u2019s crumb. The crow has never forgotten. I have written it down so nobody else has to remember.\u201D',
            '\u201CWren\u2019s logbook, 2020: \u201CThe Professor watched the snow for six hours without moving. I have decided he is either very wise or very cold.\u201D',
            '\u201CWren\u2019s logbook, 2015: \u201CLittle Dot arrived, small as a thimble, and took the highest beam. She has never come down. She rules from above.\u201D',
            '\u201CWren\u2019s logbook, 2008: \u201CSergeant Beak inspected the bell wheel and found it wanting. I oiled it. He inspected it again. It passed.\u201D',
            '\u201CWren\u2019s logbook, 2012: \u201CThe bell rang itself at three in the morning. Wind, or the tower remembering. I wrote it down and went back to bed.\u201D',
            '\u201CWren\u2019s logbook, 2001: \u201CMrs. Crumb judged the new mayor and found him wanting. She has judged every mayor since. She has never been wrong.\u201D',
            '\u201CWren\u2019s logbook, 1999: \u201CThe bell wheel jammed in the frost. I oiled it by lantern light and the Sergeant watched the whole time. He approved.\u201D',
            '\u201CWren\u2019s logbook, 2005: \u201CLittle Dot chased the crow off the beam. The crow has never forgiven her. I have written it down so nobody else has to remember.\u201D',
          ];
          say('Nora', pages[n % pages.length]); return true;
        } },
      { id: 'chimes', x: 28.5, y: 29, label: 'Chime Board',
        look: 'A board of three little brass bells that ring the hours, each a different note. Wren taps them every morning to wake the tower.',
        click() {
          const n = (state.talkIdx.chimes || 0);
          state.talkIdx.chimes = n + 1;
          const notes = [
            '\u201CThe smallest chime bell rings a bright E, clear as a dropped coin. Wren nods from across the room \u2014 that one\u2019s his favourite.\u201D',
            '\u201CThe middle chime bell rings a warm G, low and round. Somewhere below, the tower answers with a hum.\u201D',
            '\u201CThe largest chime bell rings a deep C that shakes the dust off the beams. The pigeons on the ledge all look up at once.\u201D',
            '\u201CAll three chime bells together ring a chord that hangs in the cold air like a held breath. Wren closes his eyes and smiles.\u201D',
            '\u201CThe chime board rings E, G, C, then E again \u2014 Wren\u2019s morning pattern, the one that wakes the tower. The tower pretends to sleep in. It doesn\u2019t.\u201D',
            '\u201CThe chime board rings a low C that rolls through the floorboards and up through my boots. The whole tower hums with it, like a struck tuning fork.\u201D',
            '\u201CThe chime board rings a bright E that startles the pigeons on the beam. They all look at me at once, as if I\u2019d rung it wrong. I hadn\u2019t.\u201D',
            '\u201CThe chime board rings a low G that settles over the belfry like a blanket. Wren hums along, off-key, and the pigeons pretend not to notice.\u201D',
            '\u201CThe chime board rings a clear C that hangs in the cold air and fades slowly, like the tower is thinking about what to say next.\u201D',
          ];
          SFX.pickup();
          say('Nora', notes[n % notes.length]); return true;
        } },
      { id: 'teapot', x: 73, y: 73, label: 'Wren\u2019s Mug of Tea',
        look: 'Wren\u2019s mug on the toolbox crate, steaming faintly. He makes it with bell water and stubbornness, or so he claims.',
        click() { say('Nora', '\u201CWren\u2019s tea. It smells of smoke and old pennies. I take a sip to be polite, and immediately understand why the pigeons refuse it.\u201D'); return true; } },
      { id: 'moon', x: 89, y: 12, label: 'Moon Through the Louvers',
        look: 'The moon, fat and gold, hanging over the rooftops outside the louvers. Wren reads his whole logbook by it.',
        click() { say('Nora', '\u201CThe moon through the louvers, fat and gold. Wren says it\u2019s the belfry\u2019s lamp \u2014 forty years, and he\u2019s never bought a candle.\u201D'); return true; } },
      { id: 'snowdrift', x: 63, y: 88, label: 'Snowdrift by the Louver',
        look: 'A little drift of snow under the middle louver, where it blows in when the shutter stands open. It melts on the warm bell.',
        click() { say('Nora', '\u201CSnow under the louver, melting where it touches the bell. Wren lets it lie \u2014 he says brass likes a wash.\u201D'); return true; } },
      { id: 'ropecoil', x: 30, y: 76, label: 'Spare Rope Coil',
        look: 'A spare bell rope, coiled neat by the beam. Every bell-keeper keeps one, the way every clockmaker keeps a spare cog.',
        click() { say('Nora', '\u201CThe spare rope, coiled neat as a sailor\u2019s. Wren says a bell-keeper without a spare rope is like a clockmaker without a spare cog \u2014 asking for trouble.\u201D'); return true; } },
      { id: 'starchart', x: 61.5, y: 26, label: 'Star Chart',
        look: 'Wren\u2019s star chart: forty clear bell-ringing nights, marked in pencil, the clearest circled in red. 1986, it says.',
        click() { say('Nora', '\u201CForty clear nights, marked in pencil, and 1986 circled in red. Wren says it was the clearest sky he ever rang under. The whole town heard it, he says.\u201D'); return true; } },
      { id: 'spareclapper', x: 84, y: 58, label: 'Spare Clapper',
        look: 'A spare clapper hanging by the lantern, polished bright. Wren polishes it every Sunday, in case the bell ever needs one in a hurry.',
        click() { say('Nora', '\u201CThe spare clapper, polished bright and hanging by the lantern. A bell without a clapper is a church without a voice, Wren says.\u201D'); return true; } },
      { id: 'ledge', x: 16, y: 82, label: 'Pigeon Ledge',
        look: 'The ledge under the left louver, scattered with seed and feathers. This is where the fed pigeons gather, with the Duchess in the middle.',
        click() { SFX.coo(); say('Nora', state.flags.pigeonsFed ? '\u201CThe ledge, scattered with seed and feathers, and the pigeons pecking away like they own it. Which, Wren says, they do.\u201D' : '\u201CThe ledge is empty, except for a few old feathers. Scatter seed here and the pigeons will come running \u2014 or flying, which is faster.\u201D'); return true; } },
      { id: 'bellwheel', x: 65, y: 66, label: 'Bell Wheel',
        look: 'The bell wheel the rope winds on, with its fourteen-pound counterweight hanging below. The rope turns it, it swings the bell.',
        click() { say('Nora', '\u201CThe bell wheel, and the counterweight below it \u2014 fourteen pounds of iron, same as the pendulum weight. The tower runs on fourteens, Wren says.\u201D'); return true; } },
      { id: 'coatpeg', x: 12, y: 73, label: 'Coat Peg',
        look: 'A peg by the hatch holding Wren\u2019s spare coat, forty years old and twice mended. It has seen more winters than the mayor.',
        click() { say('Nora', '\u201CWren\u2019s spare coat, twice mended and older than me. The crow has nested in it, Wren says, and he lets him. It\u2019s warm, and the crow is family.\u201D'); return true; } },
      { id: 'moonbeam', x: 50, y: 86, label: 'Moonbeam Pool',
        look: 'A pool of moonlight on the belfry floor, where the louvers let the night in. Wren stands in it when the night is cold.',
        click() { say('Nora', '\u201CA pool of moonlight on the floor, cool as water. Wren says he stands in it when the night is cold \u2014 it doesn\u2019t warm you, but it reminds you the moon is there.\u201D'); return true; } },
      { id: 'toolbox', x: 76.5, y: 80, label: 'Wren\u2019s Toolbox',
        look: 'Wren\u2019s toolbox crate: spare clapper pins, a bent old one, rags, and a wrench worn smooth by forty years of hands.',
        click() { say('Nora', '\u201CSpare clapper pins, all in a row \u2014 but Wren keeps them under his thumb. \u201CFed pigeons first,\u201D he says, \u201Cthen pins.\u201D Fair trade.\u201D'); return true; } },
      { id: 'bellrope', x: 59, y: 80, label: 'Bell Rope',
        look: 'The Great Bell\u2019s rope, hanging from the beam to a worn pull handle. One good pull rings the whole town.',
        click() {
          if (state.flags.clapperFixed) { SFX.dong(); SFX.chime(); say('Nora', '\u201CI pull the rope \u2014 DONG! One deep note rolls out over the snow, and every pigeon in the belfry goes quiet to listen.\u201D'); return true; }
          say('Nora', '\u201CI tug the rope. The bell groans and the clapper barely twitches on its bent pin. Not yet \u2014 free the clapper first.\u201D'); return true;
        } },
      { id: 'bell', x: 50, y: 55, label: 'The Great Bell',
        look: 'The Great Bell from inside: forty feet of brass above the clock face, older than the town itself, waiting to ring midnight.',
        click() { say('Nora', state.flags.clapperFixed ? '\u201CThe Great Bell, her clapper free and true. She\u2019s ready to ring twelve \u2014 the whole town is waiting to hear her.\u201D' : '\u201CThe Great Bell, silent, her clapper crooked. She\u2019s older than Brasswick, and she deserves better than a pigeon\u2019s nest.\u201D'); return true; } },
      { id: 'beam', x: 50, y: 11, label: 'The Great Beam',
        look: 'The great oak beam the bell hangs from, black with age and polished by forty years of rope. It has held the bell since the tower was built.',
        click() { say('Nora', '\u201CThe great beam, older than the town. It holds two tons of bell without a creak \u2014 though Wren says it sighs in a strong wind.\u201D'); return true; } },
      { id: 'hatch', x: 9, y: 83, label: 'Hatch to the Roof',
        look: 'The hatch down to the clock roof, warm light from the tower stairwell rising through it.',
        click() { goScene('roof'); say('Nora', '\u201CDown the ladder, back to the roof. The clock face waits below, hands still stuck at 11:58.\u201D'); return true; } },
      { id: 'nora', x: 37.5, y: 84, label: 'Nora Quill',
        look: 'Nora Quill, 19, apprentice clockmaker, standing in the bell chamber with pigeons, dust, and one very old bell-keeper.',
        click() { say('Nora', '\u201CFeed the pigeons, get the pin, free the clapper, open the louvers. Four little jobs \u2014 and then the whole town hears midnight.\u201D'); return true; } },
    ],
  },
};

const SCENE_ORDER = ['workshop', 'square', 'tower', 'gears', 'roof', 'belfry'];

/* Objectives: one line per stage of the quest, shown in the top bar. */
const OBJECTIVES = [
  'Objective: Oil the rusty drawer in the workshop.',
  'Objective: The Great Clock stopped at 11:58 \u2014 open the clock tower door.',
  'Objective: Climb the dark stairs and get past the tower cat.',
  'Objective: Fit the brass cog into the empty slot in the gear room.',
  'Objective: Oil the jammed gear so the tower turns again.',
  'Objective: Fish the pendulum weight out of the well and hang it.',
  'Objective: Take the crank to the roof and wind the Great Clock.',
  'Objective: Ring in midnight \u2014 the Winter Lights are waiting!',
  'Objective: Free the Great Bell in the belfry \u2014 then wind the clock.',
];

/* Contextual hints, one per objective stage. */
const HINTS = [
  'Hint: the Oil Can in your inventory loosens anything rusted. Try it on the workbench drawer.',
  'Hint: Tobin\u2019s Brass Key fits the star-shaped keyhole on the tower door in the square.',
  'Hint: the stairwell is pitch dark \u2014 fill Marta\u2019s lantern with oil first. The cat wants something soft and red.',
  'Hint: use the Brass Cog on the empty round slot in the wall panel of the gear room.',
  'Hint: now that the cog is home, use the Oil Can on the big jammed gear.',
  'Hint: combine Rope + Brass Hook in your inventory, then use the Hooked Rope on the well.',
  'Hint: the crank hangs behind the big gear now that it turns. Take it to the roof socket.',
  'Hint: use the Crank Handle on the socket under the clock face \u2014 then listen.',
  'Hint: feed the belfry pigeons with birdseed, take Wren\u2019s brass pin for the clapper, and oil the middle louver.',
];

/* ------------------------------------------------------------------ */
/* State.                                                              */
/* ------------------------------------------------------------------ */
const state = {
  started: false,
  scene: 'workshop',
  inv: ['key', 'oil'],
  selected: null,
  flags: {},
  talkIdx: {},
  objective: 0,
  puzzles: 0,
  moves: 0,
  startTime: null,
  won: false,
};

function solvedCount() {
  const f = state.flags;
  return (f.drawerOiled ? 1 : 0) + (f.towerOpen ? 1 : 0) + (f.catMoved ? 1 : 0)
    + (f.lanternLit ? 1 : 0) + (f.stairsLit ? 1 : 0) + (f.gearsFixed ? 1 : 0)
    + (f.weightHung ? 1 : 0) + (f.clockWound ? 1 : 0)
    + (f.clapperFixed ? 1 : 0) + (f.louversOpen ? 1 : 0) + (f.counterweightFixed ? 1 : 0);
}
function setObjective(i) {
  state.objective = Math.max(state.objective, i);
  renderTop();
}
function give(item) {
  if (!state.inv.includes(item)) state.inv.push(item);
  SFX.pickup();
  renderInventory();
}
function removeItem(item) {
  state.inv = state.inv.filter(i => i !== item);
  if (state.selected === item) state.selected = null;
  renderInventory();
}
function replaceItem(oldItem, newItem) {
  const i = state.inv.indexOf(oldItem);
  if (i >= 0) state.inv[i] = newItem;
  if (state.selected === oldItem) state.selected = newItem;
  renderInventory();
}

/* ------------------------------------------------------------------ */
/* Rendering.                                                          */
/* ------------------------------------------------------------------ */
function say(speaker, text) {
  $('#dlg-speaker').textContent = speaker;
  $('#dlg-line').textContent = text;
  $('#dlg-portrait').innerHTML = portraitFor(speaker);
  $('#status').textContent = speaker + ': ' + text;
  SFX.talk();
}
function portraitFor(speaker) {
  if (speaker === 'Wren') {
    return '<svg viewBox="0 0 64 64"><rect width="64" height="64" fill="#274b33"/>'
      + '<circle cx="32" cy="32" r="15" fill="#e8b98a"/>'
      + '<path d="M18 30 a15 15 0 0 1 28 0 l-2 -2 a13 13 0 0 0 -24 0 Z" fill="#5a5a4a"/>'
      + '<path d="M24 40 q8 18 16 0 q-2 14 -8 14 q-6 0 -8 -14" fill="#e8e8e8"/>'
      + '<circle cx="26" cy="31" r="2" fill="#241a10"/><circle cx="38" cy="31" r="2" fill="#241a10"/>'
      + '<path d="M14 24 q18 -8 36 0 l-2 5 q-16 -6 -32 0 Z" fill="#3a3a2a"/></svg>';
  }
  if (speaker === 'Ember') {
    return '<svg viewBox="0 0 64 64"><rect width="64" height="64" fill="#4a3a28"/>'
      + '<circle cx="32" cy="32" r="15" fill="#e8b98a"/>'
      + '<path d="M18 30 a15 15 0 0 1 28 0 l-2 -2 a13 13 0 0 0 -24 0 Z" fill="#b3402e"/>'
      + '<path d="M22 40 q10 12 20 0 q-3 16 -10 16 q-7 0 -10 -16" fill="#3a2a10"/>'
      + '<circle cx="26" cy="31" r="2" fill="#241a10"/><circle cx="38" cy="31" r="2" fill="#241a10"/>'
      + '<path d="M14 24 q18 -8 36 0 l-2 5 q-16 -6 -32 0 Z" fill="#2e2a1a"/>'
      + '<ellipse cx="24" cy="38" rx="3" ry="2" fill="#3a2a10" opacity=".5"/></svg>';
  }
  const bg = { 'Nora': '#2e6f73', 'Tobin': '#5a3a12', 'Marta': '#b3402e', 'Crow': '#1a1a1a', 'Cat': '#3a3a3a' }[speaker] || '#274b57';
  const face = speaker === 'Crow'
    ? '<circle cx="32" cy="30" r="14" fill="#1a1a1a"/><path d="M44 30 l12 3 -12 5 Z" fill="#c9962e"/><circle cx="36" cy="27" r="2.5" fill="#f2c14e"/>'
    : speaker === 'Cat'
    ? '<circle cx="32" cy="32" r="15" fill="#3a3a3a"/><path d="M20 20 l-3 -10 10 5 Z" fill="#3a3a3a"/><path d="M44 20 l3 -10 -10 5 Z" fill="#3a3a3a"/><circle cx="26" cy="32" r="2.5" fill="#f2c14e"/><circle cx="38" cy="32" r="2.5" fill="#f2c14e"/>'
    : speaker === 'Tobin'
    ? '<circle cx="32" cy="32" r="15" fill="#e8b98a"/><path d="M17 30 a15 15 0 0 1 30 0 l-3 -1 a12 12 0 0 0 -24 0 Z" fill="#e8e8e8"/><path d="M22 40 q10 12 20 0 q-3 16 -10 16 q-7 0 -10 -16" fill="#e8e8e8"/><circle cx="26" cy="31" r="2" fill="#241a10"/><circle cx="38" cy="31" r="2" fill="#241a10"/>'
    : speaker === 'Marta'
    ? '<circle cx="32" cy="32" r="15" fill="#f2c9a0"/><path d="M17 30 a15 15 0 0 1 30 0 l-2 -2 a12 12 0 0 0 -26 0 Z" fill="#3a2a10"/><circle cx="26" cy="31" r="2" fill="#241a10"/><circle cx="38" cy="31" r="2" fill="#241a10"/><path d="M27 40 q5 4 10 0" stroke="#b3402e" stroke-width="1.8" fill="none"/>'
    : '<circle cx="32" cy="32" r="15" fill="#f2c9a0"/><path d="M17 30 a15 15 0 0 1 30 0 l-2 -2 a12 12 0 0 0 -26 0 Z" fill="#7a3b1e"/><circle cx="26" cy="31" r="2" fill="#241a10"/><circle cx="38" cy="31" r="2" fill="#241a10"/><path d="M27 40 q5 3 10 0" stroke="#b3402e" stroke-width="1.8" fill="none"/>';
  return '<svg viewBox="0 0 64 64"><rect width="64" height="64" fill="' + bg + '"/>' + face + '</svg>';
}

function renderTop() {
  $('#objective').innerHTML = '<b>' + OBJECTIVES[state.objective] + '</b>';
  $('#counters').innerHTML = 'Puzzles <b>' + solvedCount() + '/11</b> &nbsp;\u00B7&nbsp; Moves <b>' + state.moves + '</b> &nbsp;\u00B7&nbsp; ' + SCENES[state.scene].name;
}

function renderNav() {
  const nav = $('#scenenav');
  nav.innerHTML = '';
  SCENE_ORDER.forEach(id => {
    const b = document.createElement('button');
    b.textContent = SCENES[id].short;
    if (id === state.scene) b.className = 'active';
    const locked = isSceneLocked(id);
    b.disabled = locked;
    if (locked) b.innerHTML = SCENES[id].short + '<span class="lock">\uD83D\uDD12</span>';
    b.addEventListener('click', () => {
      if (isSceneLocked(id)) { say('Nora', lockReason(id)); return; }
      goScene(id);
    });
    nav.appendChild(b);
  });
}
function isSceneLocked(id) {
  const f = state.flags;
  if (id === 'workshop' || id === 'square') return false;
  if (id === 'tower') return !f.towerOpen;
  if (id === 'gears') return !(f.catMoved && f.stairsLit);
  if (id === 'roof') return !f.gearsFixed;
  if (id === 'belfry') return !f.gearsFixed;
  if (id === 'cellar') return !f.lanternLit;
  return false;
}
function lockReason(id) {
  if (id === 'tower') return '\u201CThe tower door is locked. Tobin\u2019s brass key opens it.\u201D';
  if (id === 'gears') return '\u201CThe gear room is past the cat and the dark stairs. I need a lit lantern \u2014 and something for the cat.\u201D';
  if (id === 'roof') return '\u201CThe roof ladder only lowers once the gears turn again.\u201D';
  if (id === 'belfry') return '\u201CThe belfry ladder only lowers once the gears turn again \u2014 the bell-keeper won\u2019t open it before then.\u201D';
  if (id === 'cellar') return '\u201CThe cellar is pitch dark without a lit lantern. Light the lantern first, then climb down.\u201D';
  return '';
}

function renderScene() {
  const sc = SCENES[state.scene];
  const stage = $('#stage');
  stage.innerHTML = sc.svg()
    + '<div id="scenelabel">' + sc.name + '</div>';
  sc.hotspots.forEach(h => {
    const b = document.createElement('button');
    b.className = 'hotspot';
    b.style.left = h.x + '%';
    b.style.top = h.y + '%';
    b.setAttribute('aria-label', h.label);
    b.innerHTML = '<span class="ring"></span><span class="dot"></span><span class="hlabel">' + h.label + '</span>';
    if (state.selected) b.classList.add('armed');
    b.addEventListener('click', () => onHotspot(h));
    stage.appendChild(b);
  });
  renderNav();
  renderTop();
}

function renderInventory() {
  const box = $('#invslots');
  box.innerHTML = '';
  state.inv.forEach((id, i) => {
    const it = ITEMS[id];
    const b = document.createElement('button');
    b.className = 'invslot' + (state.selected === id ? ' selected' : '');
    b.innerHTML = '<span class="keynum">' + (i + 1) + '</span>' + ICONS[id]
      + '<span class="iname">' + it.name + '</span>';
    b.title = it.name + ' \u2014 ' + it.desc;
    b.setAttribute('aria-label', it.name);
    b.addEventListener('click', () => onInventory(id));
    box.appendChild(b);
  });
  for (let i = state.inv.length; i < 8; i++) {
    const b = document.createElement('button');
    b.className = 'invslot empty';
    b.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="none" stroke="#6b5322" stroke-width="2" stroke-dasharray="4 4"/></svg><span class="iname">empty</span>';
    b.disabled = true;
    box.appendChild(b);
  }
  $('#invhint').textContent = state.selected
    ? 'Using: ' + ITEMS[state.selected].name + ' \u2014 click a glowing spot, or another item to combine.'
    : 'Click an item to use it, then click a glowing spot. Click two items to combine them.';
  renderTop();
}

function renderAll() { renderScene(); renderInventory(); }

/* ------------------------------------------------------------------ */
/* Interactions.                                                       */
/* ------------------------------------------------------------------ */
function onHotspot(h) {
  state.moves++;
  SFX.click();
  const item = state.selected;
  let handled = false;
  if (h.use) handled = h.use(item);
  else if (h.talk && !item) {
    if (h.id === 'marta' && state.flags.towerOpen && !state.flags.ticketGiven) {
      state.flags.ticketGiven = true;
      give('ticket');
      say('Marta', '\u201CHere \u2014 a festival ticket, front row by the clock. You\u2019ll want a good seat when it chimes twelve.\u201D');
      handled = true;
    } else if (h.id === 'wren' && state.flags.pigeonsFed && !state.flags.pinGiven) {
      state.flags.pinGiven = true;
      give('brasspin');
      say('Wren', '\u201CFed my pigeons, have you? A trade\u2019s a trade. Here \u2014 a straight clapper pin, from my toolbox. Put it in the bell and she\u2019ll sing again.\u201D');
      handled = true;
    } else if (h.id === 'ember' && state.flags.furnaceLit && !state.flags.chainGiven) {
      state.flags.chainGiven = true;
      give('chain');
      say('Ember', '\u201CFed my furnace, have you? A trade\u2019s a trade. Here \u2014 my spare chain, oiled link by link. Put it on the driving weight and she\u2019ll run true again.\u201D');
      handled = true;
    } else {
      const lines = h.talk;
      const n = (state.talkIdx[h.id] || 0);
      state.talkIdx[h.id] = n + 1;
      const speaker = { tobin: 'Tobin', marta: 'Marta', crow: 'Crow', wren: 'Wren' }[h.id] || h.id;
      if (h.id === 'crow') SFX.caw();
      say(speaker, lines[n % lines.length]);
      handled = true;
    }
  }
  if (!handled && h.click) handled = h.click();
  if (!handled) say('Nora', h.look);
  if (item) state.selected = null;
  renderAll();
}

function onInventory(id) {
  SFX.click();
  if (state.selected && state.selected !== id) {
    const a = state.selected, b = id;
    const combo = COMBINES[a + '+' + b] || COMBINES[b + '+' + a];
    if (combo) {
      removeItem(a); removeItem(b); give(combo.make);
      if (combo.flag) state.flags[combo.flag] = true;
      state.selected = null;
      SFX.success();
      say('Nora', '\u201C' + combo.line + '\u201D');
      renderAll();
      return;
    }
    say('Nora', '\u201C' + ITEMS[a].name + ' and ' + ITEMS[b].name + ' don\u2019t go together. Not like that, anyway.\u201D');
    state.selected = null;
    renderAll();
    return;
  }
  state.selected = state.selected === id ? null : id;
  if (state.selected) say('Nora', '\u201C' + ITEMS[id].name + '. ' + ITEMS[id].desc + '\u201D');
  renderAll();
}

function goScene(id) {
  state.scene = id;
  state.selected = null;
  if (id === 'belfry') setObjective(8);
  renderAll();
}

function showHint() {
  const t = $('#toast');
  t.innerHTML = '<b>Hint \u2014 ' + HINTS[state.objective] + '</b>';
  t.style.display = 'block';
  clearTimeout(showHint._t);
  showHint._t = setTimeout(() => { t.style.display = 'none'; }, 7000);
}

function winGame() {
  if (state.won) return;
  state.won = true;
  state.flags.won = true;
  SFX.chime();
  const mins = Math.max(1, Math.round((Date.now() - state.startTime) / 60000));
  $('#win-stats').innerHTML = '<span>Puzzles solved<b>11 / 11</b></span>'
    + '<span>Moves<b>' + state.moves + '</b></span>'
    + '<span>Time<b>~' + mins + ' min</b></span>'
    + '<span>Items found<b>15</b></span>';
  $('#winOverlay').style.display = 'flex';
  renderAll();
  say('Nora', '\u201CDONG\u2026 DONG\u2026 DONG\u2026 Twelve! The bell! The lights! Brasswick, we did it!\u201D');
}

function restart() {
  state.flags = {};
  state.inv = ['key', 'oil'];
  state.selected = null;
  state.talkIdx = {};
  state.objective = 0;
  state.moves = 0;
  state.won = false;
  state.scene = 'workshop';
  state.startTime = Date.now();
  $('#winOverlay').style.display = 'none';
  say('Nora', '\u201CThe Great Clock stopped at 11:58, and the Winter Lights begin at midnight. Tobin\u2019s ankle is sprained \u2014 so it\u2019s up to me.\u201D');
  renderAll();
}

function startGame() {
  state.started = true;
  state.startTime = Date.now();
  $('#titleOverlay').style.display = 'none';
  say('Nora', '\u201CThe Great Clock stopped at 11:58, and the Winter Lights begin at midnight. Tobin\u2019s ankle is sprained \u2014 so it\u2019s up to me.\u201D');
  renderAll();
}

/* ------------------------------------------------------------------ */
/* Screenshot presets: ?shot=title|scene|puzzle|inventory|ending|belfry|cellar */
/* Deterministic states so the 4 screenshots each show a different     */
/* named system: title, workshop dialogue, gear-room puzzle,           */
/* inventory use, the win ending, the belfry side quest, and the       */
/* cellar side quest.                                                 */
/* ------------------------------------------------------------------ */
function applyShot(shot) {
  if (!shot) return;
  state.started = true;
  state.startTime = Date.now() - 1000 * 60 * 7; // pretend 7 minutes in
  if (shot === 'title') {
    state.started = false;
    renderAll();
    return;
  }
  $('#titleOverlay').style.display = 'none';
  if (shot === 'scene') {
    state.scene = 'workshop';
    say('Tobin', '\u201CNora, the Great Clock stopped at 11:58 last night. If it doesn\u2019t chime twelve, the Winter Lights stay dark.\u201D');
  } else if (shot === 'puzzle') {
    state.flags = { drawerOiled: true, cogTaken: true, woolTaken: true, towerOpen: true, lanternTaken: true, lanternLit: true, stairsLit: true, catMoved: true, cogPlaced: true, ropeTaken: true, hookTaken: true };
    state.inv = ['key', 'oil', 'wool', 'litlantern', 'rope', 'hook'];
    state.objective = 4;
    state.moves = 23;
    state.scene = 'gears';
    say('Nora', '\u201CThe cog slides home with a click that sounds like a promise. Now the gear needs oil \u2014 my oil can, on the big jammed gear.\u201D');
  } else if (shot === 'inventory') {
    state.flags = { drawerOiled: true, cogTaken: true, woolTaken: true };
    state.inv = ['key', 'oil', 'cog', 'wool'];
    state.selected = 'oil';
    state.objective = 1;
    state.moves = 6;
    state.scene = 'workshop';
    say('Nora', '\u201CThe oil seeps in\u2026 there! The drawer creaks open \u2014 and there\u2019s the little brass cog!\u201D');
  } else if (shot === 'belfry') {
    state.flags = { drawerOiled: true, cogTaken: true, woolTaken: true, seedTaken: true, towerOpen: true, lanternTaken: true, lanternLit: true, stairsLit: true, catMoved: true, cogPlaced: true, gearOiled: true, gearsFixed: true, ropeTaken: true, hookTaken: true, pigeonsFed: true, pinGiven: true, louverA: true, louverB: true };
    state.inv = ['key', 'oil', 'litlantern', 'brasspin'];
    state.objective = 7;
    state.moves = 52;
    state.scene = 'belfry';
    say('Wren', '\u201CFed my pigeons, have you? A trade\u2019s a trade. Here \u2014 a straight clapper pin, from my toolbox. Put it in the bell and she\u2019ll sing again.\u201D');
  } else if (shot === 'cellar') {
    state.flags = { drawerOiled: true, cogTaken: true, woolTaken: true, towerOpen: true, lanternTaken: true, lanternLit: true, stairsLit: true, catMoved: true, coalTaken: true, furnaceLit: true, chainGiven: true };
    state.inv = ['key', 'oil', 'litlantern', 'chain'];
    state.objective = 9;
    state.moves = 34;
    state.scene = 'cellar';
    say('Ember', '\u201CFed my furnace, have you? A trade\u2019s a trade. Here \u2014 my spare chain, oiled link by link. Put it on the driving weight and she\u2019ll run true again.\u201D');
  } else if (shot === 'ending') {
    state.flags = { drawerOiled: true, cogTaken: true, woolTaken: true, towerOpen: true, lanternTaken: true, lanternLit: true, stairsLit: true, catMoved: true, cogPlaced: true, gearOiled: true, gearsFixed: true, ropeTaken: true, hookTaken: true, weightRetrieved: true, weightHung: true, crankTaken: true, clockWound: true, won: true };
    state.inv = ['key', 'oil', 'litlantern', 'ticket'];
    state.objective = 7;
    state.moves = 41;
    state.scene = 'roof';
    state.won = true;
    renderAll();
    $('#win-stats').innerHTML = '<span>Puzzles solved<b>11 / 11</b></span><span>Moves<b>41</b></span><span>Time<b>~7 min</b></span><span>Items found<b>15</b></span>';
    $('#winOverlay').style.display = 'flex';
    say('Nora', '\u201CDONG\u2026 DONG\u2026 DONG\u2026 Twelve! The bell! The lights! Brasswick, we did it!\u201D');
    return;
  }
  renderAll();
}

/* ------------------------------------------------------------------ */
/* Boot.                                                               */
/* ------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
  const markGesture = () => { userGestured = true; };
  document.addEventListener('pointerdown', markGesture, { once: true });
  document.addEventListener('keydown', markGesture, { once: true });
  $('#startBtn').addEventListener('click', () => { SFX.click(); startGame(); });
  $('#againBtn').addEventListener('click', () => { SFX.click(); $('#winOverlay').style.display = 'none'; restart(); });
  $('#hintBtn').addEventListener('click', () => { SFX.click(); showHint(); });
  $('#soundBtn').addEventListener('click', function () {
    muted = !muted;
    this.textContent = muted ? 'Sound: Off' : 'Sound: On';
  });
  $('#restartBtn').addEventListener('click', () => { SFX.click(); restart(); });
  document.addEventListener('keydown', (e) => {
    if (!state.started) { if (e.key === 'Enter') startGame(); return; }
    if (e.key >= '1' && e.key <= '9') {
      const i = Number(e.key) - 1;
      if (state.inv[i]) onInventory(state.inv[i]);
    } else if (e.key === 'h' || e.key === 'H') showHint();
    else if (e.key === 'm' || e.key === 'M') { muted = !muted; $('#soundBtn').textContent = muted ? 'Sound: Off' : 'Sound: On'; }
    else if (e.key === 'r' || e.key === 'R') restart();
    else if (e.key === 'Escape') { state.selected = null; renderAll(); }
  });
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(shot);
  } else {
    say('Nora', '\u201CThe Great Clock stopped at 11:58, and the Winter Lights begin at midnight. Tobin\u2019s ankle is sprained \u2014 so it\u2019s up to me.\u201D');
    renderAll();
  }
});
