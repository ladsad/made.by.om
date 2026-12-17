import * as THREE from 'three';

const tileTextureCache = new Map<string, THREE.CanvasTexture>();
const letterTextureCache = new Map<string, THREE.CanvasTexture>();
const relicCardCache = new Map<string, THREE.CanvasTexture>();
const relicBoxCache = new Map<string, THREE.CanvasTexture>();
const thumbCache = new Map<string, THREE.CanvasTexture>();
const plaqueCache = new Map<string, THREE.CanvasTexture>();
const collectorBoxCache = new Map<string, THREE.CanvasTexture>();

export interface PrintedTileOptions {
  width?: number;
  height?: number;
  fontSize?: number;
  borderHex?: string;
}

/**
 * Generates crisp pad-printed LEGO flat-tile typography textures
 * (WORK, ABOUT, CONTACT, EXPLORE WORK ->, filter tiles, mode switchers).
 */
export function getPrintedTileTexture(
  label: string,
  bgHex: string,
  textHex: string,
  options: PrintedTileOptions = {},
): THREE.CanvasTexture {
  const w = options.width ?? 512;
  const h = options.height ?? 192;
  const fontSize = options.fontSize ?? 56;
  const borderHex = options.borderHex ?? 'rgba(28, 38, 50, 0.14)';
  const key = `${label}:${bgHex}:${textHex}:${w}:${h}:${fontSize}:${borderHex}`;
  const cached = tileTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle pad-print perimeter hair-border
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = textHex;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, w / 2, h / 2 + 2, w - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  tileTextureCache.set(key, tex);
  return tex;
}

/**
 * Individual white square flat letter tile for "SELECTED WORKS" header mosaic.
 */
export function getLetterTileTexture(char: string): THREE.CanvasTexture {
  const cached = letterTextureCache.get(char);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(28, 38, 50, 0.2)';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  ctx.fillStyle = '#14191F';
  ctx.font = '800 162px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, size / 2, size / 2 + 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  letterTextureCache.set(char, tex);
  return tex;
}

export type RelicCardVariant = 'trex' | 'mask' | 'ring' | 'urn' | 'back';

/**
 * Pixel-art-inspired Museum of Relics card artwork matching Om's physical card deck.
 */
