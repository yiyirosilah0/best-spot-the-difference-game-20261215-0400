// The three hand-painted scenes of Mirror Market.
// Each painter draws one 604x500 picture; variant=false is the left
// picture and variant=true is its twin with ten quiet changes worked in.
// Difference coordinates are in panel space and match the painters.

import {
  seededRandom, verticalGradient, radialGlow, roundedRect, ellipse, circle,
  polygon, thickLine, curvedLine, softShadow, label, star, gear, clockFace,
  stripedAwning, fruitPile, woodenCrate, hangingLantern, leafyPlant,
  catSilhouette, buntingString,
} from './draw.js';

export const PANEL_W = 604;
export const PANEL_H = 500;

// ---------------------------------------------------------------- scene 1
// Dawn at the harbor market: stalls, boats, a clock tower and gulls.

function drawHarborSky(ctx, b) {
  verticalGradient(ctx, 0, 0, PANEL_W, 300, [
    [0, '#7fb2dd'], [0.45, '#c9d9e8'], [0.78, '#f7cf9b'], [1, '#f9b87c'],
  ]);
  radialGlow(ctx, 96, 84, 120, 'rgba(255,236,170,0.95)', 'rgba(255,236,170,0)');
  circle(ctx, 96, 84, 30, '#ffe9a8', '#f2b950', 3);
  const rand = seededRandom(41);
  for (let i = 0; i < 7; i++) {
    const cx = 60 + rand() * 500;
    const cy = 34 + rand() * 92;
    const s = 0.7 + rand() * 0.8;
    ellipse(ctx, cx, cy, 42 * s, 13 * s, 'rgba(255,250,240,0.92)');
    ellipse(ctx, cx - 26 * s, cy + 5 * s, 28 * s, 10 * s, 'rgba(255,244,226,0.9)');
    ellipse(ctx, cx + 28 * s, cy + 5 * s, 30 * s, 11 * s, 'rgba(255,244,226,0.9)');
  }
  // gulls: the twin loses the middle bird of the flock
  const gulls = [[210, 66], [258, 48], [306, 72], [352, 44], [398, 64]];
  gulls.forEach(([gx, gy], i) => {
    if (b && i === 2) return;
    curvedLine(ctx, gx - 13, gy, gx - 4, gy - 8, gx, gy, '#33506b', 2.6);
    curvedLine(ctx, gx, gy, gx + 4, gy - 8, gx + 13, gy, '#33506b', 2.6);
  });
}

function drawHarborTown(ctx, b) {
  // rooftops behind the market
  const houses = [
    [8, 196, 92, 96, '#e8b48a', '#a34a3a'], [104, 210, 80, 82, '#dfe3d2', '#7d5a43'],
    [188, 188, 96, 104, '#f0d3a4', '#96503c'], [392, 202, 88, 90, '#e6c39c', '#84503e'],
    [484, 214, 112, 78, '#d9e2da', '#6e5646'],
  ];
  for (const [hx, hy, hw, hh, wall, roof] of houses) {
    roundedRect(ctx, hx, hy, hw, hh, 3, wall, 'rgba(80,50,35,0.65)', 2);
    polygon(ctx, [[hx - 6, hy + 4], [hx + hw / 2, hy - 30], [hx + hw + 6, hy + 4]], roof, 'rgba(70,40,30,0.7)', 2);
    for (let wy = 0; wy < 2; wy++) {
      for (let wx = 0; wx < 2; wx++) {
        const lit = (wx + wy) % 2 === 0;
        roundedRect(ctx, hx + 14 + wx * (hw - 42), hy + 18 + wy * 36, 18, 24, 7,
          lit ? '#ffd98a' : '#7d99ad', '#6b4a33', 2);
      }
    }
  }
  // clock tower, centre back; its hands tell a different hour in the twin
  roundedRect(ctx, 292, 118, 84, 176, 4, '#e9cf9f', '#7a5636', 2.5);
  polygon(ctx, [[284, 122], [334, 66], [384, 122]], '#8c4a3d', '#5f3229', 2.5);
  thickLine(ctx, 334, 66, 334, 44, '#5f3229', 3);
  polygon(ctx, [[334, 44], [356, 50], [334, 57]], b ? '#2e8b8b' : '#c94f42', '#5f3229', 1.5);
  clockFace(ctx, 334, 156, 30, b ? -2.2 : -0.9, b ? 1.9 : -1.57, '#7a5636');
  roundedRect(ctx, 318, 212, 32, 46, 14, b ? '#4a5a6b' : '#ffd98a', '#7a5636', 2.5);
  thickLine(ctx, 334, 212, 334, 258, '#7a5636', 2);
  for (let i = 0; i < 5; i++) {
    roundedRect(ctx, 300 + i * 15, 268, 9, 12, 2, '#c9a86a', 'rgba(122,86,54,0.7)', 1.2);
  }
}

