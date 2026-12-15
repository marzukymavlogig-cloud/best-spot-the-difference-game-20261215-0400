// Scene painters. Every picture is drawn from code on a 560x500 panel —
// no image files. drawScene(ctx, levelId, side) paints side A (0) or the
// altered twin side B (1); each difference in scenes.js is applied exactly
// where its coordinates say it is, and nowhere else.

const INK = 'rgba(24,34,56,0.55)';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill, stroke = true) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
}
function poly(c, pts, fill, stroke = true) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); }
}
function line(c, x1, y1, x2, y2, col = INK, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([t, col]) => g.addColorStop(t, col));
  return g;
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  [[0, 0, 26], [24, -6, 20], [48, 0, 24], [24, 6, 24]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  });
}
function leaf(c, x, y, len, ang, fill) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
  line(c, 2, 0, len - 3, 0, 'rgba(24,34,56,0.35)', 1.4);
  c.restore();
}
function cat(c, x, y, s, fur, bow) {
  // Sitting cat, centre (x,y) at its chest; bow is a colour or null.
  ell(c, x, y + 34 * s, 34 * s, 30 * s, fur);                       // body
  c.beginPath(); c.arc(x + 40 * s, y + 52 * s, 16 * s, Math.PI * 0.9, Math.PI * 1.9);
  c.strokeStyle = fur; c.lineWidth = 11 * s; c.lineCap = 'round'; c.stroke(); // tail
  circ(c, x, y, 26 * s, fur);                                       // head
  poly(c, [[x - 24 * s, y - 14 * s], [x - 20 * s, y - 38 * s], [x - 4 * s, y - 24 * s]], fur);
  poly(c, [[x + 24 * s, y - 14 * s], [x + 20 * s, y - 38 * s], [x + 4 * s, y - 24 * s]], fur);
  poly(c, [[x - 19 * s, y - 20 * s], [x - 17 * s, y - 32 * s], [x - 9 * s, y - 23 * s]], '#f4a7b9', false);
  poly(c, [[x + 19 * s, y - 20 * s], [x + 17 * s, y - 32 * s], [x + 9 * s, y - 23 * s]], '#f4a7b9', false);
  [-12, 0, 12].forEach((dx) => line(c, x + dx * s, y - 24 * s, x + dx * s, y - 15 * s, 'rgba(24,34,56,0.45)', 2.4 * s));
  circ(c, x - 10 * s, y - 2 * s, 3.2 * s, '#182238', false);
  circ(c, x + 10 * s, y - 2 * s, 3.2 * s, '#182238', false);
  poly(c, [[x - 4 * s, y + 6 * s], [x + 4 * s, y + 6 * s], [x, y + 11 * s]], '#c73e54', false);
  line(c, x - 26 * s, y + 6 * s, x - 12 * s, y + 8 * s, 'rgba(24,34,56,0.4)', 1.4);
  line(c, x + 26 * s, y + 6 * s, x + 12 * s, y + 8 * s, 'rgba(24,34,56,0.4)', 1.4);
  ell(c, x - 16 * s, y + 60 * s, 12 * s, 7 * s, fur);
  ell(c, x + 16 * s, y + 60 * s, 12 * s, 7 * s, fur);
  if (bow) {
    poly(c, [[x, y + 24 * s], [x - 17 * s, y + 15 * s], [x - 17 * s, y + 33 * s]], bow);
    poly(c, [[x, y + 24 * s], [x + 17 * s, y + 15 * s], [x + 17 * s, y + 33 * s]], bow);
    circ(c, x, y + 24 * s, 5.5 * s, bow);
  }
}
function jar(c, x, y, w, h, contents, lid = '#c9973f') {
  rr(c, x - w / 2, y - h, w, h, 8); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  rr(c, x - w / 2 + 4, y - h + 14, w - 8, h - 18, 6); c.fillStyle = contents; c.fill();
  [[-9, -h + 26], [7, -h + 34], [-4, -h + 44], [10, -16]].forEach(([dx, dy]) =>
    circ(c, x + dx, y + dy, 5, 'rgba(255,255,255,0.35)', false));
  rr(c, x - w / 2 - 2, y - h - 9, w + 4, 12, 4); c.fillStyle = lid; c.fill(); c.stroke();
}
function bookRow(c, x, y, cols, hs) {
  let bx = x;
  cols.forEach((col, i) => {
    const w = 17 + (i % 3) * 3, h = hs[i % hs.length];
    rr(c, bx, y - h, w, h, 2); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
    line(c, bx + 3, y - h + 9, bx + w - 3, y - h + 9, 'rgba(255,244,214,0.8)', 2);
    bx += w + 3;
  });
  return bx;
}
function clockFace(c, x, y, r, hourAngle, minAngle, rim = '#7a4a2b') {
  circ(c, x, y, r, rim);
  circ(c, x, y, r - 7, '#fff6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, x + Math.sin(a) * (r - 13), y - Math.cos(a) * (r - 13),
      x + Math.sin(a) * (r - 9), y - Math.cos(a) * (r - 9), '#182238', i % 3 ? 1.6 : 3);
  }
  line(c, x, y, x + Math.sin(hourAngle) * (r - 18), y - Math.cos(hourAngle) * (r - 18), '#182238', 4.5);
  line(c, x, y, x + Math.sin(minAngle) * (r - 11), y - Math.cos(minAngle) * (r - 11), '#c73e54', 3);
  circ(c, x, y, 4, '#182238', false);
}
function gear(c, x, y, r, teeth, fill, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
    [[a, r], [a + step * 0.35, r], [a + step * 0.5, r * 0.78], [a + step * 0.85, r * 0.78]].forEach(([ang, rad], j) => {
      const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      i === 0 && j === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    });
  }
  c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  circ(c, 0, 0, r * 0.34, '#fff6e3');
  circ(c, 0, 0, r * 0.13, '#182238', false);
  c.restore();
}
function pine(c, x, y, s, col = '#2d5a43') {
  rr(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 2); c.fillStyle = '#6b4630'; c.fill();
  [[46, 0], [36, 34], [25, 64]].forEach(([w, dy]) =>
    poly(c, [[x - w * s, y - 12 * s - dy * s], [x + w * s, y - 12 * s - dy * s], [x, y - 58 * s - dy * s]], col));
  poly(c, [[x - 25 * s, y - 76 * s], [x + 25 * s, y - 76 * s], [x, y - 122 * s]], 'rgba(255,255,255,0.75)', false);
}
function lantern(c, x, y, r, col) {
  const glow = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
  glow.addColorStop(0, col + '55'); glow.addColorStop(1, col + '00');
  c.fillStyle = glow; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  ell(c, x, y, r * 0.82, r, col);
  [-0.5, 0, 0.5].forEach((t) => {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(t * 1.6)) + 1, r, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(24,34,56,0.35)'; c.lineWidth = 1.3; c.stroke();
  });
  rr(c, x - r * 0.4, y - r - 5, r * 0.8, 7, 2); c.fillStyle = '#c9973f'; c.fill(); c.strokeStyle = INK; c.stroke();
  line(c, x, y + r, x, y + r + 13, '#c73e54', 3);
  circ(c, x, y + r + 16, 3.4, '#c73e54', false);
}