export function getRelicCardTexture(
  variant: RelicCardVariant,
): THREE.CanvasTexture {
  const cached = relicCardCache.get(variant);
  if (cached) return cached;

  const w = 256;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'back') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#5D3B8C');
    grad.addColorStop(0.55, '#995DA8');
    grad.addColorStop(0.82, '#EFA86E');
    grad.addColorStop(1, '#4C2B74');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#E8CFA3';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Pixel-art setting sun & museum pediment silhouette
    ctx.fillStyle = '#F7E997';
    ctx.fillRect(92, 168, 72, 48);

    ctx.fillStyle = '#331E4D';
    // Pediment triangle steps
    ctx.fillRect(46, 212, 164, 14);
    ctx.fillRect(66, 200, 124, 12);
    ctx.fillRect(94, 188, 68, 12);
    // Columns
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(56 + i * 33, 228, 12, 60);
    }
    ctx.fillRect(40, 288, 176, 18);

    ctx.fillStyle = '#FFF7DF';
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUSEUM', w / 2, 74);
    ctx.fillText('OF RELICS', w / 2, 106);

    ctx.fillStyle = '#F5CD2F';
    ctx.font = '700 13px "DM Mono", monospace';
    ctx.fillText('ARCHAEOLOGY DECK', w / 2, 326);
  } else {
    // Parchment card front with walnut pixel border
    ctx.fillStyle = '#4B2D1E';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#DFC394';
    ctx.fillRect(14, 14, w - 28, h - 28);

    // Inner parchment frame
    ctx.strokeStyle = '#6A442E';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Corner pixel squares
    ctx.fillStyle = '#4B2D1E';
    [
      [20, 20],
      [w - 32, 20],
      [20, h - 32],
      [w - 32, h - 32],
    ].forEach(([cx, cy]) => ctx.fillRect(cx, cy, 12, 12));

    // Pixel sprite block helper
    const px = (gx: number, gy: number, gw: number, gh: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(48 + gx * 10, 74 + gy * 10, gw * 10, gh * 10);
    };

    if (variant === 'trex') {
      // Pixel T-Rex fossil skeleton
      px(7, 1, 6, 4, '#EFE5CE');
      px(8, 2, 2, 1, '#3B281B'); // eye socket
      px(8, 5, 5, 1, '#C5B08B'); // jaw
      px(5, 4, 3, 5, '#EFE5CE'); // spine
      px(2, 7, 4, 2, '#EFE5CE'); // tail
      px(0, 8, 2, 1, '#EFE5CE');
      px(4, 6, 4, 4, '#D9C7A3'); // ribs
      px(5, 7, 1, 3, '#4B2D1E');
      px(7, 7, 1, 3, '#4B2D1E');
      px(5, 10, 2, 4, '#EFE5CE'); // legs
      px(8, 10, 2, 4, '#EFE5CE');
      px(4, 14, 3, 1, '#3B281B');
      px(8, 14, 3, 1, '#3B281B');
    } else if (variant === 'mask') {
      // Aztec turquoise & crimson mask
      px(4, 0, 8, 2, '#C88E3C'); // crown
      px(4, 0, 2, 2, '#D01012');
      px(10, 0, 2, 2, '#D01012');
      px(3, 2, 10, 10, '#2B8FB3'); // turquoise face
      px(4, 4, 3, 2, '#F7F8FA'); // eyes
      px(9, 4, 3, 2, '#F7F8FA');
      px(5, 4, 1, 2, '#161A20');
      px(10, 4, 1, 2, '#161A20');
      px(7, 6, 2, 3, '#1C6C8C'); // nose
      px(5, 9, 6, 2, '#D01012'); // mouth
      px(6, 9, 1, 2, '#F7F8FA');
      px(9, 9, 1, 2, '#F7F8FA');
      px(2, 5, 1, 4, '#F5CD2F'); // ear ornaments
      px(13, 5, 1, 4, '#F5CD2F');
    } else if (variant === 'ring') {
      // Gold ring with ruby gem
      px(6, 1, 4, 3, '#D01012'); // ruby
      px(7, 1, 2, 1, '#FF8C8C'); // glint
      px(5, 4, 6, 2, '#E5A920'); // setting
      px(3, 6, 2, 6, '#F5CD2F'); // left band
      px(11, 6, 2, 6, '#D19318'); // right band
      px(4, 12, 8, 2, '#E5A920'); // bottom band
    } else {
      // Ancient terracotta amphora urn
      px(5, 1, 6, 2, '#9E4B2B'); // rim
      px(6, 3, 4, 2, '#B85A34'); // neck
      px(3, 4, 2, 4, '#7E391F'); // left handle
      px(11, 4, 2, 4, '#7E391F'); // right handle
      px(4, 5, 8, 6, '#C9683D'); // belly
      px(4, 7, 8, 1, '#4B2D1E'); // chevron band
      px(5, 11, 6, 2, '#A7502E');
      px(5, 13, 6, 1, '#7E391F'); // foot
    }

    // Card title & relic footer
    const labels: Record<Exclude<RelicCardVariant, 'back'>, string> = {
      trex: 'T-REX FOSSIL',
      mask: 'AZTEC MASK',
      ring: 'RUBY RING',
      urn: 'ANCIENT URN',
    };
    ctx.fillStyle = '#3B2316';
    ctx.fillRect(36, 248, w - 72, 4);
    ctx.fillStyle = '#2B180E';
    ctx.font = '800 22px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(labels[variant], w / 2, 278);

    ctx.fillStyle = '#6A442E';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('RELIC SET · 4/4 PARTS', w / 2, 304);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  relicCardCache.set(variant, tex);
  return tex;
}

/**
 * Tuck box artwork for the 3D Museum of Relics deck box.
 */
export function getRelicsBoxTexture(
  face: 'front' | 'side' | 'top',
): THREE.CanvasTexture {
  const cached = relicBoxCache.get(face);
  if (cached) return cached;

  const w = face === 'side' ? 128 : 256;
  const h = face === 'top' ? 128 : 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#5D3B8C');
  grad.addColorStop(0.6, '#9B5DA8');
  grad.addColorStop(0.84, '#EFA86E');
  grad.addColorStop(1, '#704498');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (face === 'front') {
    ctx.fillStyle = '#F6EA97';
    ctx.fillRect(88, 174, 80, 52);

    ctx.fillStyle = '#301C47';
    ctx.fillRect(34, 224, 188, 14);
    ctx.fillRect(58, 210, 140, 14);
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(46 + i * 29, 238, 12, 62);
    }
    ctx.fillRect(30, 300, 196, 16);

    ctx.fillStyle = '#FFF8E3';
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUSEUM', w / 2, 86);
    ctx.fillText('OF RELICS', w / 2, 122);

    ctx.fillStyle = '#F5CD2F';
    ctx.font = '700 13px "DM Mono", monospace';
    ctx.fillText('54 CARDS · BY OM', w / 2, 152);
  } else if (face === 'side') {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#FFF8E3';
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MUSEUM OF RELICS', 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  relicBoxCache.set(face, tex);
  return tex;
}