function drawHarborWaterAndBoats(ctx, b) {
  verticalGradient(ctx, 0, 292, PANEL_W, 52, [[0, '#5e93b5'], [1, '#3f7396']]);
  const rand = seededRandom(97);
  for (let i = 0; i < 46; i++) {
    const wx = rand() * PANEL_W;
    const wy = 298 + rand() * 40;
    curvedLine(ctx, wx, wy, wx + 9, wy - 3, wx + 18, wy, 'rgba(255,255,255,0.5)', 1.8);
  }
  // left fishing boat; its sail stripe changes colour in the twin
  softShadow(ctx, 86, 338, 62, 8, 0.18);
  polygon(ctx, [[30, 322], [142, 322], [124, 342], [48, 342]], '#8c4a3d', '#5f3229', 2.5);
  thickLine(ctx, 86, 322, 86, 252, '#5f4630', 4);
  polygon(ctx, [[90, 256], [90, 318], [132, 318]], '#fff4dc', '#9a7a52', 2);
  polygon(ctx, [[90, 282], [90, 300], [118, 300]], b ? '#2e8b8b' : '#c94f42');
  polygon(ctx, [[82, 262], [82, 318], [48, 318]], '#f3e2c2', '#9a7a52', 2);
  circle(ctx, 66, 331, 5, '#ffd98a', '#5f3229', 1.5);
  circle(ctx, 104, 331, 5, '#ffd98a', '#5f3229', 1.5);
  // right rowboat with crates
  polygon(ctx, [[452, 326], [566, 326], [546, 346], [472, 346]], '#3f6d6a', '#274a47', 2.5);
  thickLine(ctx, 508, 326, 508, 272, '#5f4630', 4);
  polygon(ctx, [[512, 276], [512, 322], [548, 322]], '#ffe9c4', '#9a7a52', 2);
  woodenCrate(ctx, 470, 306, 34, 22);
  circle(ctx, 487, 302, 9, '#e8853d', 'rgba(70,35,15,0.6)', 1.4);
  circle(ctx, 500, 304, 8, '#d94f3d', 'rgba(70,35,15,0.6)', 1.4);
}

function drawMarketStall(ctx, x, awningA, awningB, goods, b, which) {
  softShadow(ctx, x + 88, 468, 96, 12, 0.2);
  thickLine(ctx, x + 8, 372, x + 8, 462, '#6b4a33', 6);
  thickLine(ctx, x + 168, 372, x + 168, 462, '#6b4a33', 6);
  roundedRect(ctx, x, 408, 176, 54, 4, '#8a5a36', '#5f3d1e', 2.5);
  for (let i = 0; i < 5; i++) {
    thickLine(ctx, x + 8 + i * 40, 412, x + 8 + i * 40, 458, 'rgba(95,61,30,0.55)', 2);
  }
  stripedAwning(ctx, x - 8, 344, 188, 30, awningA, awningB, 7);
  if (goods === 'fruit') {
    fruitPile(ctx, x + 42, 402, '#f08a2e', '#4e7d3a');
    fruitPile(ctx, x + 92, 402, b && which === 'left' ? '#9fbf3f' : '#d94f3d', '#4e7d3a');
    fruitPile(ctx, x + 140, 402, '#f5c542', '#5d8a42', 2);
  } else if (goods === 'bread') {
    for (let i = 0; i < 4; i++) {
      ellipse(ctx, x + 34 + i * 38, 398, 17, 10, '#d99a4e', '#96662c', 2);
      thickLine(ctx, x + 26 + i * 38, 394, x + 34 + i * 38, 390, '#96662c', 2);
      thickLine(ctx, x + 36 + i * 38, 394, x + 44 + i * 38, 390, '#96662c', 2);
    }
    for (let i = 0; i < 3; i++) {
      circle(ctx, x + 52 + i * 40, 376, 12, '#e8b166', '#96662c', 2);
      star(ctx, x + 52 + i * 40, 376, 5, '#b57a34', 5);
    }
  } else {
    // jars of preserves and bottles
    const jarColors = ['#c94f42', '#e8853d', '#7d9b3a', '#8e4a7d', '#2e8b8b'];
    jarColors.forEach((color, i) => {
      const jx = x + 28 + i * 32;
      roundedRect(ctx, jx - 11, 372, 22, 34, 6, color, 'rgba(60,35,20,0.65)', 2);
      roundedRect(ctx, jx - 8, 364, 16, 9, 3, '#e8dcc0', '#9a7a52', 1.6);
      ellipse(ctx, jx - 4, 384, 3.5, 8, 'rgba(255,255,255,0.5)');
    });
  }
}

