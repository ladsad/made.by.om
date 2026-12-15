import * as THREE from 'three';

const tileTextureCache = new Map<string, THREE.CanvasTexture>();
const letterTextureCache = new Map<string, THREE.CanvasTexture>();
const relicCardCache = new Map<string, THREE.CanvasTexture>();
const relicBoxCache = new Map<string, THREE.CanvasTexture>();
const thumbCache = new Map<string, THREE.CanvasTexture>();
const plaqueCache = new Map<string, THREE.CanvasTexture>();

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