// ---------------------------------------------------------------- bakery
function paintBakery(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#f9e7c8'], [0.72, '#f3d9ae'], [1, '#e8c48d']]);
  c.fillRect(0, 0, 560, 500);
  for (let x = 0; x < 560; x += 56) line(c, x, 430, x - 22, 500, 'rgba(122,74,43,0.35)', 3);
  c.fillStyle = '#d9a05b'; c.fillRect(0, 428, 560, 72);
  line(c, 0, 428, 560, 428, INK, 3);
  // bunting
  c.beginPath(); c.moveTo(8, 26); c.quadraticCurveTo(280, 74, 552, 26);
  c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  const flagCols = ['#e4572e', '#f2b134', '#1d7874', '#ef7fa5'];
  [60, 115, 170, 225, 280, 335, 390, 445, 500].forEach((x, i) => {
    const y = 26 + Math.sin((x / 560) * Math.PI) * 24;
    let col = flagCols[i % 4];
    if (B && x === 225) col = '#6c4ab6';
    poly(c, [[x - 17, y], [x + 17, y], [x, y + 32]], col);
  });
  // arched window with morning hills
  c.save();
  c.beginPath();
  c.moveTo(42, 302); c.lineTo(42, 150); c.arc(119, 150, 77, Math.PI, 0); c.lineTo(196, 302); c.closePath();
  c.clip();
  c.fillStyle = grad(c, 0, 70, 0, 302, [[0, '#aee3f5'], [0.6, '#fdf0c0'], [1, '#ffe3a3']]);
  c.fillRect(42, 70, 154, 232);
  circ(c, 160, 118, 21, '#ffd23f');
  cloud(c, 58, 112, 0.62, 'rgba(255,255,255,0.92)');
  poly(c, [[42, 302], [42, 238], [104, 206], [156, 244], [196, 222], [196, 302]], '#7fb069', false);
  poly(c, [[42, 302], [42, 268], [120, 240], [196, 272], [196, 302]], '#4c956c', false);
  [[74, 252], [150, 262]].forEach(([x, y]) => { pine(c, x, y + 18, 0.34, '#2d5a43'); });
  c.restore();
  c.beginPath();
  c.moveTo(42, 302); c.lineTo(42, 150); c.arc(119, 150, 77, Math.PI, 0); c.lineTo(196, 302); c.closePath();
  c.strokeStyle = '#7a4a2b'; c.lineWidth = 9; c.stroke();
  line(c, 119, 76, 119, 302, '#7a4a2b', 6); line(c, 42, 196, 196, 196, '#7a4a2b', 6);
  rr(c, 32, 300, 174, 13, 4); c.fillStyle = '#96613a'; c.fill(); c.strokeStyle = INK; c.stroke();
  // plant on the sill
  poly(c, [[66, 300], [96, 300], [90, 272], [72, 272]], '#c65d3b');
  [[-0.9], [-0.4], [0.1], [0.6]].forEach(([a]) => leaf(c, 81, 274, 30, -Math.PI / 2 + a, '#4c956c'));
  // shelves with jam jars, books, teapot
  [212, 298].forEach((y) => {
    rr(c, 232, y, 196, 11, 3); c.fillStyle = '#96613a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    poly(c, [[248, y + 11], [262, y + 11], [248, y + 30]], '#7a4a2b');
    poly(c, [[396, y + 11], [410, y + 11], [410, y + 30]], '#7a4a2b');
  });
  jar(c, 262, 212, 42, 54, '#f2b134');
  jar(c, 325, 212, 46, 60, B ? '#4a6fd4' : '#d64550');
  jar(c, 388, 212, 42, 54, '#7fb069');
  bookRow(c, 242, 298, ['#1d7874', '#c73e54', '#f2b134', '#5e60ce'], [52, 62, 48, 58]);
  ell(c, 356, 276, 27, 21, '#ef7fa5');                       // teapot
  poly(c, [[378, 268], [398, 256], [382, 282]], '#ef7fa5');
  c.beginPath(); c.arc(332, 274, 13, Math.PI * 0.6, Math.PI * 1.55);
  c.strokeStyle = '#ef7fa5'; c.lineWidth = 7; c.stroke();
  circ(c, 356, 254, 6, '#c73e54');
  [[402, 290], [402, 276]].forEach(([x, y]) => { rr(c, x - 12, y - 8, 24, 15, 3); c.fillStyle = '#fff6e3'; c.fill(); c.strokeStyle = INK; c.stroke(); });
  // clock + chalkboard menu
  clockFace(c, 480, 110, 37, B ? 5.6 : 1.9, B ? 2.2 : 5.5);
  rr(c, 438, 176, 96, 140, 6); c.fillStyle = '#2e4038'; c.fill(); c.strokeStyle = '#7a4a2b'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#fdf6e0'; c.font = 'bold 17px Georgia, serif'; c.textAlign = 'center';
  c.fillText('MENU', 486, 204);
  [222, 244, 266].forEach((y, i) => {
    line(c, 452, y, 496 - i * 8, y, 'rgba(253,246,224,0.85)', 3);
    star(c, 516, y - 4, 6, '#ffd23f');
  });
  ell(c, 486, 296, 22, 11, '#e8b06a');                      // croissant doodle
  line(c, 472, 288, 478, 303, 'rgba(122,74,43,0.7)', 2.4);
  line(c, 486, 286, 486, 305, 'rgba(122,74,43,0.7)', 2.4);
  line(c, 500, 288, 494, 303, 'rgba(122,74,43,0.7)', 2.4);
  // counter
  rr(c, 216, 388, 330, 112, 6); c.fillStyle = '#a9713f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  rr(c, 208, 374, 346, 20, 6); c.fillStyle = '#c98d52'; c.fill(); c.stroke();
  [252, 336, 420].forEach((x) => { rr(c, x, 412, 68, 66, 6); c.strokeStyle = 'rgba(24,34,56,0.4)'; c.lineWidth = 2.4; c.stroke(); });
  // bread basket
  poly(c, [[238, 374], [306, 374], [296, 342], [248, 342]], '#b07a45');
  [[258, 338, -0.35], [282, 332, 0.1], [272, 344, -0.1]].forEach(([x, y, a]) => ell(c, x, y, 24, 12, '#e8b06a', a));
  // cake on a stand
  line(c, 392, 374, 392, 356, '#8a8f98', 6);
  ell(c, 392, 374, 34, 7, '#c9ced6');
  ell(c, 392, 356, 52, 10, '#eef1f5');
  rr(c, 348, 322, 88, 34, 7); c.fillStyle = '#f7c8d8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  rr(c, 360, 296, 64, 28, 7); c.fillStyle = '#fff1f6'; c.fill(); c.stroke();
  for (let x = 356; x <= 428; x += 12) circ(c, x, 326, 6, '#fff1f6', false);
  const cherries = B ? [[392, 288]] : [[372, 290], [392, 284], [412, 290]];
  cherries.forEach(([x, y]) => { circ(c, x, y, 8, '#c73e54'); circ(c, x - 2.5, y - 2.5, 2.4, 'rgba(255,255,255,0.75)', false); });
  // till + cupcake tray
  rr(c, 474, 330, 52, 44, 6); c.fillStyle = '#1d7874'; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, 484, 314, 32, 20, 4); c.fillStyle = '#fdf6e0'; c.fill(); c.stroke();
  c.fillStyle = '#182238'; c.font = 'bold 13px Georgia, serif'; c.fillText('5', 500, 329);
  // cat on a stool
  ell(c, 118, 440, 56, 13, '#96613a');
  [[76, 446], [160, 446]].forEach(([x, y]) => line(c, x, y, x + (x < 118 ? -8 : 8), 496, '#7a4a2b', 8));
  line(c, 74, 476, 162, 476, '#7a4a2b', 6);
  cat(c, 118, 368, 1, '#f0a35e', B ? null : '#c73e54');
  // rug
  ell(c, 150, 488, 110, 14, 'rgba(199,62,84,0.5)');
}