/**
 * Clean LEGO-manual studio placeholder artwork for each of the 7 sets on Selected Works.
 */
export function getProjectThumbnailTexture(
  projectId: string,
): THREE.CanvasTexture {
  const cached = thumbCache.get(projectId);
  if (cached) return cached;

  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean sunlit paper stage
  ctx.fillStyle = '#EEF2F6';
  ctx.fillRect(0, 0, w, h);

  // Floor horizon shadow band
  ctx.fillStyle = '#E1E8F0';
  ctx.fillRect(0, 245, w, h - 245);

  const ink = '#1C2632';
  const strokeBox = (
    x: number,
    y: number,
    bw: number,
    bh: number,
    fill: string,
    lw = 3,
  ) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, bw, bh);
  };

  if (projectId === 'museum-of-relics') {
    // Purple tuck box + 3 parchment relic cards
    strokeBox(72, 62, 134, 198, '#6A4B9E', 4);
    ctx.fillStyle = '#EFA86E';
    ctx.fillRect(75, 192, 128, 36);
    ctx.fillStyle = '#FFF8E3';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUSEUM', 139, 114);
    ctx.fillText('OF RELICS', 139, 138);

    // 3 Fanned parchment cards
    const cards = [
      { x: 256, y: 120, rot: -0.14, col: '#D01012', lbl: 'RING' },
      { x: 320, y: 108, rot: 0.02, col: '#2B8FB3', lbl: 'MASK' },
      { x: 384, y: 124, rot: 0.16, col: '#C9683D', lbl: 'URN' },
    ];
    cards.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y + 70);
      ctx.rotate(c.rot);
      strokeBox(-44, -64, 88, 128, '#DFC394', 3);
      strokeBox(-26, -34, 52, 52, c.col, 2.5);
      ctx.fillStyle = ink;
      ctx.font = '700 12px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.lbl, 0, 44);
      ctx.restore();
    });
  } else if (projectId === 'modular-toy-truck') {
    // Crisp side illustration of red-cab, crane + striped mixer truck
    // Wheels
    [136, 294, 354].forEach((wx) => {
      ctx.fillStyle = '#252A32';
      ctx.beginPath();
      ctx.arc(wx, 248, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B5BAC0';
      ctx.beginPath();
      ctx.arc(wx, 248, 13, 0, Math.PI * 2);
      ctx.fill();
    });
    // Blue flatbed
    strokeBox(96, 200, 304, 34, '#0055BF', 3.5);
    // Red cab
    strokeBox(96, 120, 96, 80, '#D01012', 3.5);
    strokeBox(118, 136, 56, 44, '#DDE8F2', 3);
    // Crane boom
    strokeBox(196, 86, 18, 114, '#0055BF', 3);
    strokeBox(192, 74, 174, 18, '#0055BF', 3);
    ctx.fillStyle = '#237841';
    ctx.beginPath();
    ctx.arc(368, 84, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Striped mixer drum
    ctx.save();
    ctx.translate(310, 166);
    ctx.rotate(-0.45);
    strokeBox(-56, -34, 28, 68, '#F5CD2F', 3);
    strokeBox(-28, -34, 28, 68, '#237841', 3);
    strokeBox(0, -34, 28, 68, '#D01012', 3);
    strokeBox(28, -34, 28, 68, '#0055BF', 3);
    ctx.restore();
  } else if (projectId === 'music-to-lego') {
    // Grid background + brick character
    ctx.strokeStyle = 'rgba(28,38,50,0.08)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Horned orange LEGO head + torso + armor + sword
    strokeBox(222, 66, 68, 52, '#E87324', 3.5); // head
    strokeBox(212, 52, 24, 20, '#F5CD2F', 3); // left crest
    strokeBox(276, 52, 24, 20, '#F5CD2F', 3); // right crest
    strokeBox(234, 84, 14, 10, '#27C25A', 2); // eyes
    strokeBox(264, 84, 14, 10, '#27C25A', 2);
    strokeBox(218, 126, 76, 76, '#3D444E', 3.5); // torso
    strokeBox(166, 124, 48, 46, '#9B5432', 3.5); // left pauldron
    strokeBox(298, 124, 48, 46, '#9B5432', 3.5); // right pauldron
    strokeBox(158, 174, 28, 66, '#8F98A3', 3); // arms
    strokeBox(326, 174, 28, 66, '#8F98A3', 3);
    strokeBox(224, 204, 26, 86, '#6C7680', 3); // legs
    strokeBox(262, 204, 26, 86, '#6C7680', 3);
    strokeBox(348, 184, 58, 12, '#B5BAC0', 3); // sword
  } else if (projectId === 'toddler-helicopter') {
    // Red wooden helicopter-car with blue windows and green rotor
    strokeBox(242, 76, 28, 22, '#F5CD2F', 3);
    strokeBox(162, 62, 188, 18, '#237841', 3.5); // green rotor
    ctx.beginPath();
    ctx.moveTo(156, 104);
    ctx.lineTo(354, 104);
    ctx.lineTo(354, 224);
    ctx.lineTo(116, 224);
    ctx.closePath();
    ctx.fillStyle = '#D01012';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    // Blue cockpit windows
    strokeBox(152, 124, 56, 54, '#2A6EC4', 3);
    strokeBox(222, 124, 72, 54, '#2A6EC4', 3);
    // Tail fin
    strokeBox(354, 146, 38, 26, '#0055BF', 3);
    // Yellow/charcoal wheels
    [168, 304].forEach((wx) => {
      ctx.fillStyle = '#252A32';
      ctx.beginPath();
      ctx.arc(wx, 232, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F5CD2F';
      ctx.beginPath();
      ctx.arc(wx, 232, 13, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (projectId === 'dtu-wayfinding') {
    // 3 campus wayfinding totems
    strokeBox(78, 74, 138, 188, '#F7F8FA', 3.5);
    strokeBox(92, 92, 110, 82, '#1A406D', 2.5);
    strokeBox(102, 186, 90, 16, '#1A406D', 2);
    strokeBox(102, 210, 90, 16, '#1A406D', 2);

    strokeBox(244, 114, 92, 130, '#F7F8FA', 3.5);
    strokeBox(254, 128, 72, 66, '#1A406D', 2.5);
    strokeBox(280, 244, 20, 34, '#252A32', 2.5);

    strokeBox(368, 60, 74, 174, '#F7F8FA', 3.5);
    strokeBox(376, 74, 58, 114, '#1A406D', 2.5);
    strokeBox(394, 234, 22, 44, '#252A32', 2.5);
  } else if (projectId === 'kafe-sa-rebrand') {
    // Split terracotta and Jodhpur blue background
    ctx.fillStyle = '#E6A88A';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#62A8D1';
    ctx.beginPath();
    ctx.moveTo(w * 0.44, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.56, h);
    ctx.closePath();
    ctx.fill();

    // Two takeaway boxes
    strokeBox(68, 114, 164, 114, '#B96444', 3.5);
    strokeBox(102, 108, 96, 126, '#E8CEBA', 3);
    strokeBox(278, 114, 164, 114, '#2B6E9E', 3.5);
    strokeBox(312, 108, 96, 126, '#95C4E0', 3);
    ctx.fillStyle = ink;
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAFE सा', 150, 176);
    ctx.fillText('KAFE सा', 360, 176);
  } else {
    // ECHO Historical Trivia App
    ctx.fillStyle = '#DCE6F0';
    ctx.fillRect(0, 0, w, h);
    strokeBox(118, 42, 124, 252, '#1F2937', 4);
    strokeBox(132, 68, 96, 62, '#F5CD2F', 2.5);
    strokeBox(132, 146, 96, 26, '#F7F8FA', 2);
    strokeBox(132, 182, 96, 26, '#F7F8FA', 2);

    strokeBox(270, 56, 124, 252, '#F7F8FA', 4);
    strokeBox(284, 78, 96, 64, '#0055BF', 2.5);
    strokeBox(284, 156, 96, 28, '#D01012', 2);
    strokeBox(284, 196, 96, 28, '#237841', 2);
    ctx.fillStyle = '#F7F8FA';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ECHO', 180, 104);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  thumbCache.set(projectId, tex);
  return tex;
}

/**
 * Clean printed LEGO set plaque replacing old wireframe skeleton bars on shelf niches.
 */
export function getProjectPlaqueTexture(
  setNumber: string,
  shortTitle: string,
  isInteractive3d = false,
): THREE.CanvasTexture {
  const key = `${setNumber}:${shortTitle}:${isInteractive3d ? '3d' : '2d'}`;
  const cached = plaqueCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#CBD6E2';
  ctx.fillRect(0, 0, w, 4);

  ctx.fillStyle = '#14191F';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(shortTitle, 22, h / 2 - 2, 340);

  ctx.fillStyle = '#526273';
  ctx.font = '700 20px "DM Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(setNumber, w - 22, h / 2 - (isInteractive3d ? 13 : 0));

  if (isInteractive3d) {
    ctx.fillStyle = '#D01012';
    ctx.font = '800 16px "DM Mono", monospace';
    ctx.fillText('INTERACTIVE 3D', w - 22, h / 2 + 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  plaqueCache.set(key, tex);
  return tex;
}

export type CollectorBoxFace = 'front' | 'back' | 'left' | 'right';

let giantStudCapTex: THREE.CanvasTexture | null = null;

/**
 * Subtle molded ABS logo relief on top of each giant 3D yellow lid stud.
 */
export function getGiantStudCapTexture(): THREE.CanvasTexture {
  if (giantStudCapTex) return giantStudCapTex;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(0, 0, size, size);

  // Subtle molded inner ring on top of each giant stud
  ctx.strokeStyle = 'rgba(155, 118, 0, 0.34)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 246, 190, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 87, 0, Math.PI * 2);
  ctx.stroke();

  // Molded "OM" relief mark in stud center
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(255, 248, 200, 0.5)';
  ctx.fillText('OM', size / 2 - 2, size / 2 - 2);
  ctx.fillStyle = 'rgba(165, 124, 0, 0.42)';
  ctx.fillText('OM', size / 2 + 1, size / 2 + 2);
  ctx.fillStyle = '#EAC022';
  ctx.fillText('OM', size / 2, size / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  giantStudCapTex = tex;
  return tex;
}

function drawBrickBrandSquare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.fillStyle = '#D01012';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(3, size * 0.045);
  ctx.strokeRect(x + 3, y + 3, size - 6, size - 6);
  ctx.strokeStyle = '#14191F';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, size, size);

  // Classic toy-brick outlined wordmark inside red square
  const drawOutlined = (txt: string, tx: number, ty: number, fs: number, fill: string) => {
    ctx.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = Math.max(5, fs * 0.24);
    ctx.strokeText(txt, tx, ty);
    ctx.strokeStyle = '#F5CD2F';
    ctx.lineWidth = Math.max(2, fs * 0.1);
    ctx.strokeText(txt, tx, ty);
    ctx.fillStyle = fill;
    ctx.fillText(txt, tx, ty);
  };

  drawOutlined('OM', x + size / 2, y + size * 0.42, Math.round(size * 0.42), '#FFFFFF');
  ctx.font = `800 ${Math.round(size * 0.16)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('made.by.om', x + size / 2, y + size * 0.8);
}

/**
 * Draws an isometric 3D LEGO brick with raised cylindrical top studs and ink outlines.
 */
function drawIsoLegoBrick(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  studsW: number,
  studsD: number,
  baseHex: string,
  unit = 20,
  heightRatio = 1.15,
) {
  const c = new THREE.Color(baseHex);
  const topCol = `#${c.clone().offsetHSL(0, 0, 0.07).getHexString()}`;
  const leftCol = baseHex;
  const rightCol = `#${c.clone().offsetHSL(0, 0, -0.11).getHexString()}`;

  const ux = unit * 0.866;
  const uy = unit * 0.5;
  const h = unit * heightRatio;

  const pTop = [cx, cy - (studsW + studsD) * uy * 0.5];
  const pRight = [pTop[0] + studsW * ux, pTop[1] + studsW * uy];
  const pFront = [pRight[0] - studsD * ux, pRight[1] + studsD * uy];
  const pLeft = [pTop[0] - studsD * ux, pTop[1] + studsD * uy];

  const poly = (pts: number[][], fill: string) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  // Left face
  poly(
    [
      pLeft,
      pFront,
      [pFront[0], pFront[1] + h],
      [pLeft[0], pLeft[1] + h],
    ],
    leftCol,
  );
  // Right face
  poly(
    [
      pFront,
      pRight,
      [pRight[0], pRight[1] + h],
      [pFront[0], pFront[1] + h],
    ],
    rightCol,
  );
  // Top face
  poly([pTop, pRight, pFront, pLeft], topCol);

  // Cylindrical top studs
  const srX = unit * 0.28;
  const srY = unit * 0.16;
  const sh = unit * 0.22;
  for (let d = 0; d < studsD; d++) {
    for (let w = 0; w < studsW; w++) {
      const sx =
        pTop[0] + (w + 0.5) * ux - (d + 0.5) * ux;
      const sy =
        pTop[1] + (w + 0.5) * uy + (d + 0.5) * uy;

      // Stud cylinder wall
      ctx.fillStyle = leftCol;
      ctx.beginPath();
      ctx.ellipse(sx, sy, srX, srY, 0, 0, Math.PI);
      ctx.lineTo(sx - srX, sy - sh);
      ctx.ellipse(sx, sy - sh, srX, srY, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#14191F';
      ctx.lineWidth = 1.7;
      ctx.stroke();

      // Stud top cap
      ctx.fillStyle = topCol;
      ctx.beginPath();
      ctx.ellipse(sx, sy - sh, srX, srY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawLegoSleeveBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Vibrant LEGO Classic retail blue gradient sleeve
  const grad = ctx.createLinearGradient(0, 0, w * 0.8, h);
  grad.addColorStop(0, '#1384DC');
  grad.addColorStop(0.55, '#0062B8');
  grad.addColorStop(1, '#00458A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle faint LEGO stud pattern across blue sleeve
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 34; y < h; y += 52) {
    for (let x = 34; x < w; x += 52) {
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // LEGO Yellow top & bottom sleeve trim lips
  ctx.fillStyle = '#F5CD2F';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillRect(0, h - 10, w, 10);
}

/**
 * Generates authentic LEGO Classic Brick Box cardboard sleeve artwork
 * wrapped around the 4 sides of the yellow 8-stud LEGO Storage Brick Box.
 */
export function getCollectorBoxTexture(
  face: CollectorBoxFace,
): THREE.CanvasTexture {
  const cached = collectorBoxCache.get(face);
  if (cached) return cached;

  const dims: Record<CollectorBoxFace, [number, number]> = {
    front: [1408, 384],
    back: [1408, 384],
    right: [1024, 384],
    left: [1024, 384],
  };
  const [w, h] = dims[face];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawLegoSleeveBackdrop(ctx, w, h);

  if (face === 'front') {
    // Classic LEGO Yellow diagonal right-corner wave accent
    ctx.fillStyle = '#F5CD2F';
    ctx.beginPath();
    ctx.moveTo(w * 0.64, h);
    ctx.lineTo(w * 0.75, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.64, h);
    ctx.lineTo(w * 0.75, 0);
    ctx.stroke();

    // Left LEGO Set Specs Column (Red square logo + Ages / Set # / Pieces)
    drawBrickBrandSquare(ctx, 44, 34, 114);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Ages 4–99', 44, 192);

    ctx.fillStyle = '#F5CD2F';
    ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('2K22', 44, 248);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1,120 pcs', 44, 286);

    ctx.fillStyle = '#CBE4FF';
    ctx.font = '700 17px "DM Mono", monospace';
    ctx.fillText('7 DESIGN SETS', 44, 318);
    ctx.fillText('DTU · B.DES', 44, 342);

    // Colorful "CREATIVE PORTFOLIO" LEGO Classic brick banner
    const bannerBlocks = [
      { txt: 'BRICK', col: '#D01012', fg: '#FFFFFF', w: 108 },
      { txt: 'BOX', col: '#F5CD2F', fg: '#14191F', w: 86 },
      { txt: 'PORTFOLIO', col: '#237841', fg: '#FFFFFF', w: 184 },
    ];
    let bx = 216;
    bannerBlocks.forEach((b) => {
      ctx.fillStyle = b.col;
      ctx.fillRect(bx, 38, b.w, 42);
      ctx.strokeStyle = '#14191F';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, 38, b.w, 42);
      ctx.fillStyle = b.fg;
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.txt, bx + b.w / 2, 67);
      bx += b.w + 10;
    });

    // Huge LEGO-outlined Builder Headline
    ctx.textAlign = 'left';
    ctx.font = '800 88px "Plus Jakarta Sans", sans-serif';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#092344';
    ctx.lineWidth = 14;
    ctx.strokeText('OM DAYAL', 216, 172);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('OM DAYAL', 216, 172);

    ctx.fillStyle = '#FFE97D';
    ctx.font = '800 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TOY, GAME & INDUSTRIAL DESIGNER', 218, 214);

    ctx.fillStyle = '#E6F2FF';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('40×28 Interactive Baseplate & 7 Step-by-Step Manuals Inside!', 218, 252);

    // Crisp White + Red Callout Pill on Front Sleeve
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(218, 282, 466, 54);
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(218, 282, 466, 54);
    ctx.fillStyle = '#D01012';
    ctx.fillRect(218, 282, 14, 54);
    ctx.fillStyle = '#14191F';
    ctx.font = '800 19px "DM Mono", monospace';
    ctx.fillText('DRAG TO SPIN BOX · SCROLL TO LIFT LID ↓', 246, 316);

    // Right Yellow Zone: Tumbling Pile of Isometric 3D LEGO Bricks!
    drawIsoLegoBrick(ctx, 1060, 122, 4, 2, '#D01012', 25);
    drawIsoLegoBrick(ctx, 1245, 118, 2, 2, '#0055BF', 26);
    drawIsoLegoBrick(ctx, 1152, 212, 3, 2, '#237841', 25);
    drawIsoLegoBrick(ctx, 1018, 252, 2, 2, '#FFFFFF', 24);
    drawIsoLegoBrick(ctx, 1284, 246, 3, 2, '#D01012', 24);
    drawIsoLegoBrick(ctx, 1165, 306, 4, 2, '#0055BF', 23);
  } else if (face === 'back') {
    // BACK OF LEGO BRICKS BOX: Builder Profile + 3 Mini-Build Windows + White Parts Inventory Strip!
    const stripY = 268;

    // Left Builder Column (strictly constrained to x <= 504)
    drawBrickBrandSquare(ctx, 36, 26, 78);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#F5CD2F';
    ctx.font = '800 16px "DM Mono", monospace';
    ctx.fillText('MEET THE BUILDER · NEW DELHI', 128, 48, 376);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OM DAYAL', 126, 92, 376);

    ctx.fillStyle = '#CBE4FF';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Delhi Technological University · B.Des (2K22)', 36, 132, 466);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 16.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Designing modular wooden toys, pixel-art card decks,', 36, 162, 466);
    ctx.fillText('physical LEGO characters & campus wayfinding.', 36, 186, 466);

    // Yellow LEGO Brick Contact Tag
    ctx.fillStyle = '#F5CD2F';
    ctx.fillRect(36, 206, 446, 42);
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 206, 446, 42);
    ctx.fillStyle = '#14191F';
    ctx.font = '800 17px "DM Mono", monospace';
    ctx.fillText('✉ om.dayal@madebyom.design', 54, 233, 412);

    // Right 3 White-Framed LEGO Inspiration Build Windows
    const cards = [
      {
        tab: 'TOYS & GAMES',
        col: '#D01012',
        fg: '#FFFFFF',
        lines: ['01 Museum of Relics', '02 Modular Toy Truck', '03 Music-to-LEGO Fig', '04 Helicopter Toy'],
      },
      {
        tab: 'BRAND & SPACE',
        col: '#F5CD2F',
        fg: '#14191F',
        lines: ['05 DTU Wayfinding', '06 Kafe Sa Rebrand', 'Bilingual Totems', 'Packaging Sleeves'],
      },
      {
        tab: 'DIGITAL & CRAFT',
        col: '#237841',
        fg: '#FFFFFF',
        lines: ['07 ECHO Trivia App', 'MDF + Dowel Shop', 'Die-Cut Card Print', 'DTU Playtesting'],
      },
    ];

    cards.forEach((c, idx) => {
      const cx = 532 + idx * 284;
      const cy = 24;
      const cw = 266;
      const ch = 226;

      ctx.fillStyle = '#F4F8FC';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#14191F';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx, cy, cw, ch);

      ctx.fillStyle = c.col;
      ctx.fillRect(cx, cy, cw, 38);
      ctx.strokeRect(cx, cy, cw, 38);

      ctx.fillStyle = c.fg;
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.tab, cx + cw / 2, cy + 26);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#14191F';
      ctx.font = '700 16.5px "Plus Jakarta Sans", sans-serif';
      c.lines.forEach((ln, li) => {
        ctx.fillText(`• ${ln}`, cx + 16, cy + 72 + li * 38, cw - 28);
      });
    });

    // Classic Full-Width White LEGO Brick Parts Inventory Strip along bottom!
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, stripY, w, h - stripY - 10);
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, stripY);
    ctx.lineTo(w, stripY);
    ctx.stroke();

    const inventory = [
      { qty: '240×', lbl: '2×4 Red', col: '#D01012', sw: 3, sd: 2 },
      { qty: '210×', lbl: '2×2 Yellow', col: '#F5CD2F', sw: 2, sd: 2 },
      { qty: '190×', lbl: '2×3 Blue', col: '#0055BF', sw: 3, sd: 2 },
      { qty: '175×', lbl: '2×2 Green', col: '#237841', sw: 2, sd: 2 },
      { qty: '245×', lbl: 'White Tile', col: '#E6ECF2', sw: 3, sd: 1 },
      { qty: '54×', lbl: 'Relic Cards', col: '#6A4B9E', sw: 2, sd: 2 },
      { qty: '7×', lbl: 'Set Manuals', col: '#C88B65', sw: 2, sd: 2 },
    ];
    inventory.forEach((it, idx) => {
      const ix = 104 + idx * 196;
      drawIsoLegoBrick(ctx, ix, stripY + 42, it.sw, it.sd, it.col, 11.5, 0.95);
      ctx.fillStyle = '#14191F';
      ctx.font = '800 15px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${it.qty} ${it.lbl}`, ix, stripY + 92);
    });
  } else if (face === 'right') {
    // Right Side Sleeve: Red Logo + OM DAYAL + Row of 4 Isometric 3D LEGO Bricks
    drawBrickBrandSquare(ctx, 44, 38, 102);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#F5CD2F';
    ctx.font = '800 19px "DM Mono", monospace';
    ctx.fillText('CREATIVE BRICK BOX · SET 2K22 · 1,120 PCS', 168, 66);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 62px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OM DAYAL', 166, 128);

    ctx.fillStyle = '#DCEEFF';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('B.DES · DELHI TECHNOLOGICAL UNIVERSITY', 168, 164);

    // White lower showcase band with 4 colorful isometric LEGO bricks
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(44, 194, w - 88, 152);
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(44, 194, w - 88, 152);

    const sideBricks = [
      { col: '#D01012', lbl: 'TOYS' },
      { col: '#F5CD2F', lbl: 'TABLETOP' },
      { col: '#0055BF', lbl: 'SPATIAL' },
      { col: '#237841', lbl: 'LEGO CRAFT' },
    ];
    sideBricks.forEach((sb, i) => {
      const sx = 172 + i * 226;
      drawIsoLegoBrick(ctx, sx, 254, 3, 2, sb.col, 17);
      ctx.fillStyle = '#14191F';
      ctx.font = '800 17px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sb.lbl, sx, 330);
    });
  } else {
    // Left Side Sleeve: Official LEGO "1:1" Actual-Size Brick Graphic + Box Contents
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(44, 36, 268, 312);
    ctx.strokeStyle = '#14191F';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(44, 36, 268, 312);

    ctx.fillStyle = '#14191F';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1:1', 178, 82);

    ctx.fillStyle = '#526273';
    ctx.font = '700 15px "DM Mono", monospace';
    ctx.fillText('ACTUAL BRICK SCALE', 178, 108);

    drawIsoLegoBrick(ctx, 178, 206, 2, 2, '#D01012', 30);

    ctx.fillStyle = '#14191F';
    ctx.font = '800 16px "DM Mono", monospace';
    ctx.fillText('2×2 ABS STUD UNIT', 178, 322);

    // Right half of Left Sleeve: What's Inside
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F5CD2F';
    ctx.font = '800 20px "DM Mono", monospace';
    ctx.fillText('WHAT’S INSIDE THIS BRICK BOX', 350, 72);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('7 ORIGINAL BUILDS', 350, 122);

    const manifest = [
      '• 40×28 Dark Charcoal Studded Baseplate',
      '• Museum of Relics 54-Card Archaeology Deck',
      '• Modular Wooden Toy Truck (Crane + Mixer)',
      '• Interactive LEGO Design Instruction Manuals',
    ];
    ctx.fillStyle = '#E6F2FF';
    ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
    manifest.forEach((m, idx) => {
      ctx.fillText(m, 350, 178 + idx * 42, 636);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  collectorBoxCache.set(face, tex);
  return tex;
}
