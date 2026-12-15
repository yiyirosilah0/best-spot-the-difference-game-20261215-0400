// Shared canvas drawing helpers for Mirror Market.
// Every scene painter builds on these small, named primitives so the
// three pictures share one warm, outlined, storybook style.

export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

export function radialGlow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function circle(ctx, x, y, r, fill, stroke, lineWidth = 2) {
  ellipse(ctx, x, y, r, r, fill, stroke, lineWidth);
}

export function polygon(ctx, points, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.lineJoin = 'round'; ctx.stroke(); }
}

export function thickLine(ctx, x1, y1, x2, y2, color, width, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function curvedLine(ctx, x1, y1, cx, cy, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ellipse(ctx, x, y, rx, ry, `rgba(30,18,40,${alpha})`);
}

export function label(ctx, text, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function sansLabel(ctx, text, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function star(ctx, x, y, r, fill, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function gear(ctx, x, y, r, teeth, fill, stroke, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts = [
      [a, r * 0.78], [a + step * 0.28, r * 0.78], [a + step * 0.38, r],
      [a + step * 0.62, r], [a + step * 0.72, r * 0.78],
    ];
    for (const [ang, rad] of pts) {
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0 && ang === a) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, 0, 0, r * 0.34, '#2b2033', stroke, 2);
  circle(ctx, 0, 0, r * 0.13, fill, stroke, 1.5);
  ctx.restore();
}

export function clockFace(ctx, x, y, r, hourAngle, minuteAngle, rim, face = '#fff6df') {
  circle(ctx, x, y, r, face, rim, Math.max(3, r * 0.14));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r * 0.72 : r * 0.82;
    thickLine(ctx, x + Math.cos(a) * inner, y + Math.sin(a) * inner,
      x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, '#5a4632', i % 3 === 0 ? 2.4 : 1.2);
  }
  thickLine(ctx, x, y, x + Math.cos(hourAngle) * r * 0.52, y + Math.sin(hourAngle) * r * 0.52, '#33241c', Math.max(2.5, r * 0.11));
  thickLine(ctx, x, y, x + Math.cos(minuteAngle) * r * 0.76, y + Math.sin(minuteAngle) * r * 0.76, '#33241c', Math.max(1.8, r * 0.07));
  circle(ctx, x, y, Math.max(2, r * 0.09), '#b03a2e');
}

export function stripedAwning(ctx, x, y, w, h, colorA, colorB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 6, y + h);
    ctx.lineTo(x + i * sw + 6, y + h);
    ctx.closePath();
    ctx.fill();
  }
  // scalloped valance
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2 + 6, y + h, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,30,20,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w + 6, 3);
}

export function fruitPile(ctx, x, y, color, leafColor, rows = 3, r = 10) {
  for (let row = 0; row < rows; row++) {
    const count = rows + 2 - row;
    for (let i = 0; i < count; i++) {
      const fx = x + (i - (count - 1) / 2) * (r * 1.55);
      const fy = y - row * (r * 1.35);
      circle(ctx, fx, fy, r, color, 'rgba(70,35,15,0.6)', 1.4);
      ellipse(ctx, fx - r * 0.32, fy - r * 0.35, r * 0.28, r * 0.16, 'rgba(255,255,255,0.55)');
    }
  }
  ellipse(ctx, x + 4, y - rows * r * 1.35 - 2, 9, 4.5, leafColor);
}

export function woodenCrate(ctx, x, y, w, h, tone = '#a9743f') {
  roundedRect(ctx, x, y, w, h, 3, tone, '#5f3d1e', 2);
  thickLine(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, 'rgba(95,61,30,0.7)', 2);
  thickLine(ctx, x + 4, y + 3, x + w - 4, y + h - 3, 'rgba(95,61,30,0.45)', 2);
  thickLine(ctx, x + w - 4, y + 3, x + 4, y + h - 3, 'rgba(95,61,30,0.45)', 2);
}

export function hangingLantern(ctx, x, y, r, color, lit = true) {
  thickLine(ctx, x, y - r - 12, x, y - r, '#3a2a20', 2);
  if (lit) radialGlow(ctx, x, y, r * 2.6, 'rgba(255,205,110,0.5)', 'rgba(255,205,110,0)');
  ellipse(ctx, x, y, r * 0.82, r, color, '#6b3a1e', 2);
  for (const t of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(t) * r + r * 0.18, r, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(107,58,30,0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  roundedRect(ctx, x - r * 0.4, y - r - 4, r * 0.8, 6, 2, '#6b3a1e');
  thickLine(ctx, x, y + r, x, y + r + 9, '#b03a2e', 2.5);
}

export function leafyPlant(ctx, x, y, scale, greens, potColor) {
  if (potColor) polygon(ctx, [[x - 16 * scale, y], [x + 16 * scale, y], [x + 11 * scale, y + 24 * scale], [x - 11 * scale, y + 24 * scale]], potColor, 'rgba(40,25,15,0.6)', 1.6);
  const rand = seededRandom(Math.round(x * 7 + y));
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const len = (26 + rand() * 26) * scale;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    curvedLine(ctx, x, y, x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.7, ex, ey, greens[i % greens.length], 3.2 * scale);
    ellipse(ctx, ex, ey, 7 * scale, 3.6 * scale, greens[(i + 1) % greens.length]);
  }
}

export function catSilhouette(ctx, x, y, scale, fur, eyeColor = '#ffd75e', tailUp = true) {
  // sitting cat: haunch, chest, head, ears, curled tail
  ellipse(ctx, x, y, 20 * scale, 15 * scale, fur);
  ellipse(ctx, x - 2 * scale, y - 16 * scale, 13 * scale, 17 * scale, fur);
  circle(ctx, x - 2 * scale, y - 38 * scale, 12 * scale, fur);
  polygon(ctx, [[x - 13 * scale, y - 44 * scale], [x - 10 * scale, y - 58 * scale], [x - 3 * scale, y - 48 * scale]], fur);
  polygon(ctx, [[x + 9 * scale, y - 44 * scale], [x + 6 * scale, y - 58 * scale], [x - 1 * scale, y - 48 * scale]], fur);
  if (tailUp) {
    curvedLine(ctx, x + 17 * scale, y + 6 * scale, x + 34 * scale, y - 6 * scale, x + 30 * scale, y - 34 * scale, fur, 6 * scale);
  } else {
    curvedLine(ctx, x + 17 * scale, y + 8 * scale, x + 36 * scale, y + 12 * scale, x + 42 * scale, y + 2 * scale, fur, 6 * scale);
  }
  circle(ctx, x - 6 * scale, y - 39 * scale, 1.9 * scale, eyeColor);
  circle(ctx, x + 3 * scale, y - 39 * scale, 1.9 * scale, eyeColor);
  thickLine(ctx, x - 14 * scale, y + 12 * scale, x + 12 * scale, y + 12 * scale, 'rgba(0,0,0,0.25)', 2);
}

export function buntingString(ctx, x1, y1, x2, y2, sag, colors, flags = 9, skipIndex = -1, recolorIndex = -1, recolor = '#ffffff') {
  curvedLine(ctx, x1, y1, (x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2, 'rgba(50,35,25,0.8)', 1.8);
  for (let i = 0; i < flags; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / flags;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    const color = i === recolorIndex ? recolor : colors[i % colors.length];
    polygon(ctx, [[px - 9, py], [px + 9, py], [px, py + 20]], color, 'rgba(60,35,20,0.5)', 1.2);
  }
}