// ---------------------------------------------------------------- harbor
function paintHarbor(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 310, [[0, '#33507e'], [0.55, '#c96f4a'], [1, '#f7b267']]);
  c.fillRect(0, 0, 560, 312);
  circ(c, 118, 268, 34, '#ffd98a');
  cloud(c, 40, 70, 0.9, 'rgba(255,205,170,0.85)');
  cloud(c, 356, 52, 0.75, 'rgba(255,190,160,0.8)');
  cloud(c, 180, 128, 0.6, 'rgba(255,220,190,0.7)');
  const gull = (x, y, s) => {
    c.beginPath(); c.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(x + 13 * s, y, 13 * s, Math.PI * 1.05, Math.PI * 1.85);
    c.strokeStyle = '#fdf6e0'; c.lineWidth = 3.4 * s; c.lineCap = 'round'; c.stroke();
  };
  gull(150, 84, 0.9); gull(226, 128, 0.7); gull(392, 150, 0.8);
  if (!B) gull(302, 92, 1);
  poly(c, [[0, 312], [0, 252], [90, 214], [176, 268], [252, 312]], '#4a5d7e', false);
  poly(c, [[252, 312], [330, 262], [420, 312]], '#5b6f92', false);
  // distant ship
  poly(c, [[352, 296], [404, 296], [396, 308], [360, 308]], '#33415e', false);
  rr(c, 372, 282, 20, 14, 2); c.fillStyle = '#33415e'; c.fill();
  // sea
  c.fillStyle = grad(c, 0, 308, 0, 500, [[0, '#2a7f8f'], [1, '#175263']]);
  c.fillRect(0, 308, 560, 192);
  for (let i = 0; i < 46; i++) {
    const x = (i * 67) % 540 + 8, y = 322 + ((i * 37) % 160);
    c.beginPath(); c.arc(x, y, 13, Math.PI * 1.12, Math.PI * 1.72);
    c.strokeStyle = 'rgba(255,240,210,0.4)'; c.lineWidth = 2.4; c.stroke();
  }
  ell(c, 118, 330, 40, 6, 'rgba(255,217,138,0.55)');
  ell(c, 118, 352, 28, 5, 'rgba(255,217,138,0.4)');
  // lighthouse on rocks
  poly(c, [[416, 500], [436, 368], [520, 356], [548, 500]], '#5d6470');
  poly(c, [[436, 368], [520, 356], [506, 402], [448, 408]], '#767e8c', false);
  const tower = [[452, 356], [458, 168], [492, 168], [498, 356]];
  poly(c, tower, '#fdf6e0');
  c.save(); poly(c, tower, null, false); c.clip();
  [[196, B ? '#1d7874' : '#c73e54'], [252, '#c73e54'], [308, '#c73e54']].forEach(([y, col]) => {
    c.fillStyle = col; c.fillRect(448, y - 17, 56, 34);
  });
  c.restore();
  poly(c, tower, null);
  rr(c, 466, 316, 18, 40, 8); c.fillStyle = '#33415e'; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, 452, 140, 46, 30, 4); c.fillStyle = '#33415e'; c.fill(); c.stroke();
  circ(c, 475, 155, 10, '#ffe9a3');
  poly(c, [[446, 140], [504, 140], [475, 112]], '#c73e54');
  poly(c, [[466, 148], [330, 108], [338, 140], [466, 164]], 'rgba(255,233,163,0.28)', false);
  // boat one, big sail
  line(c, 150, 196, 150, 338, '#5d3d24', 6);
  poly(c, [[156, 204], [156, 322], [218, 322]], B ? '#e4572e' : '#fdf3da');
  poly(c, [[144, 216], [144, 322], [92, 322]], '#f7e3bb');
  poly(c, [[70, 334], [232, 334], [208, 368], [96, 368]], '#8a4b2d');
  line(c, 78, 346, 224, 346, '#f2b134', 5);
  circ(c, 130, 356, 7, '#fdf6e0'); circ(c, 168, 356, 7, '#fdf6e0');
  // boat two with pennant
  line(c, 332, 222, 332, 362, '#5d3d24', 5);
  poly(c, [[338, 246], [338, 350], [392, 350]], '#fdf3da');
  poly(c, [[326, 254], [326, 350], [282, 350]], '#e9d8ae');
  if (B) { rr(c, 332, 222, 30, 17, 2); c.fillStyle = '#1d7874'; c.fill(); c.strokeStyle = INK; c.stroke(); }
  else poly(c, [[332, 220], [366, 230], [332, 241]], '#e4572e');
  poly(c, [[262, 360], [406, 360], [384, 390], [284, 390]], '#1d7874');
  line(c, 270, 372, 398, 372, '#fdf6e0', 4);
  // buoy
  poly(c, [[488, 418], [516, 418], [508, 380], [496, 380]], B ? '#f2b134' : '#e4572e');
  rr(c, 492, 394, 20, 10, 2); c.fillStyle = '#fdf6e0'; c.fill(); c.strokeStyle = INK; c.stroke();
  circ(c, 502, 372, 7, '#ffe9a3');
  ell(c, 502, 424, 30, 6, 'rgba(255,240,210,0.4)');
  // dock with barrels and lamp
  c.fillStyle = '#7a5636'; c.fillRect(0, 434, 272, 66);
  for (let x = 8; x < 272; x += 34) line(c, x, 434, x, 500, 'rgba(24,34,56,0.35)', 3);
  line(c, 0, 434, 272, 434, INK, 3);
  [36, 228].forEach((x) => { rr(c, x, 408, 13, 92, 3); c.fillStyle = '#5d3d24'; c.fill(); c.strokeStyle = INK; c.stroke(); });
  const barrel = (x) => {
    rr(c, x - 17, 414, 34, 52, 9); c.fillStyle = '#a9713f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    line(c, x - 17, 430, x + 17, 430, '#5d3d24', 4); line(c, x - 17, 452, x + 17, 452, '#5d3d24', 4);
  };
  barrel(58); if (!B) barrel(96); barrel(134);
  rr(c, 164, 420, 44, 44, 4); c.fillStyle = '#b07a45'; c.fill(); c.strokeStyle = INK; c.stroke();
  line(c, 164, 420, 208, 464, 'rgba(24,34,56,0.4)', 3); line(c, 208, 420, 164, 464, 'rgba(24,34,56,0.4)', 3);
  line(c, 252, 434, 252, 356, '#33415e', 6);
  circ(c, 252, 346, 13, '#ffe9a3');
  poly(c, [[236, 340], [268, 340], [252, 322]], '#33415e');
}