function drawHarborMarket(ctx, b) {
  drawHarborSky(ctx, b);
  drawHarborTown(ctx, b);
  drawHarborWaterAndBoats(ctx, b);
  // quay and cobbles
  verticalGradient(ctx, 0, 344, PANEL_W, 156, [[0, '#cbb59a'], [1, '#a98a68']]);
  const rand = seededRandom(123);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rand() * PANEL_W, 356 + rand() * 138, 13 + rand() * 14, 5 + rand() * 4,
      'rgba(120,92,64,0.28)');
  }
  drawMarketStall(ctx, 14, '#c94f42', '#fff1d6', 'fruit', b, 'left');
  // middle stall: its awning swaps teal for plum in the twin
  drawMarketStall(ctx, 214, b ? '#8e4a7d' : '#2e8b8b', '#fff1d6', 'bread', b, 'mid');
  drawMarketStall(ctx, 414, '#e0a32e', '#fff1d6', 'jars', b, 'right');
  // bunting across the stalls; one flag is recoloured in the twin
  buntingString(ctx, 24, 330, 300, 322, 20,
    ['#c94f42', '#f5c542', '#2e8b8b', '#e8853d'], 8, -1, b ? 5 : -1, '#8e4a7d');
  buntingString(ctx, 300, 322, 584, 330, 20,
    ['#2e8b8b', '#e8853d', '#c94f42', '#f5c542'], 8);
  // lanterns on a wire; the twin is missing the third
  curvedLine(ctx, 40, 300, 302, 336, 566, 300, 'rgba(50,35,25,0.75)', 1.8);
  const lanterns = [[110, 314, '#e8853d'], [205, 326, '#c94f42'], [302, 330, '#f5c542'],
    [398, 326, '#2e8b8b'], [492, 314, '#e8853d']];
  lanterns.forEach(([lx, ly, color], i) => {
    if (b && i === 2) return;
    hangingLantern(ctx, lx, ly, 13, color);
  });
  // foreground crates, barrels and the market cat
  woodenCrate(ctx, 196, 452, 52, 40);
  if (!(b)) star(ctx, 222, 472, 11, '#f5c542', 5);
  else circle(ctx, 222, 472, 9, '#2e8b8b', '#1f5c5c', 2);
  woodenCrate(ctx, 356, 456, 48, 36, '#96662c');
  fruitPile(ctx, 380, 452, '#d94f3d', '#4e7d3a', 2, 9);
  ellipse(ctx, 540, 452, 22, 9, '#7a5636');
  roundedRect(ctx, 518, 452, 44, 42, 8, '#96662c', '#5f3d1e', 2.5);
  thickLine(ctx, 518, 466, 562, 466, '#5f3d1e', 3);
  thickLine(ctx, 518, 482, 562, 482, '#5f3d1e', 3);
  if (!b) catSilhouette(ctx, 540, 440, 0.62, '#3c3348');
  else catSilhouette(ctx, 64, 440, 0.62, '#3c3348');
}

const MARKET_DIFFERENCES = [
  { x: 306, y: 72, r: 30, note: 'a gull is missing' },
  { x: 345, y: 50, r: 30, note: 'the tower flag changed colour' },
  { x: 334, y: 156, r: 38, note: 'the tower clock tells another hour' },
  { x: 334, y: 235, r: 34, note: 'the tower window went dark' },
  { x: 101, y: 291, r: 34, note: 'the sail stripe changed colour' },
  { x: 302, y: 362, r: 52, note: 'the middle awning changed colour' },
  { x: 106, y: 388, r: 42, note: 'the red apples turned green' },
  { x: 302, y: 330, r: 34, note: 'a lantern is missing' },
  { x: 222, y: 472, r: 36, note: 'the crate mark changed' },
  { x: 540, y: 424, r: 44, altX: 64, altY: 424, note: 'the market cat moved' },
];

// ---------------------------------------------------------------- scene 2
// The clockmaker's workshop: gears, shelves, a cat and lamplight.

