import * as THREE from 'three';

export type AbsColorKey =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'white'
  | 'charcoal'
  | 'lightGray'
  | 'darkGray'
  | 'tan'
  | 'orange'
  | 'black';

interface AbsMaterialSpec {
  color: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  ior: number;
}

export const ABS_SPECS: Record<AbsColorKey, AbsMaterialSpec> = {
  red: {
    color: '#D92B2B',
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.54,
  },
  yellow: {
    color: '#F2C200',
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.54,
  },
  blue: {
    color: '#1B64D0',
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.54,
  },
  green: {
    color: '#1A9948',
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.54,
  },
  white: {
    color: '#F2F3F5',
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.54,
  },
  charcoal: {
    color: '#262A33',
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.09,
    ior: 1.52,
  },
  lightGray: {
    color: '#C7CCD4',
    roughness: 0.16,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    ior: 1.54,
  },
  darkGray: {
    color: '#3A404D',
    roughness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    ior: 1.52,
  },
  tan: {
    color: '#A99981',
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    ior: 1.54,
  },
  orange: {
    color: '#FF6A00',
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.54,
  },
  black: {
    color: '#191C22',
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.54,
  },
};

let sharedMicroRoughnessMap: THREE.CanvasTexture | null = null;

/**
 * Generates a subtle tileable micro-roughness & injection-mold texture
 * (±0.03 roughness delta + faint parting-line grain) for authentic ABS realism.
 */
function getMicroRoughnessMap(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (sharedMicroRoughnessMap) return sharedMicroRoughnessMap;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  // Deterministic PRNG for consistent visual output
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const partingLine = y === 64 ? 14 : 0;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const microScuff = (rand() - 0.5) * 18;
      const v = Math.max(0, Math.min(255, Math.round(235 + microScuff - partingLine)));
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  sharedMicroRoughnessMap = tex;
  return tex;
}

const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();

export function getAbsMaterial(
  colorKey: AbsColorKey,
  dimmed = false,
): THREE.MeshPhysicalMaterial {
  const cacheKey = `${colorKey}:${dimmed ? 'dim' : 'full'}`;
  const existing = materialCache.get(cacheKey);
  if (existing) return existing;

  const spec = ABS_SPECS[colorKey];
  const baseColor = new THREE.Color(spec.color);
  if (dimmed) {
    baseColor.multiplyScalar(0.36);
  }

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: dimmed ? Math.min(0.55, spec.roughness + 0.18) : spec.roughness,
    metalness: 0.0,
    clearcoat: dimmed ? 0.35 : spec.clearcoat,
    clearcoatRoughness: spec.clearcoatRoughness,
    ior: spec.ior,
    reflectivity: 0.9,
    envMapIntensity: dimmed ? 0.65 : 1.35,
    roughnessMap: getMicroRoughnessMap(),
    // Subtle warm/colored sheen to mimic thin-edge subsurface bounce on glossy ABS
    sheen: colorKey === 'charcoal' || colorKey === 'black' ? 0.05 : 0.18,
    sheenRoughness: 0.35,
    sheenColor: baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.35),
  });

  materialCache.set(cacheKey, mat);
  return mat;
}

let acrylicMaterial: THREE.MeshPhysicalMaterial | null = null;

export function getAcrylicMaterial(): THREE.MeshPhysicalMaterial {
  if (acrylicMaterial) return acrylicMaterial;
  acrylicMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef6ff'),
    roughness: 0.06,
    metalness: 0.0,
    transmission: 0.88,
    transparent: true,
    opacity: 0.45,
    ior: 1.49,
    thickness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.5,
  });
  return acrylicMaterial;
}