// ---------------------------------------------------------------- market
function paintMarket(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#232a4d'], [0.55, '#3a2c50'], [1, '#54304a']]);
  c.fillRect(0, 0, 560, 500);
  for (let i = 0; i < 60; i++) {
    const x = (i * 89) % 552 + 4, y = (i * 53) % 190 + 6;
    circ(c, x, y, i % 5 ? 1.6 : 2.6, 'rgba(255,246,220,0.85)', false);
  }
  circ(c, 72, 66, 30, '#f7e3a1');
  if (B) circ(c, 90, 56, 26, '#2b3054', false);
  circ(c, 60, 56, 5, 'rgba(180,150,90,0.5)', false);
  circ(c, 84, 78, 4, 'rgba(180,150,90,0.5)', false);
  // lantern strings
  const string = (y0, sag, xs, cols) => {
    c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(280, y0 + sag * 2, 566, y0);
    c.strokeStyle = 'rgba(253,246,224,0.6)'; c.lineWidth = 2; c.stroke();
    xs.forEach((x, i) => {
      const t = x / 560, y = y0 + sag * 2 * 2 * t * (1 - t) + 20;
      let col = cols[i % cols.length];
      if (B && Math.abs(x - 292) < 4 && y0 === 34) col = '#2ec4b6';
      line(c, x, y - 20, x, y - 14, 'rgba(253,246,224,0.7)', 2);
      lantern(c, x, y, 17, col);
    });
  };
  string(34, 30, [140, 216, 292, 368, 444, 516], ['#f2b134', '#ef7fa5', '#e4572e', '#f7e3a1']);
  string(96, 24, [52, 128, 204, 356, 432, 508], ['#ef7fa5', '#f7e3a1', '#e4572e', '#f2b134']);
  // ground
  c.fillStyle = '#3d2c44'; c.fillRect(0, 458, 560, 42);
  for (let i = 0; i < 22; i++) ell(c, 16 + i * 26, 472 + (i % 3) * 10, 13, 5, 'rgba(255,220,190,0.14)');
  const stall = (x, w, awnA, awnB, wood) => {
    [x + 8, x + w - 14].forEach((px) => { rr(c, px, 196, 9, 268, 3); c.fillStyle = '#5d3d24'; c.fill(); c.strokeStyle = INK; c.stroke(); });
    for (let i = 0; i < 6; i++) {
      const sx = x + (w / 6) * i;
      poly(c, [[sx, 196], [sx + w / 6, 196], [sx + w / 6 - 8, 146], [sx + 8, 146]],
        i % 2 ? awnB : (B && x === 205 && i === 2 ? '#2ec4b6' : awnA));
    }
    for (let i = 0; i < 6; i++) circ(c, x + (w / 6) * (i + 0.5), 198, w / 13, i % 2 ? awnB : awnA);
    rr(c, x + 4, 356, w - 8, 108, 5); c.fillStyle = wood; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
    rr(c, x - 2, 344, w + 4, 16, 5); c.fillStyle = '#8a5a34'; c.fill(); c.stroke();
    [0.28, 0.72].forEach((t) => { rr(c, x + w * t - 26, 384, 52, 58, 5); c.strokeStyle = 'rgba(24,34,56,0.4)'; c.lineWidth = 2.4; c.stroke(); });
  };
  stall(26, 172, '#1d7874', '#fdf3da', '#7a4a2b');
  stall(205, 172, '#c73e54', '#fdf3da', '#84522e');
  stall(384, 156, '#5e60ce', '#fdf3da', '#7a4a2b');
  // left stall: fruit pyramid + jars
  const fruitCol = B ? '#7fb069' : '#f08c2e';
  [[86, 332], [112, 332], [138, 332], [99, 312], [125, 312], [112, 292]].forEach(([x, y]) => {
    circ(c, x, y, 15, fruitCol);
    leaf(c, x + 2, y - 14, 13, -0.7, '#4c956c');
  });
  jar(c, 58, 344, 30, 42, '#d64550'); jar(c, 168, 344, 30, 42, '#f2b134');
  // centre stall: steaming pot, hanging fish, bowls
  ell(c, 262, 330, 30, 17, '#8a8f98');
  rr(c, 232, 312, 60, 12, 5); c.fillStyle = '#6d727c'; c.fill(); c.strokeStyle = INK; c.stroke();
  [246, 264, 282].forEach((x, i) => {
    c.beginPath(); c.moveTo(x, 306);
    c.bezierCurveTo(x - 9, 288, x + 9, 278, x, 258 - i * 4);
    c.strokeStyle = 'rgba(255,246,224,0.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
  });
  const fish = (x, y, col) => {
    ell(c, x, y, 17, 8, col);
    poly(c, [[x + 15, y], [x + 27, y - 9], [x + 27, y + 9]], col);
    circ(c, x - 9, y - 2, 2.6, '#182238', false);
    line(c, x, y - 30, x, y - 7, 'rgba(253,246,224,0.7)', 2);
  };
  fish(306, 288, '#7fc8bc'); if (!B) fish(336, 292, '#f2b134'); fish(364, 288, '#ef7fa5');
  [[318, 336], [352, 336]].forEach(([x, y]) => {
    c.beginPath(); c.arc(x, y - 8, 17, 0, Math.PI); c.fillStyle = '#fdf3da'; c.fill(); c.strokeStyle = INK; c.stroke();
    ell(c, x, y - 8, 17, 5, '#e4572e');
  });
  // right stall: sign, lanterns for sale, apple crate
  line(c, 462, 196, 462, 214, 'rgba(253,246,224,0.7)', 2.4);
  rr(c, 428, 214, 68, 52, 7); c.fillStyle = '#fdf3da'; c.fill(); c.strokeStyle = '#7a4a2b'; c.lineWidth = 4; c.stroke();
  if (B) { circ(c, 462, 240, 14, '#f2b134'); circ(c, 470, 234, 12, '#fdf3da', false); }
  else star(c, 462, 240, 16, '#c73e54');
  lantern(c, 414, 316, 15, '#ef7fa5'); lantern(c, 510, 316, 15, '#f2b134');
  rr(c, 424, 396, 78, 52, 5); c.fillStyle = '#b07a45'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  line(c, 424, 414, 502, 414, 'rgba(24,34,56,0.4)', 3); line(c, 424, 432, 502, 432, 'rgba(24,34,56,0.4)', 3);
  const apples = B ? [[446, 392], [480, 392]] : [[440, 392], [463, 386], [486, 392], [452, 404], [476, 404]];
  apples.forEach(([x, y]) => { circ(c, x, y, 11, '#d64550'); leaf(c, x + 2, y - 10, 11, -0.7, '#4c956c'); });
  // crates, stools, cat silhouette on a barrel
  rr(c, 36, 412, 52, 48, 5); c.fillStyle = '#96613a'; c.fill(); c.strokeStyle = INK; c.stroke();
  line(c, 36, 412, 88, 460, 'rgba(24,34,56,0.4)', 3); line(c, 88, 412, 36, 460, 'rgba(24,34,56,0.4)', 3);
  cat(c, 150, 398, 0.72, '#4a3b57', '#f2b134');
  ell(c, 262, 468, 30, 9, '#5d3d24'); line(c, 244, 472, 238, 496, '#5d3d24', 6); line(c, 280, 472, 286, 496, '#5d3d24', 6);
}