function drawWorkshopWall(ctx, b) {
  verticalGradient(ctx, 0, 0, PANEL_W, 500, [
    [0, '#5d4a5e'], [0.55, '#6e5460'], [1, '#4a3742'],
  ]);
  const rand = seededRandom(77);
  for (let i = 0; i < 26; i++) {
    roundedRect(ctx, rand() * PANEL_W, rand() * 400, 46, 20, 3, 'rgba(255,235,210,0.05)');
  }
  // arched window with the evening sky; one star is added in the twin
  roundedRect(ctx, 452, 36, 124, 196, 58, '#2c3a5e', '#3a2a20', 6);
  thickLine(ctx, 514, 40, 514, 230, '#3a2a20', 5);
  thickLine(ctx, 456, 136, 572, 136, '#3a2a20', 5);
  circle(ctx, 542, 78, 17, '#f7ead0', '#d9c49a', 2);
  circle(ctx, 536, 72, 14, '#2c3a5e');
  const stars = [[478, 66], [494, 104], [548, 150], [482, 178], [540, 196], [500, 210]];
  stars.forEach(([sx, sy]) => star(ctx, sx, sy, 4.5, '#ffe9a8', 4));
  if (b) star(ctx, 524, 116, 6, '#ffe9a8', 4);
  polygon(ctx, [[452, 232], [486, 188], [520, 232]], '#22304e');
  polygon(ctx, [[508, 232], [544, 196], [576, 232]], '#1c2942');
  // blueprint pinned to the wall; a gear sketch appears in the twin
  ctx.save();
  ctx.translate(330, 92);
  ctx.rotate(-0.03);
  roundedRect(ctx, -78, -58, 156, 116, 4, '#31577d', '#1f3a56', 3);
  ctx.strokeStyle = 'rgba(220,238,255,0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-34, -8, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-34, -8, 18, 0, Math.PI * 2); ctx.stroke();
  thickLine(ctx, -34, -8, -34, -32, 'rgba(220,238,255,0.9)', 2);
  thickLine(ctx, -34, -8, -14, 4, 'rgba(220,238,255,0.9)', 2);
  for (let i = 0; i < 4; i++) {
    thickLine(ctx, 14, -36 + i * 18, 62, -36 + i * 18, 'rgba(220,238,255,0.65)', 2);
  }
  if (b) gear(ctx, 38, 34, 17, 8, 'rgba(160,205,240,0.25)', 'rgba(220,238,255,0.9)', 0.4);
  else { ctx.beginPath(); ctx.arc(38, 34, 15, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  circle(ctx, 262, 40, 5, '#c94f42', '#7d2a20', 1.5);
  circle(ctx, 398, 40, 5, '#f5c542', '#9a7a1e', 1.5);
}

function drawWorkshopShelves(ctx, b) {
  // left shelf of clocks and jars
  roundedRect(ctx, 18, 196, 208, 12, 3, '#6b4a33', '#452d1c', 2);
  roundedRect(ctx, 18, 96, 208, 12, 3, '#6b4a33', '#452d1c', 2);
  clockFace(ctx, 58, 158, 32, -1.2, 0.6, '#8c5a2b');
  clockFace(ctx, 132, 162, 26, b ? 2.4 : -2.6, b ? -0.4 : 1.2, '#5d6d7d');
  roundedRect(ctx, 176, 140, 36, 56, 6, '#7d4a3a', '#4f2c20', 2.5);
  clockFace(ctx, 194, 162, 14, -0.6, 2.2, '#e8dcc0', '#fff6df');
  // top shelf: jars and books; one book spine changes colour
  const jarTones = ['#2e8b8b', '#c9853d', '#7d9b3a'];
  jarTones.forEach((tone, i) => {
    const jx = 44 + i * 40;
    roundedRect(ctx, jx - 13, 58, 26, 38, 7, tone, 'rgba(30,20,15,0.6)', 2);
    roundedRect(ctx, jx - 9, 50, 18, 9, 3, '#e8dcc0', '#9a7a52', 1.6);
    gear(ctx, jx, 78, 8, 7, 'rgba(255,240,210,0.75)', 'rgba(60,40,20,0.6)', i);
  });
  const bookTones = ['#a34a3a', '#31577d', b ? '#7d9b3a' : '#c9853d', '#5d4a7d'];
  bookTones.forEach((tone, i) => {
    const bx = 152 + i * 17;
    roundedRect(ctx, bx, 46 + (i % 2) * 5, 14, 50 - (i % 2) * 5, 2, tone, 'rgba(30,20,15,0.65)', 1.8);
    thickLine(ctx, bx + 3, 58 + (i % 2) * 5, bx + 11, 58 + (i % 2) * 5, 'rgba(255,240,210,0.8)', 2);
  });
  // gear cluster on the wall; the big gear turns brass-to-copper
  gear(ctx, 282, 212, 40, 12, b ? '#b87333' : '#c9a227', '#6b4a1e', 0.25);
  gear(ctx, 340, 238, 27, 10, '#9aa5ad', '#5d6d7d', 0.7);
  gear(ctx, 252, 262, 21, 9, '#8c5a2b', '#5a3a1c', 1.1);
  gear(ctx, 386, 196, 19, 9, '#c9a227', '#6b4a1e', 0.1);
  // hanging pocket watches
  [[428, 66], [428, 128]].forEach(([px, py], i) => {
    curvedLine(ctx, px, py - 44, px + 16, py - 22, px, py - 12, '#c9a227', 2);
    circle(ctx, px, py, 17, '#e8dcc0', '#c9a227', 4);
    clockFace(ctx, px, py, 13, i === 0 ? -1.9 : 0.4, i === 0 ? 0.9 : -2.2, '#c9a227');
  });
}

function drawWorkshopBench(ctx, b) {
  // floor and rug
  verticalGradient(ctx, 0, 410, PANEL_W, 90, [[0, '#5a4232'], [1, '#42301f']]);
  for (let i = 0; i < 8; i++) thickLine(ctx, i * 86, 410, i * 86 - 30, 500, 'rgba(30,20,12,0.5)', 2);
  ellipse(ctx, 302, 466, 196, 30, '#7d3a44', '#5d2830', 3);
  ellipse(ctx, 302, 466, 158, 21, '#96604a');
  ellipse(ctx, 302, 466, 112, 13, '#7d3a44');
  // grandfather clock, right; its pendulum bob changes shape
  roundedRect(ctx, 486, 238, 92, 226, 8, '#6b4226', '#452a16', 3);
  roundedRect(ctx, 496, 250, 72, 76, 34, '#7d4f2c', '#452a16', 2.5);
  clockFace(ctx, 532, 288, 29, -1.05, 0.35, '#c9a227');
  roundedRect(ctx, 504, 340, 56, 104, 6, '#3a2c22', '#452a16', 2.5);
  thickLine(ctx, 532, 344, 532, 414, '#c9a227', 3);
  if (b) star(ctx, 532, 424, 15, '#f5c542', 5);
  else circle(ctx, 532, 424, 13, '#f5c542', '#9a7a1e', 2.5);
  // workbench
  softShadow(ctx, 240, 456, 216, 14, 0.25);
  roundedRect(ctx, 36, 338, 408, 20, 4, '#8a5a36', '#5a3a1c', 2.5);
  roundedRect(ctx, 52, 358, 18, 92, 3, '#6b4226', '#452a16', 2);
  roundedRect(ctx, 410, 358, 18, 92, 3, '#6b4226', '#452a16', 2);
  roundedRect(ctx, 70, 372, 340, 12, 3, '#75502e', '#4f3319', 2);
  // bench-top clutter: open clock, tools, mug, screws
  circle(ctx, 112, 318, 30, '#e8dcc0', '#8c5a2b', 5);
  gear(ctx, 100, 312, 15, 9, '#c9a227', '#6b4a1e', 0.5);
  gear(ctx, 126, 326, 11, 8, '#9aa5ad', '#5d6d7d', 1.2);
  gear(ctx, 118, 300, 9, 8, '#b87333', '#6b4a1e', 0.2);
  if (!b) {
    // screwdriver resting by the open clock; gone in the twin
    thickLine(ctx, 158, 330, 196, 318, '#9aa5ad', 4);
    roundedRect(ctx, 194, 310, 30, 13, 6, '#c94f42', '#7d2a20', 2);
  }
  // magnifier on a stand
  thickLine(ctx, 268, 338, 268, 300, '#3a2c22', 5);
  circle(ctx, 268, 282, 24, 'rgba(190,225,245,0.4)', '#c9a227', 5);
  ellipse(ctx, 259, 273, 8, 5, 'rgba(255,255,255,0.65)');
  // desk lamp; its shade swaps green for red in the twin
  thickLine(ctx, 372, 338, 372, 286, '#3a2c22', 6);
  thickLine(ctx, 372, 286, 340, 262, '#3a2c22', 6);
  polygon(ctx, [[312, 276], [356, 246], [376, 272], [332, 296]], b ? '#a34a3a' : '#2e6d5a', '#22332c', 2.5);
  radialGlow(ctx, 340, 292, 74, 'rgba(255,214,130,0.55)', 'rgba(255,214,130,0)');
  circle(ctx, 340, 288, 8, '#ffe9a8');
  // mug with steam, scattered screws, a small plant
  roundedRect(ctx, 206, 312, 30, 26, 5, '#31577d', '#1f3a56', 2.5);
  ctx.beginPath(); ctx.arc(240, 325, 9, -1.2, 1.2); ctx.strokeStyle = '#1f3a56'; ctx.lineWidth = 4; ctx.stroke();
  curvedLine(ctx, 216, 306, 210, 294, 218, 284, 'rgba(255,255,255,0.75)', 2.4);
  curvedLine(ctx, 228, 306, 234, 294, 226, 284, 'rgba(255,255,255,0.75)', 2.4);
  const rand = seededRandom(31);
  for (let i = 0; i < 12; i++) {
    circle(ctx, 150 + rand() * 240, 330 + rand() * 6, 2.4, '#c9d2d8');
  }
  leafyPlant(ctx, b ? 428 : 452, 306, 0.72, ['#4e7d3a', '#6da34e', '#3c6630'], '#a34a3a');
  // the workshop cat on the rug; its tail drops in the twin
  catSilhouette(ctx, 150, 452, 0.95, '#2e2a38', '#ffd75e', !b);
  label(ctx, 'EST. 1897 · REPAIRS WHILE YOU WAIT', 240, 486, 12.5, 'rgba(255,235,205,0.8)');
}

function drawClockmakersWorkshop(ctx, b) {
  drawWorkshopWall(ctx, b);
  drawWorkshopShelves(ctx, b);
  drawWorkshopBench(ctx, b);
}

const WORKSHOP_DIFFERENCES = [
  { x: 524, y: 116, r: 32, note: 'a star appeared in the window' },
  { x: 368, y: 126, r: 36, note: 'the blueprint sketch changed' },
  { x: 132, y: 162, r: 38, note: 'a shelf clock tells another time' },
  { x: 193, y: 70, r: 34, note: 'a book spine changed colour' },
  { x: 282, y: 212, r: 48, note: 'the big gear turned copper' },
  { x: 190, y: 320, r: 40, note: 'the screwdriver is missing' },
  { x: 344, y: 270, r: 44, note: 'the lamp shade changed colour' },
  { x: 532, y: 424, r: 38, note: 'the pendulum bob became a star' },
  { x: 150, y: 412, r: 52, note: 'the cat lowered its tail' },
  { x: 440, y: 292, r: 48, note: 'the bench plant moved' },
];

// ---------------------------------------------------------------- scene 3
// Night garden observatory: telescope, fountain, owl and fireflies.

function drawObservatorySky(ctx, b) {
  verticalGradient(ctx, 0, 0, PANEL_W, 360, [
    [0, '#141c3d'], [0.55, '#27335e'], [0.85, '#3d4470'], [1, '#565a82'],
  ]);
  const rand = seededRandom(2024);
  for (let i = 0; i < 130; i++) {
    const sx = rand() * PANEL_W;
    const sy = rand() * 300;
    const sr = 0.8 + rand() * 1.7;
    circle(ctx, sx, sy, sr, `rgba(255,246,220,${0.45 + rand() * 0.55})`);
  }
  // a small constellation; the twin gains its brightest star
  const constellation = [[120, 70], [158, 52], [196, 76], [228, 58]];
  for (let i = 0; i < constellation.length - 1; i++) {
    thickLine(ctx, constellation[i][0], constellation[i][1],
      constellation[i + 1][0], constellation[i + 1][1], 'rgba(200,215,255,0.4)', 1.4);
  }
  constellation.forEach(([sx, sy]) => star(ctx, sx, sy, 5, '#fff3cf', 4));
  if (b) star(ctx, 176, 96, 7.5, '#ffe9a8', 4);
  // crescent moon; its crater pattern changes in the twin
  radialGlow(ctx, 512, 76, 92, 'rgba(255,240,200,0.5)', 'rgba(255,240,200,0)');
  circle(ctx, 512, 76, 34, '#f7ead0', '#d9c49a', 2);
  circle(ctx, 528, 64, 29, '#1d2750');
  if (b) {
    circle(ctx, 498, 92, 5, 'rgba(190,165,120,0.8)');
    circle(ctx, 490, 70, 3.6, 'rgba(190,165,120,0.8)');
  } else {
    circle(ctx, 502, 60, 4.4, 'rgba(190,165,120,0.8)');
  }
  // distant hills and pines
  polygon(ctx, [[0, 300], [110, 252], [230, 300], [340, 262], [470, 300], [604, 266], [604, 360], [0, 360]], '#232c4a');
  const pine = (px, py, s) => {
    thickLine(ctx, px, py, px, py - 14 * s, '#17203a', 4 * s);
    polygon(ctx, [[px - 17 * s, py - 10 * s], [px, py - 52 * s], [px + 17 * s, py - 10 * s]], '#1d2f3a');
    polygon(ctx, [[px - 13 * s, py - 30 * s], [px, py - 66 * s], [px + 13 * s, py - 30 * s]], '#24404a');
  };
  pine(38, 318, 1); pine(84, 326, 0.8); pine(548, 322, 0.95); pine(584, 330, 0.75); pine(292, 318, 0.7);
}

function drawObservatoryBuilding(ctx, b) {
  // stone observatory tower with a slit dome, left
  softShadow(ctx, 118, 452, 96, 13, 0.3);
  roundedRect(ctx, 52, 268, 132, 182, 8, '#6d6a80', '#45425a', 3);
  const rand = seededRandom(55);
  for (let i = 0; i < 22; i++) {
    roundedRect(ctx, 58 + rand() * 116, 278 + rand() * 160, 22, 11, 4, 'rgba(255,255,255,0.09)');
  }
  ctx.beginPath();
  ctx.arc(118, 270, 74, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#8a7f9e';
  ctx.fill();
  ctx.strokeStyle = '#554e6e';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(118, 270, 74 - i * 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = 'rgba(85,78,110,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // dome slit, open toward the stars
  polygon(ctx, [[128, 198], [150, 206], [140, 270], [122, 270]], '#141c3d', '#554e6e', 2.5);
  star(ctx, 136, 224, 4.5, '#ffe9a8', 4);
  // arched door and a window whose light changes in the twin
  roundedRect(ctx, 94, 376, 48, 74, 22, '#4a3527', '#2e2018', 3);
  circle(ctx, 132, 416, 4, '#f5c542');
  roundedRect(ctx, 66, 300, 34, 44, 15, b ? '#2c3550' : '#ffd98a', '#45425a', 3);
  thickLine(ctx, 83, 300, 83, 344, '#45425a', 2.5);
  roundedRect(ctx, 140, 308, 30, 38, 13, '#ffd98a', '#45425a', 3);
  thickLine(ctx, 155, 308, 155, 346, '#45425a', 2.5);
  // telescope on the lawn; its brass band turns teal in the twin
  softShadow(ctx, 330, 452, 84, 11, 0.3);
  thickLine(ctx, 330, 398, 296, 452, '#3a2c22', 7);
  thickLine(ctx, 330, 398, 364, 452, '#3a2c22', 7);
  thickLine(ctx, 330, 398, 330, 454, '#3a2c22', 6);
  ctx.save();
  ctx.translate(330, 392);
  ctx.rotate(-0.62);
  roundedRect(ctx, -16, -96, 32, 112, 9, '#7d4a3a', '#4f2c20', 3);
  roundedRect(ctx, -19, -104, 38, 18, 6, b ? '#2e8b8b' : '#c9a227', '#6b4a1e', 2.5);
  roundedRect(ctx, -17, -52, 34, 13, 4, '#c9a227', '#6b4a1e', 2);
  roundedRect(ctx, -17, -14, 34, 12, 4, '#c9a227', '#6b4a1e', 2);
  circle(ctx, 0, -96, 11, '#bfe3f5', '#4f2c20', 2.5);
  ctx.restore();
  circle(ctx, 330, 398, 11, '#c9a227', '#6b4a1e', 2.5);
}

function drawObservatoryGarden(ctx, b) {
  verticalGradient(ctx, 0, 336, PANEL_W, 164, [[0, '#2e4a3a'], [1, '#1d3328']]);
  const rand = seededRandom(808);
  for (let i = 0; i < 120; i++) {
    const gx = rand() * PANEL_W;
    const gy = 350 + rand() * 146;
    curvedLine(ctx, gx, gy, gx + 2, gy - 7, gx + 5, gy - 10, 'rgba(120,190,130,0.5)', 1.6);
  }
  // stepping-stone path to the door
  [[118, 466, 34], [150, 482, 40], [196, 492, 46], [252, 496, 40]].forEach(([sx, sy, sw]) => {
    ellipse(ctx, sx, sy, sw / 2, 9, '#8d8a9e', '#5c5970', 2);
  });
  // fountain, right; its water arc rises higher in the twin
  softShadow(ctx, 492, 456, 92, 12, 0.3);
  ellipse(ctx, 492, 436, 84, 20, '#5d7d94', '#3d556b', 3);
  ellipse(ctx, 492, 432, 70, 15, '#8fc3dd');
  roundedRect(ctx, 408, 436, 168, 20, 6, '#6d6a80', '#45425a', 2.5);
  roundedRect(ctx, 482, 372, 20, 62, 5, '#6d6a80', '#45425a', 2.5);
  ellipse(ctx, 492, 372, 40, 11, '#5d7d94', '#3d556b', 2.5);
  ellipse(ctx, 492, 369, 31, 8, '#a8d4ea');
  const arcTop = b ? 300 : 322;
  curvedLine(ctx, 492, 360, 452, arcTop, 442, 428, 'rgba(168,212,234,0.9)', 3.4);
  curvedLine(ctx, 492, 360, 532, arcTop, 542, 428, 'rgba(168,212,234,0.9)', 3.4);
  curvedLine(ctx, 492, 358, 492, arcTop + 16, 492, 366, 'rgba(200,232,250,0.95)', 3.6);
  for (let i = 0; i < 9; i++) {
    circle(ctx, 442 + rand() * 100, 420 + rand() * 12, 2.2, 'rgba(220,242,255,0.9)');
  }
  // flower beds; one cluster blooms violet instead of rose in the twin
  const bed = (cx, cy, tones) => {
    ellipse(ctx, cx, cy, 62, 17, '#24402e');
    const r2 = seededRandom(Math.round(cx));
    for (let i = 0; i < 16; i++) {
      const fx = cx - 52 + r2() * 104;
      const fy = cy - 8 + r2() * 14;
      thickLine(ctx, fx, fy + 8, fx, fy, '#3c6630', 2);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.6, tones[i % tones.length]);
      }
      circle(ctx, fx, fy, 2.6, '#ffe9a8');
    }
  };
  bed(238, 446, b ? ['#9b6dd6', '#b18fe0', '#7d4ab0'] : ['#e06a8a', '#eda0b5', '#c94f6d']);
  bed(402, 472, ['#f5c542', '#f0a83d', '#fff1d6']);
  // mushrooms by the path; the twin grows a third
  const mushroom = (mx, my, s) => {
    roundedRect(ctx, mx - 4 * s, my - 12 * s, 8 * s, 13 * s, 3, '#f0e2c8');
    ctx.beginPath(); ctx.arc(mx, my - 11 * s, 13 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#c94f42'; ctx.fill();
    circle(ctx, mx - 5 * s, my - 17 * s, 2.4 * s, '#fff1d6');
    circle(ctx, mx + 5 * s, my - 14 * s, 1.9 * s, '#fff1d6');
  };
  mushroom(206, 470, 1);
  mushroom(228, 476, 0.72);
  if (b) mushroom(184, 478, 0.85);
  // string lights between two posts; one bulb changes colour
  thickLine(ctx, 196, 452, 196, 356, '#3a2c22', 6);
  thickLine(ctx, 452, 452, 452, 356, '#3a2c22', 6);
  curvedLine(ctx, 196, 358, 324, 402, 452, 358, 'rgba(20,16,30,0.85)', 2);
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const bx = 196 + 256 * t;
    const by = 358 + 44 * 4 * t * (1 - t) * 0.55;
    const tone = b && i === 3 ? '#7dd6c9' : '#ffd98a';
    radialGlow(ctx, bx, by + 10, 22, 'rgba(255,214,130,0.5)', 'rgba(255,214,130,0)');
    thickLine(ctx, bx, by, bx, by + 6, '#3a2c22', 2);
    circle(ctx, bx, by + 12, 6, tone, '#9a7a1e', 1.6);
  }
  // owl on a branch, top right; it closes its eyes in the twin
  curvedLine(ctx, 604, 196, 548, 214, 492, 206, '#3a2c22', 9);
  leafyPlant(ctx, 566, 196, 0.8, ['#2e5a44', '#3c7256', '#244a38'], null);
  ellipse(ctx, 530, 176, 21, 27, '#8a6a4a', '#5a422a', 2.5);
  ellipse(ctx, 530, 186, 13, 17, '#d9c49a');
  polygon(ctx, [[514, 156], [518, 140], [526, 152]], '#8a6a4a', '#5a422a', 2);
  polygon(ctx, [[546, 156], [542, 140], [534, 152]], '#8a6a4a', '#5a422a', 2);
  circle(ctx, 522, 166, 8.5, '#f7ead0', '#5a422a', 2);
  circle(ctx, 538, 166, 8.5, '#f7ead0', '#5a422a', 2);
  if (b) {
    curvedLine(ctx, 516, 166, 522, 170, 528, 166, '#3a2c22', 2.6);
    curvedLine(ctx, 532, 166, 538, 170, 544, 166, '#3a2c22', 2.6);
  } else {
    circle(ctx, 522, 166, 3.6, '#241a12');
    circle(ctx, 538, 166, 3.6, '#241a12');
  }
  polygon(ctx, [[526, 176], [534, 176], [530, 183]], '#e0a32e');
  // fireflies drifting over the lawn; two extra in the twin
  const flies = [[262, 392], [300, 420], [368, 404], [420, 386], [238, 424], [386, 438]];
  flies.forEach(([fx, fy]) => {
    radialGlow(ctx, fx, fy, 13, 'rgba(255,240,160,0.75)', 'rgba(255,240,160,0)');
    circle(ctx, fx, fy, 2.6, '#fff3b0');
  });
  if (b) {
    [[330, 380], [448, 420]].forEach(([fx, fy]) => {
      radialGlow(ctx, fx, fy, 13, 'rgba(255,240,160,0.75)', 'rgba(255,240,160,0)');
      circle(ctx, fx, fy, 2.6, '#fff3b0');
    });
  }
}

function drawNightObservatory(ctx, b) {
  drawObservatorySky(ctx, b);
  drawObservatoryGarden(ctx, b);
  drawObservatoryBuilding(ctx, b);
}

const OBSERVATORY_DIFFERENCES = [
  { x: 176, y: 96, r: 34, note: 'a bright star joined the constellation' },
  { x: 500, y: 80, r: 42, note: 'the moon craters moved' },
  { x: 83, y: 322, r: 40, note: 'a tower window went dark' },
  { x: 274, y: 314, r: 44, note: 'the telescope band changed colour' },
  { x: 492, y: 332, r: 52, note: 'the fountain spray rose higher' },
  { x: 238, y: 446, r: 58, note: 'the rose bed turned violet' },
  { x: 196, y: 466, r: 40, note: 'a third mushroom grew' },
  { x: 324, y: 396, r: 38, note: 'a string-light bulb turned teal' },
  { x: 530, y: 166, r: 42, note: 'the owl closed its eyes' },
  { x: 330, y: 380, r: 40, note: 'extra fireflies appeared' },
];

// ---------------------------------------------------------------- catalogue

export const SCENES = [
  {
    id: 'market',
    name: 'Scene 1 · Dawn Harbor Market',
    shortName: 'Harbor Market',
    seconds: 180,
    paint: drawHarborMarket,
    differences: MARKET_DIFFERENCES,
  },
  {
    id: 'workshop',
    name: 'Scene 2 · The Clockmaker\u2019s Workshop',
    shortName: 'Clock Workshop',
    seconds: 210,
    paint: drawClockmakersWorkshop,
    differences: WORKSHOP_DIFFERENCES,
  },
  {
    id: 'observatory',
    name: 'Scene 3 · Night Garden Observatory',
    shortName: 'Observatory',
    seconds: 240,
    paint: drawNightObservatory,
    differences: OBSERVATORY_DIFFERENCES,
  },
];
