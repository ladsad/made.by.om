import * as THREE from 'three';

const cardTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates crisp geometric tabletop board-game card artwork on an offscreen canvas
 * matching the warm red/blue/yellow hex & dice card aesthetic in the concept renders.
 */
export function getGameCardTexture(
  variant: 'red' | 'blue' | 'yellow',
): THREE.CanvasTexture {
  const cached = cardTextureCache.get(variant);
  if (cached) return cached;

  const w = 256;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const palette = {
    red: { bg: '#D92B2B', accent: '#F2C200', secondary: '#1B64D0', deep: '#9E1B1B' },
    blue: { bg: '#1B64D0', accent: '#F2C200', secondary: '#1A9948', deep: '#11428E' },
    yellow: { bg: '#F2C200', accent: '#D92B2B', secondary: '#1B64D0', deep: '#C98A00' },
  }[variant];

  // Crisp white card border
  ctx.fillStyle = '#F2F3F5';
  ctx.fillRect(0, 0, w, h);

  // Inner colored artwork field
  const pad = 16;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);

  // Geometric hex & diagonal band backdrop
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.clip();

  ctx.fillStyle = palette.deep;
  ctx.beginPath();
  ctx.moveTo(pad, h * 0.62);
  ctx.lineTo(w - pad, h * 0.42);
  ctx.lineTo(w - pad, h - pad);
  ctx.lineTo(pad, h - pad);
  ctx.closePath();
  ctx.fill();

  // Isometric hexagon medallion in center
  const cx = w / 2;
  const cy = h * 0.5;
  const drawHex = (x: number, y: number, r: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const hx = x + Math.cos(a) * r;
      const hy = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  };

  drawHex(cx, cy, 78, '#1E2430', '#F2F3F5');
  drawHex(cx - 32, cy - 18, 28, palette.accent);
  drawHex(cx + 32, cy - 18, 28, '#F2F3F5');
  drawHex(cx, cy + 32, 28, palette.secondary);

  // Stylized isometric dice dots inside the white hex
  ctx.fillStyle = '#1E2430';
  [
    [cx + 24, cy - 26],
    [cx + 40, cy - 26],
    [cx + 32, cy - 18],
    [cx + 24, cy - 10],
    [cx + 40, cy - 10],
  ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Corner hex emblems
  drawHex(pad + 26, pad + 26, 14, 'rgba(255,255,255,0.22)', '#F2F3F5');
  drawHex(w - pad - 26, h - pad - 26, 14, 'rgba(255,255,255,0.22)', '#F2F3F5');

  // Subtle geometric footer bar
  ctx.fillStyle = '#F2F3F5';
  ctx.fillRect(pad + 18, h - pad - 34, 84, 8);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(pad + 18, h - pad - 20, 48, 6);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cardTextureCache.set(variant, tex);
  return tex;
}

const diceMaterialCache = new Map<string, THREE.MeshPhysicalMaterial[]>();

/**
 * Creates a 6-material array for a realistic 6-sided tabletop die with crisp pips.
 */
export function getDiceMaterials(
  bodyHex: string,
  pipHex: string,
): THREE.MeshPhysicalMaterial[] {
  const key = `${bodyHex}:${pipHex}`;
  const cached = diceMaterialCache.get(key);
  if (cached) return cached;

  const pipLayouts: [number, number][][] = [
    [[0.5, 0.5]], // 1
    [
      [0.28, 0.28],
      [0.72, 0.72],
    ], // 2
    [
      [0.26, 0.26],
      [0.5, 0.5],
      [0.74, 0.74],
    ], // 3
    [
      [0.28, 0.28],
      [0.72, 0.28],
      [0.28, 0.72],
      [0.72, 0.72],
    ], // 4
    [
      [0.26, 0.26],
      [0.74, 0.26],
      [0.5, 0.5],
      [0.26, 0.74],
      [0.74, 0.74],
    ], // 5
    [
      [0.28, 0.24],
      [0.72, 0.24],
      [0.28, 0.5],
      [0.72, 0.5],
      [0.28, 0.76],
      [0.72, 0.76],
    ], // 6
  ];

  // BoxGeometry face order: +x, -x, +y, -y, +z, -z -> opposite faces sum to 7
  const faceValues = [3, 4, 1, 6, 2, 5];

  const mats = faceValues.map((val) => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = pipHex;
    for (const [nx, ny] of pipLayouts[val - 1]) {
      ctx.beginPath();
      ctx.arc(nx * size, ny * size, size * 0.088, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    return new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.54,
      envMapIntensity: 1.35,
    });
  });

  diceMaterialCache.set(key, mats);
  return mats;
}