// ---------------------------------------------------------------- glasshouse
function paintGlasshouse(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#dff3e2'], [0.6, '#bfe6c8'], [1, '#8fce9f']]);
  c.fillRect(0, 0, 560, 500);
  // glass panes
  c.strokeStyle = 'rgba(70,120,90,0.5)'; c.lineWidth = 4;
  for (let x = 0; x <= 560; x += 80) line(c, x, 0, x, 500, 'rgba(70,120,90,0.45)', 4);
  [96, 208, 320].forEach((y) => line(c, 0, y, 560, y, 'rgba(70,120,90,0.45)', 4));
  c.beginPath(); c.arc(280, 560, 430, Math.PI * 1.18, Math.PI * 1.82);
  c.strokeStyle = 'rgba(70,120,90,0.6)'; c.lineWidth = 7; c.stroke();
  poly(c, [[380, 0], [470, 0], [330, 500], [240, 500]], 'rgba(255,244,190,0.20)', false);
  poly(c, [[500, 0], [545, 0], [430, 500], [385, 500]], 'rgba(255,244,190,0.16)', false);
  // round window
  circ(c, 472, 82, 34, B ? '#7fb8d9' : '#ffd98a');
  circ(c, 472, 82, 34, null);
  line(c, 472, 48, 472, 116, 'rgba(70,120,90,0.7)', 4);
  line(c, 438, 82, 506, 82, 'rgba(70,120,90,0.7)', 4);
  if (!B) { circ(c, 472, 82, 13, '#fff3c4', false); }
  else { cloud(c, 452, 74, 0.42, 'rgba(255,255,255,0.9)'); }
  // stone path + soil beds
  poly(c, [[216, 500], [272, 398], [312, 398], [368, 500]], '#e6d7b8', false);
  [452, 478].forEach((y, i) => ell(c, 292, y, 44 - i * 8, 11, '#d8c49c'));
  c.fillStyle = '#6b4a30'; c.fillRect(0, 452, 216, 48); c.fillRect(368, 452, 192, 48);
  // hanging plant
  line(c, 140, 0, 140, 92, 'rgba(70,120,90,0.8)', 3);
  line(c, 140, 60, 112, 96, 'rgba(70,120,90,0.8)', 2.4);
  line(c, 140, 60, 168, 96, 'rgba(70,120,90,0.8)', 2.4);
  poly(c, [[106, 96], [174, 96], [162, 142], [118, 142]], '#c65d3b');
  rr(c, 102, 88, 76, 14, 5); c.fillStyle = '#a94e30'; c.fill(); c.strokeStyle = INK; c.stroke();
  [[112, 92], [140, 80], [168, 92], [126, 104], [154, 104]].forEach(([x, y]) =>
    leaf(c, x, y, 26, Math.atan2(y - 96, x - 140) - 0.4, '#3e7d4e'));
  const bloom = B ? '#f08c2e' : '#ef7fa5';
  [[118, 112], [140, 124], [162, 112], [129, 96], [151, 96]].forEach(([x, y]) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circ(c, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, bloom, false);
    }
    circ(c, x, y, 4.4, '#ffd23f', false);
  });
  // branch with bird
  c.beginPath(); c.moveTo(150, 226); c.quadraticCurveTo(232, 182, 318, 190);
  c.strokeStyle = '#6b4630'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
  [[196, 200], [258, 186], [300, 190]].forEach(([x, y]) => {
    leaf(c, x, y, 30, -0.8, '#4c956c'); leaf(c, x, y, 26, 0.5, '#3e7d4e');
  });
  if (!B) {
    ell(c, 214, 176, 21, 15, '#4a90c4', -0.25);
    circ(c, 232, 162, 11, '#6db3e0');
    poly(c, [[242, 162], [256, 166], [242, 171]], '#f2b134');
    circ(c, 235, 160, 2.8, '#182238', false);
    ell(c, 210, 174, 13, 8, '#2f6da3', -0.4);
    poly(c, [[196, 184], [172, 198], [200, 196]], '#2f6da3');
    ell(c, 218, 184, 11, 7, '#fdf3da', -0.2);
  }
  // monstera left
  [[70, 452, -2.2, 92], [86, 452, -1.7, 110], [104, 452, -1.2, 96], [60, 452, -2.7, 70]].forEach(([x, y, a, len]) => {
    line(c, x, y, x + Math.cos(a) * len * 0.7, y + Math.sin(a) * len * 0.7, '#2d5a43', 5);
    leaf(c, x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.55, len * 0.62, a, '#2f7d4f');
  });
  // striped pot with fern
  poly(c, [[62, 404], [130, 404], [120, 462], [72, 462]], '#c65d3b');
  if (!B) { rr(c, 66, 426, 60, 13, 4); c.fillStyle = '#fdf3da'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
  rr(c, 58, 394, 76, 15, 5); c.fillStyle = '#a94e30'; c.fill(); c.strokeStyle = INK; c.stroke();
  for (let i = 0; i < 7; i++) leaf(c, 96, 396, 52, -Math.PI / 2 + (i - 3) * 0.34, i % 2 ? '#4c956c' : '#3e7d4e');
  // bench with cushion
  [206, 338].forEach((x) => { rr(c, x, 356, 12, 96, 4); c.fillStyle = '#6b4630'; c.fill(); c.strokeStyle = INK; c.stroke(); });
  [362, 384].forEach((y) => { rr(c, 200, y, 160, 13, 5); c.fillStyle = '#96613a'; c.fill(); c.strokeStyle = INK; c.stroke(); });
  rr(c, 196, 402, 168, 16, 6); c.fillStyle = '#96613a'; c.fill(); c.stroke();
  rr(c, 222, 374, 116, 30, 12); c.fillStyle = B ? '#1d7874' : '#e4572e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  [248, 280, 312].forEach((x) => circ(c, x, 389, 4, 'rgba(255,246,224,0.85)', false));
  // book + teacup left on the bench
  rr(c, 318, 388, 34, 12, 3); c.fillStyle = '#5e60ce'; c.fill(); c.strokeStyle = INK; c.stroke();
  // flower bed centre-left
  [[160, 428, '#ef7fa5'], [186, 442, '#f2b134'], [150, 456, '#c73e54'], [196, 420, '#ef7fa5']].forEach(([x, y, col]) => {
    line(c, x, y + 26, x, y, '#3e7d4e', 4);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; circ(c, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, col, false); }
    circ(c, x, y, 5, '#fff3c4', false);
  });
  // shelf of pots right
  rr(c, 392, 300, 150, 11, 3); c.fillStyle = '#96613a'; c.fill(); c.strokeStyle = INK; c.stroke();
  [[420, '#ef7fa5'], [462, '#f2b134']].forEach(([x, col]) => {
    poly(c, [[x - 18, 268], [x + 18, 268], [x + 13, 300], [x - 13, 300]], '#c65d3b');
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; circ(c, x + Math.cos(a) * 9, 252 + Math.sin(a) * 9, 8, col, false); }
    circ(c, x, 252, 5.4, '#fff3c4', false);
    leaf(c, x - 8, 266, 22, -2.4, '#4c956c'); leaf(c, x + 8, 266, 22, -0.7, '#3e7d4e');
  });
  jar(c, 518, 300, 34, 46, '#7fb069');
  // tall flower
  line(c, 494, 462, 494, 262, '#3e7d4e', 6);
  leaf(c, 494, 380, 40, -2.7, '#4c956c'); leaf(c, 494, 330, 36, -0.45, '#3e7d4e');
  if (!B) {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; circ(c, 494 + Math.cos(a) * 17, 248 + Math.sin(a) * 17, 13, '#c73e54', false); }
    circ(c, 494, 248, 12, '#f2b134');
  } else {
    circ(c, 494, 258, 9, '#7fb069');
  }
  // watering can
  const canCol = B ? '#e4572e' : '#7fa88f';
  rr(c, 424, 402, 56, 44, 9); c.fillStyle = canCol; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  poly(c, [[478, 414], [516, 392], [522, 404], [480, 430]], canCol);
  ell(c, 520, 396, 10, 7, canCol, 0.6);
  c.beginPath(); c.arc(452, 402, 24, Math.PI, 0); c.strokeStyle = canCol; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(424, 424, 15, Math.PI * 0.55, Math.PI * 1.5); c.strokeStyle = canCol; c.lineWidth = 7; c.stroke();
  [512, 522, 532].forEach((x, i) => line(c, x, 408 + i * 3, x + 4, 428 + i * 3, 'rgba(90,160,200,0.75)', 3));
  // butterfly
  const wing = B ? '#8b5fd6' : '#f08c2e';
  ell(c, 384, 116, 17, 11, wing, -0.6); ell(c, 416, 116, 17, 11, wing, 0.6);
  ell(c, 388, 140, 13, 9, wing, 0.5); ell(c, 412, 140, 13, 9, wing, -0.5);
  circ(c, 384, 114, 4.6, '#fdf3da', false); circ(c, 416, 114, 4.6, '#fdf3da', false);
  ell(c, 400, 130, 5, 16, '#33415e');
  line(c, 400, 116, 388, 100, '#33415e', 2.4); line(c, 400, 116, 412, 100, '#33415e', 2.4);
  circ(c, 388, 99, 3.4, '#33415e', false); circ(c, 412, 99, 3.4, '#33415e', false);
  // small flowers + stones foreground
  [[380, 470], [420, 482], [150, 484], [530, 476]].forEach(([x, y]) => {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; circ(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5.4, '#fdf3da', false); }
    circ(c, x, y, 3.8, '#f2b134', false);
  });
}

