import * as THREE from 'three';

/*
  Every texture in the scene is painted at runtime on a <canvas>,
  so the project ships no image files and nothing is borrowed.
*/

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};

// Seeded random so the doll's cracks look the same on every visit
export function rng(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function speckle(g, w, h, count, colour, maxR, rand) {
  g.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    g.globalAlpha = rand() * 0.12;
    g.beginPath();
    g.arc(rand() * w, rand() * h, rand() * maxR, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

const toTexture = (c, { srgb = true, repeat } = {}) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 8;
  return t;
};

/* Old floorboards */
export function woodTexture() {
  const rand = rng(11);
  const [c, g] = canvas(1024, 1024);
  const boards = 8;
  const bw = 1024 / boards;
  for (let b = 0; b < boards; b++) {
    const base = 38 + rand() * 18;
    g.fillStyle = `rgb(${base + 22},${base + 8},${base - 6})`;
    g.fillRect(b * bw, 0, bw, 1024);
    // grain
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(20,10,5,${0.08 + rand() * 0.18})`;
      g.lineWidth = 0.5 + rand() * 1.5;
      g.beginPath();
      const x = b * bw + rand() * bw;
      g.moveTo(x, 0);
      for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * 3 + (rand() - 0.5) * 2, y);
      g.stroke();
    }
    // seams and board ends
    g.fillStyle = 'rgba(5,3,2,0.85)';
    g.fillRect(b * bw, 0, 3, 1024);
    const cut = rand() * 1024;
    g.fillRect(b * bw, cut, bw, 3);
    // knots
    if (rand() > 0.4) {
      const kx = b * bw + 20 + rand() * (bw - 40);
      const ky = rand() * 1024;
      const k = g.createRadialGradient(kx, ky, 1, kx, ky, 14);
      k.addColorStop(0, 'rgba(15,8,4,0.9)');
      k.addColorStop(1, 'rgba(15,8,4,0)');
      g.fillStyle = k;
      g.beginPath();
      g.ellipse(kx, ky, 10, 18, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  speckle(g, 1024, 1024, 900, '#000', 6, rand);
  return toTexture(c, { repeat: [2, 2] });
}

/* Faded damask wallpaper with water stains */
export function wallpaperTexture() {
  const rand = rng(23);
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#3a2a24';
  g.fillRect(0, 0, 1024, 1024);
  // stripes
  for (let x = 0; x < 1024; x += 128) {
    g.fillStyle = 'rgba(70,48,40,0.55)';
    g.fillRect(x + 54, 0, 20, 1024);
  }
  // damask motifs
  g.strokeStyle = 'rgba(120,88,70,0.35)';
  g.lineWidth = 3;
  for (let y = -64; y < 1100; y += 160) {
    for (let x = 0; x < 1100; x += 128) {
      const ox = (Math.floor(y / 160) % 2) * 64;
      const cx = x + ox;
      g.beginPath();
      g.moveTo(cx, y);
      g.bezierCurveTo(cx + 34, y + 30, cx + 30, y + 80, cx, y + 110);
      g.bezierCurveTo(cx - 30, y + 80, cx - 34, y + 30, cx, y);
      g.stroke();
      g.beginPath();
      g.arc(cx, y + 55, 9, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // water stains and grime dripping down
  for (let i = 0; i < 9; i++) {
    const x = rand() * 1024;
    const y = rand() * 600;
    const r = 60 + rand() * 180;
    const s = g.createRadialGradient(x, y, r * 0.2, x, y, r);
    s.addColorStop(0, 'rgba(18,10,6,0.0)');
    s.addColorStop(0.8, 'rgba(18,10,6,0.35)');
    s.addColorStop(1, 'rgba(18,10,6,0)');
    g.fillStyle = s;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 40; i++) {
    const x = rand() * 1024;
    const len = 80 + rand() * 500;
    const grd = g.createLinearGradient(0, 0, 0, len);
    grd.addColorStop(0, 'rgba(10,5,3,0.35)');
    grd.addColorStop(1, 'rgba(10,5,3,0)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 1 + rand() * 4, len);
  }
  speckle(g, 1024, 1024, 1400, '#000', 5, rand);
  return toTexture(c, { repeat: [2, 1] });
}

/*
  The doll's porcelain face, painted for SphereGeometry's UV layout:
  the front of the sphere (+z) sits at u = 0.25, the equator at v = 0.5.
*/
export function faceTexture() {
  const rand = rng(5);
  const W = 2048;
  const H = 1024;
  const [c, g] = canvas(W, H);
  const fx = W * 0.25; // face centre x
  const fy = H * 0.5; // equator

  // porcelain base with uneven glaze
  g.fillStyle = '#e9dccb';
  g.fillRect(0, 0, W, H);
  speckle(g, W, H, 2500, '#8c7560', 4, rand);

  // shading around the face edges
  const edge = g.createRadialGradient(fx, fy, 120, fx, fy, 560);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(90,64,50,0.45)');
  g.fillStyle = edge;
  g.fillRect(0, 0, W, H);

  const eyeY = fy - 20;
  const eyeDX = 98;

  // sunken, bruised eye sockets
  [fx - eyeDX, fx + eyeDX].forEach((x) => {
    const s = g.createRadialGradient(x, eyeY + 6, 10, x, eyeY + 6, 110);
    s.addColorStop(0, 'rgba(60,30,30,0.75)');
    s.addColorStop(0.55, 'rgba(90,50,50,0.35)');
    s.addColorStop(1, 'rgba(90,50,50,0)');
    g.fillStyle = s;
    g.beginPath();
    g.ellipse(x, eyeY + 6, 112, 92, 0, 0, Math.PI * 2);
    g.fill();
  });

  // painted lashes: thick upper lid line and spiky lashes
  g.strokeStyle = '#1b0f0c';
  g.lineCap = 'round';
  [fx - eyeDX, fx + eyeDX].forEach((x, side) => {
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(x, eyeY, 70, 50, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
    g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.1 + i * 0.1);
      const px = x + Math.cos(a) * 70;
      const py = eyeY + Math.sin(a) * 50;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(a) * 26 + (side ? 4 : -4), py + Math.sin(a) * 24 - 6);
      g.stroke();
    }
    // lower lashes
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.2 + i * 0.12);
      const px = x + Math.cos(a) * 64;
      const py = eyeY + 8 + Math.sin(a) * 44;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(a) * 12, py + Math.sin(a) * 14);
      g.stroke();
    }
  });

  // thin painted brows, slightly too high
  g.strokeStyle = 'rgba(55,25,15,0.85)';
  g.lineWidth = 6;
  [-1, 1].forEach((s) => {
    g.beginPath();
    g.moveTo(fx + s * 30, eyeY - 92);
    g.quadraticCurveTo(fx + s * 86, eyeY - 128, fx + s * 140, eyeY - 96);
    g.stroke();
  });

  // rouged cheeks
  [-1, 1].forEach((s) => {
    const r = g.createRadialGradient(fx + s * 120, fy + 96, 4, fx + s * 120, fy + 96, 80);
    r.addColorStop(0, 'rgba(190,70,70,0.55)');
    r.addColorStop(1, 'rgba(190,70,70,0)');
    g.fillStyle = r;
    g.beginPath();
    g.arc(fx + s * 120, fy + 96, 80, 0, Math.PI * 2);
    g.fill();
  });

  // tiny nose shadow
  g.fillStyle = 'rgba(120,80,65,0.35)';
  g.beginPath();
  g.ellipse(fx - 9, fy + 62, 7, 5, 0, 0, Math.PI * 2);
  g.ellipse(fx + 9, fy + 62, 7, 5, 0, 0, Math.PI * 2);
  g.fill();

  // small cupid's-bow mouth, a little crooked
  const my = fy + 128;
  g.fillStyle = '#7a1416';
  g.beginPath();
  g.moveTo(fx - 38, my + 2);
  g.quadraticCurveTo(fx - 18, my - 18, fx, my - 6);
  g.quadraticCurveTo(fx + 18, my - 18, fx + 36, my - 2);
  g.quadraticCurveTo(fx + 4, my + 26, fx - 38, my + 2);
  g.fill();
  g.strokeStyle = 'rgba(30,5,5,0.8)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(fx - 34, my + 2);
  g.quadraticCurveTo(fx, my + 6, fx + 32, my - 1);
  g.stroke();

  // a dark tear track from the left eye
  const tear = g.createLinearGradient(0, eyeY + 30, 0, fy + 230);
  tear.addColorStop(0, 'rgba(40,15,12,0.7)');
  tear.addColorStop(1, 'rgba(40,15,12,0)');
  g.strokeStyle = tear;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(fx - eyeDX + 18, eyeY + 32);
  g.bezierCurveTo(fx - eyeDX + 24, fy + 90, fx - eyeDX + 8, fy + 150, fx - eyeDX + 16, fy + 230);
  g.stroke();

  // cracks spreading from a chip on the forehead
  const crack = (x, y, angle, len, width, depth) => {
    if (depth <= 0 || len < 6) return;
    g.strokeStyle = `rgba(35,18,10,${0.55 + depth * 0.08})`;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    let cx = x;
    let cy = y;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      angle += (rand() - 0.5) * 0.9;
      cx += Math.cos(angle) * (len / steps);
      cy += Math.sin(angle) * (len / steps);
      g.lineTo(cx, cy);
    }
    g.stroke();
    crack(cx, cy, angle + (rand() - 0.5) * 1.2, len * 0.6, width * 0.7, depth - 1);
    if (rand() > 0.45) crack(cx, cy, angle + (rand() > 0.5 ? 1 : -1) * (0.6 + rand() * 0.6), len * 0.5, width * 0.6, depth - 1);
  };
  const chipX = fx + 70;
  const chipY = fy - 190;
  const chip = g.createRadialGradient(chipX, chipY, 2, chipX, chipY, 26);
  chip.addColorStop(0, 'rgba(25,12,8,0.95)');
  chip.addColorStop(1, 'rgba(25,12,8,0)');
  g.fillStyle = chip;
  g.beginPath();
  g.arc(chipX, chipY, 26, 0, Math.PI * 2);
  g.fill();
  crack(chipX, chipY, 1.9, 220, 4, 4);
  crack(chipX, chipY, 0.6, 160, 3.5, 3);
  crack(chipX, chipY, -2.2, 120, 3, 3);
  crack(chipX, chipY, 2.8, 140, 3, 3);

  // grime collected in the creases
  for (let i = 0; i < 30; i++) {
    const x = fx + (rand() - 0.5) * 520;
    const y = fy + (rand() - 0.2) * 420;
    const r = 20 + rand() * 60;
    const s = g.createRadialGradient(x, y, 1, x, y, r);
    s.addColorStop(0, 'rgba(70,50,35,0.18)');
    s.addColorStop(1, 'rgba(70,50,35,0)');
    g.fillStyle = s;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  return toTexture(c);
}

/* Glass eye: wet sclera, pale grey-green iris, a pupil slightly too large */
export function eyeTexture() {
  const W = 512;
  const H = 256;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#efe7da';
  g.fillRect(0, 0, W, H);
  // veins
  const rand = rng(3);
  g.strokeStyle = 'rgba(150,40,40,0.35)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    let x = W * 0.25 + (rand() - 0.5) * W * 0.5;
    let y = rand() > 0.5 ? 10 : H - 10;
    g.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (rand() - 0.5) * 30;
      y += (H / 2 - y) * 0.18;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const cx = W * 0.25;
  const cy = H * 0.5;
  const iris = g.createRadialGradient(cx, cy, 6, cx, cy, 46);
  iris.addColorStop(0, '#3e4a3a');
  iris.addColorStop(0.55, '#7b8a6c');
  iris.addColorStop(0.9, '#4a5440');
  iris.addColorStop(1, '#1b1d16');
  g.fillStyle = iris;
  g.beginPath();
  g.ellipse(cx, cy, 44, 88, 0, 0, Math.PI * 2);
  g.fill();
  // radial fibres
  g.strokeStyle = 'rgba(25,30,20,0.35)';
  for (let a = 0; a < Math.PI * 2; a += 0.12) {
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 28);
    g.lineTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 84);
    g.stroke();
  }
  g.fillStyle = '#050403';
  g.beginPath();
  g.ellipse(cx, cy, 21, 42, 0, 0, Math.PI * 2);
  g.fill();
  return toTexture(c);
}

/* Wooden alphabet block face */
export function blockTexture(letter, hue) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#b9a07a';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = hue;
  g.lineWidth = 14;
  g.strokeRect(18, 18, 220, 220);
  g.fillStyle = hue;
  g.font = 'bold 170px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(letter, 128, 140);
  const rand = rng(letter.charCodeAt(0));
  speckle(g, 256, 256, 260, '#1a0d05', 6, rand);
  g.fillStyle = 'rgba(20,10,5,0.35)';
  g.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

/* Soft round sprite for dust motes */
export function dustSprite() {
  const [c, g] = canvas(64, 64);
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,235,210,1)');
  r.addColorStop(1, 'rgba(255,235,210,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return toTexture(c);
}