// ---------------------------------------------------------------- observatory
function paintObservatory(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#141b38'], [0.6, '#27335e'], [1, '#3c4a7d']]);
  c.fillRect(0, 0, 560, 500);
  for (let i = 0; i < 110; i++) {
    const x = (i * 73) % 552 + 4, y = (i * 47) % 300 + 6;
    circ(c, x, y, i % 7 ? 1.5 : 2.6, 'rgba(255,246,220,0.9)', false);
  }
  if (B) star(c, 520, 124, 13, '#ffe9a3');
  else star(c, 520, 124, 5, 'rgba(255,246,220,0.8)');
  circ(c, 88, 80, 32, '#f7e3a1');
  if (B) circ(c, 108, 68, 28, '#1a2247', false);
  circ(c, 74, 68, 6, 'rgba(180,150,90,0.5)', false);
  circ(c, 96, 94, 4.6, 'rgba(180,150,90,0.5)', false);
  if (!B) {
    circ(c, 352, 62, 9, '#cfe8ff');
    poly(c, [[346, 68], [282, 96], [300, 104], [350, 76]], 'rgba(160,210,255,0.55)', false);
    poly(c, [[348, 54], [296, 66], [306, 76], [352, 68]], 'rgba(160,210,255,0.35)', false);
  }
  // milky way band
  c.save(); c.translate(330, 120); c.rotate(0.5);
  ell(c, 0, 0, 230, 17, 'rgba(190,205,255,0.07)');
  ell(c, -40, 4, 170, 11, 'rgba(190,205,255,0.06)');
  c.restore();
  // mountains
  poly(c, [[0, 380], [80, 262], [170, 330], [262, 216], [356, 322], [448, 252], [560, 360], [560, 500], [0, 500]], '#46557f', false);
  poly(c, [[262, 216], [228, 262], [252, 254], [268, 272], [284, 252], [300, 264]], '#eef3ff', false);
  poly(c, [[80, 262], [56, 296], [76, 288], [90, 302], [104, 290]], '#eef3ff', false);
  line(c, 302, 252, 302, 216, '#fdf3da', 3.4);
  poly(c, [[302, 216], [330, 224], [302, 233]], B ? '#2ec4b6' : '#e4572e');
  // snowy ground
  poly(c, [[0, 500], [0, 412], [150, 392], [330, 408], [560, 396], [560, 500]], '#dfe9f7', false);
  ell(c, 120, 470, 90, 13, 'rgba(160,185,225,0.5)');
  ell(c, 430, 482, 110, 13, 'rgba(160,185,225,0.45)');
  // cabin
  rr(c, 44, 330, 112, 84, 5); c.fillStyle = '#7a4a2b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  [352, 374, 396].forEach((y) => line(c, 44, y, 156, y, 'rgba(24,34,56,0.35)', 2.4));
  poly(c, [[32, 334], [100, 288], [168, 334]], '#5d3d24');
  poly(c, [[32, 334], [100, 288], [168, 334], [152, 334], [100, 300], [48, 334]], '#eef3ff', false);
  rr(c, 128, 296, 18, 34, 3); c.fillStyle = '#8a8f98'; c.fill(); c.strokeStyle = INK; c.stroke();
  cloud(c, 128, 262, 0.5, 'rgba(240,244,255,0.85)');
  cloud(c, 146, 238, 0.38, 'rgba(240,244,255,0.7)');
  rr(c, 80, 336, 36, 36, 4); c.fillStyle = B ? '#2c3757' : '#ffd98a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  line(c, 98, 336, 98, 372, INK, 3); line(c, 80, 354, 116, 354, INK, 3);
  rr(c, 124, 356, 26, 58, 4); c.fillStyle = '#5d3d24'; c.fill(); c.stroke();
  circ(c, 144, 386, 3.4, '#f2b134', false);
  // observatory dome
  rr(c, 398, 300, 132, 112, 6); c.fillStyle = '#8d99b8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  [330, 362].forEach((y) => line(c, 398, y, 530, y, 'rgba(24,34,56,0.3)', 2.4));
  c.beginPath(); c.arc(464, 302, 72, Math.PI, 0); c.closePath();
  c.fillStyle = '#c7d2e8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  poly(c, [[452, 302], [464, 232], [492, 238], [486, 302]], '#33415e');
  line(c, 464, 232, 486, 302, 'rgba(24,34,56,0.4)', 2.4);
  rr(c, 448, 226, 34, 14, 4); c.fillStyle = '#8d99b8'; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, 446, 224, 32, 32, 4); c.fillStyle = B ? '#2c3757' : '#ffd98a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  line(c, 462, 224, 462, 256, INK, 3); line(c, 446, 240, 478, 240, INK, 3);
  rr(c, 496, 344, 26, 68, 10); c.fillStyle = '#33415e'; c.fill(); c.stroke();
  circ(c, 509, 380, 3.4, '#f2b134', false);
  // telescope on tripod
  line(c, 240, 340, 196, 430, '#5d3d24', 8);
  line(c, 240, 340, 284, 430, '#5d3d24', 8);
  line(c, 240, 340, 240, 434, '#4a3220', 7);
  c.save(); c.translate(240, 318); c.rotate(-0.62);
  rr(c, -86, -17, 150, 34, 15); c.fillStyle = '#b8c4dc'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  rr(c, -18, -19, 30, 38, 6); c.fillStyle = B ? '#e4572e' : '#c9973f'; c.fill(); c.stroke();
  rr(c, 52, -20, 18, 40, 6); c.fillStyle = '#33415e'; c.fill(); c.stroke();
  rr(c, -104, -9, 20, 18, 5); c.fillStyle = '#33415e'; c.fill(); c.stroke();
  circ(c, 64, 0, 11, '#aee3f5');
  c.restore();
  circ(c, 240, 340, 11, '#c9973f');
  // pines + snowman
  pine(c, 356, 452, 0.85); pine(c, 322, 466, 0.62);
  if (!B) pine(c, 394, 446, 0.55);
  pine(c, 34, 478, 0.7); pine(c, 540, 470, 0.78);
  circ(c, 170, 452, 27, '#f4f8ff');
  circ(c, 170, 412, 19, '#f4f8ff');
  circ(c, 163, 408, 2.8, '#182238', false); circ(c, 177, 408, 2.8, '#182238', false);
  poly(c, [[170, 413], [192, 418], [170, 421]], '#f08c2e');
  rr(c, 148, 424, 44, 13, 6); c.fillStyle = B ? '#2ec4b6' : '#c73e54'; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, 178, 434, 13, 26, 5); c.fillStyle = B ? '#2ec4b6' : '#c73e54'; c.fill(); c.stroke();
  line(c, 148, 446, 118, 424, '#6b4630', 5); line(c, 192, 446, 220, 428, '#6b4630', 5);
  circ(c, 170, 448, 3.4, '#33415e', false); circ(c, 170, 462, 3.4, '#33415e', false);
  // lantern path
  [[286, 452], [330, 470], [392, 478]].forEach(([x, y]) => {
    line(c, x, y, x, y - 26, '#33415e', 4);
    circ(c, x, y - 34, 8, '#ffe9a3');
  });
}

// ---------------------------------------------------------------- clockmaker
function paintClockmaker(c, B) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#4a3a52'], [0.7, '#5d4258'], [1, '#6e4a52']]);
  c.fillRect(0, 0, 560, 500);
  for (let x = 28; x < 560; x += 56) line(c, x, 0, x, 420, 'rgba(255,230,200,0.07)', 12);
  c.fillStyle = '#4a3226'; c.fillRect(0, 436, 560, 64);
  for (let x = 0; x < 560; x += 64) line(c, x, 436, x - 18, 500, 'rgba(0,0,0,0.3)', 3);
  line(c, 0, 436, 560, 436, INK, 3);
  ell(c, 280, 478, 190, 17, 'rgba(150,60,70,0.55)');
  ell(c, 280, 478, 150, 12, 'rgba(242,177,52,0.35)');
  // great wall clock with pendulum case
  rr(c, 122, 216, 100, 150, 10); c.fillStyle = '#6b4630'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
  rr(c, 136, 230, 72, 122, 8); c.fillStyle = 'rgba(200,225,245,0.22)'; c.fill(); c.strokeStyle = 'rgba(255,240,210,0.5)'; c.stroke();
  line(c, 172, 232, 172, 292, '#c9973f', 4);
  circ(c, 172, 302, 17, B ? '#8b5fd6' : '#f2b134');
  clockFace(c, 172, 152, 66, B ? 0.7 : 3.4, B ? 4.4 : 0.9, '#5d3d24');
  poly(c, [[122, 96], [222, 96], [172, 58]], '#5d3d24');
  circ(c, 172, 54, 8, '#c9973f');
  // shelves: gears, books, jars of parts
  [176, 272].forEach((y) => {
    rr(c, 292, y, 160, 11, 3); c.fillStyle = '#6b4630'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  });
  gear(c, 330, 146, 27, 9, '#c9973f', 0.3);
  gear(c, 394, 130, 34, 10, B ? '#9fb4c9' : '#c9973f', 0.8);
  gear(c, 434, 158, 19, 8, '#a9713f', 0.1);
  bookRow(c, 302, 272, ['#7a3b4f', B ? '#2ec4b6' : '#c73e54', '#3e5c76', '#c9973f', '#4c956c'], [58, 66, 52, 62, 48]);
  jar(c, 424, 272, 36, 50, '#8d99b8');
  // framed picture
  rr(c, 470, 74, 84, 96, 5); c.fillStyle = B ? '#232a4d' : '#aee3f5'; c.fill();
  c.strokeStyle = '#c9973f'; c.lineWidth = 8; c.stroke();
  if (B) {
    circ(c, 492, 104, 14, '#f7e3a1'); circ(c, 500, 98, 12, '#232a4d', false);
    star(c, 528, 96, 6, '#ffe9a3'); star(c, 512, 132, 5, '#ffe9a3');
    poly(c, [[474, 166], [474, 140], [512, 122], [550, 146], [550, 166]], '#33415e', false);
  } else {
    circ(c, 494, 104, 15, '#ffd23f');
    cloud(c, 500, 126, 0.5, 'rgba(255,255,255,0.95)');
    poly(c, [[474, 166], [474, 142], [512, 124], [550, 148], [550, 166]], '#7fb069', false);
  }
  // small wall clocks row
  clockFace(c, 330, 84, 27, 2.4, 5.1, '#3e5c76');
  clockFace(c, 404, 70, 21, 5.0, 1.2, '#7a3b4f');
  // desk
  rr(c, 40, 404, 484, 20, 6); c.fillStyle = '#8a5a34'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  [58, 486].forEach((x) => { rr(c, x, 424, 18, 62, 4); c.fillStyle = '#6b4630'; c.fill(); c.strokeStyle = INK; c.stroke(); });
  rr(c, 96, 428, 120, 44, 5); c.fillStyle = '#7a4a2b'; c.fill(); c.strokeStyle = INK; c.stroke();
  circ(c, 156, 450, 5, '#c9973f', false);
  // lamp
  ell(c, 98, 402, 30, 8, '#33415e');
  line(c, 98, 400, 98, 356, '#33415e', 7);
  poly(c, [[66, 356], [130, 356], [114, 314], [82, 314]], B ? '#2ec4b6' : '#e4572e');
  circ(c, 98, 358, 10, '#ffe9a3', false);
  const lampGlow = c.createRadialGradient(98, 362, 6, 98, 362, 110);
  lampGlow.addColorStop(0, 'rgba(255,220,150,0.4)'); lampGlow.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = lampGlow; c.beginPath(); c.arc(98, 362, 110, 0, Math.PI * 2); c.fill();
  // open ledger + spectacles + pocket watch
  poly(c, [[150, 404], [150, 376], [196, 368], [196, 404]], '#fdf3da');
  poly(c, [[242, 404], [242, 376], [196, 368], [196, 404]], '#f7ead0');
  [382, 392].forEach((y) => { line(c, 158, y, 188, y - 3, 'rgba(24,34,56,0.5)', 2.2); line(c, 204, y - 3, 234, y, 'rgba(24,34,56,0.5)', 2.2); });
  circ(c, 262, 392, 13, null); circ(c, 290, 392, 13, null);
  line(c, 275, 392, 277, 392, '#c9973f', 3);
  circ(c, 330, 392, 16, '#f2b134');
  circ(c, 330, 392, 12, '#fff6e3');
  line(c, 330, 392, 336, 384, '#182238', 2.6); line(c, 330, 392, 324, 388, '#182238', 2.6);
  // candles
  [[252, 404], [282, 404]].forEach(([x, y], i) => {
    rr(c, x - 8, y - 34 - i * 10, 16, 34 + i * 10, 4); c.fillStyle = '#fdf3da'; c.fill(); c.strokeStyle = INK; c.stroke();
    if (!(B && i === 0)) {
      ell(c, x, y - 44 - i * 10, 6, 10, '#ffb347');
      ell(c, x, y - 42 - i * 10, 3, 6, '#ffe9a3');
    } else {
      c.beginPath(); c.moveTo(x, y - 36);
      c.bezierCurveTo(x - 6, y - 48, x + 6, y - 54, x, y - 66);
      c.strokeStyle = 'rgba(220,220,230,0.8)'; c.lineWidth = 3; c.stroke();
    }
  });
  // teapot + teacups (one vanishes)
  ell(c, 368, 384, 26, 20, '#3e5c76');
  poly(c, [[390, 376], [408, 366], [394, 390]], '#3e5c76');
  circ(c, 368, 362, 6, '#c9973f');
  const cup = (x) => {
    c.beginPath(); c.arc(x, 416, 15, 0, Math.PI); c.fillStyle = '#fdf3da'; c.fill(); c.strokeStyle = INK; c.stroke();
    ell(c, x, 416, 15, 4.6, '#b5651d');
    ell(c, x, 434, 19, 4.6, '#e8dcc0');
  };
  if (!B) cup(302);
  cup(348);
  // hourglass
  rr(c, 446, 296, 52, 10, 4); c.fillStyle = '#6b4630'; c.fill(); c.strokeStyle = INK; c.stroke();
  rr(c, 446, 366, 52, 10, 4); c.fillStyle = '#6b4630'; c.fill(); c.stroke();
  poly(c, [[452, 306], [492, 306], [472, 336]], 'rgba(200,225,245,0.35)');
  poly(c, [[452, 366], [492, 366], [472, 336]], 'rgba(200,225,245,0.35)');
  if (B) {
    poly(c, [[464, 322], [480, 322], [472, 336]], '#f2b134', false);
    poly(c, [[454, 366], [490, 366], [472, 342]], '#f2b134', false);
  } else {
    poly(c, [[456, 312], [488, 312], [472, 336]], '#f2b134', false);
    poly(c, [[462, 366], [482, 366], [472, 352]], '#f2b134', false);
  }
  [452, 492].forEach((x) => line(c, x, 306, x, 366, '#6b4630', 5));
  // cat asleep on the desk corner
  cat(c, 416, 398, 0.78, '#8d99b8', B ? null : '#f2b134');
  // scattered gears + tools on desk
  gear(c, 140, 428, 15, 8, '#c9973f', 0.4);
  gear(c, 452, 424, 13, 8, '#a9713f', 1.1);
  line(c, 210, 430, 252, 420, '#8a8f98', 5);
  circ(c, 256, 419, 6, '#8a8f98');
}

const PAINTERS = {
  bakery: paintBakery,
  harbor: paintHarbor,
  market: paintMarket,
  glasshouse: paintGlasshouse,
  observatory: paintObservatory,
  clockmaker: paintClockmaker,
};

export function drawScene(ctx, levelId, side) {
  const painter = PAINTERS[levelId] || paintBakery;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 560, 500);
  ctx.clip();
  painter(ctx, side === 1);
  ctx.restore();
}
