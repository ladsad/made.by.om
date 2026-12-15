import * as THREE from 'three';
import { isSoftwareWebGL } from './gpuDetect';

export type AbsColorKey =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'white'
  | 'lightGray'
  | 'paleTile'
  | 'darkGray'
  | 'charcoal'
  | 'tan'
  | 'purple'
  | 'parchment'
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
    color: '#D01012',
    roughness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.08,
    ior: 1.54,
  },
  yellow: {
    color: '#F5CD2F',
    roughness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.08,
    ior: 1.54,
  },
  blue: {
    color: '#0055BF',
    roughness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.08,
    ior: 1.54,
  },
  green: {
    color: '#237841',
    roughness: 0.24,
    clearcoat: 0.68,
    clearcoatRoughness: 0.09,
    ior: 1.54,
  },
  white: {
    color: '#F7F8FA',
    roughness: 0.24,
    clearcoat: 0.62,
    clearcoatRoughness: 0.09,
    ior: 1.54,
  },
  lightGray: {
    color: '#B5BAC0',
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
    ior: 1.54,
  },
  paleTile: {
    color: '#E6ECF2',
    roughness: 0.24,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
    ior: 1.54,
  },
  darkGray: {
    color: '#6C7680',
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
    ior: 1.52,
  },
  charcoal: {
    color: '#252A32',
    roughness: 0.3,
    clearcoat: 0.52,
    clearcoatRoughness: 0.12,
    ior: 1.52,
  },
  tan: {
    color: '#C88B65',
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.11,
    ior: 1.54,
  },
  purple: {
    color: '#6A4B9E',
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.09,
    ior: 1.54,
  },
  parchment: {
    color: '#E8CFA3',
    roughness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.14,
    ior: 1.5,
  },
  black: {
    color: '#161A20',
    roughness: 0.28,
    clearcoat: 0.58,
    clearcoatRoughness: 0.1,
    ior: 1.52,
  },
};

const materialCache = new Map<string, THREE.Material>();

export function getAbsMaterial(
  colorKey: AbsColorKey,
  dimmed = false,
): THREE.Material {
  const software = isSoftwareWebGL();
  const cacheKey = `${colorKey}:${dimmed ? 'dim' : 'full'}:${software ? 'sw' : 'hw'}`;
  const existing = materialCache.get(cacheKey);
  if (existing) return existing;

  const spec = ABS_SPECS[colorKey];
  const baseColor = new THREE.Color(spec.color);
  if (dimmed) {
    // Desaturate and lift toward manual paper tone when filtered out
    baseColor.lerp(new THREE.Color('#DCE5EE'), 0.64);
  }

  const mat: THREE.Material = software
    ? new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: dimmed ? 0.52 : spec.roughness + 0.05,
        metalness: 0.03,
        envMapIntensity: dimmed ? 0.45 : 0.88,
      })
    : new THREE.MeshPhysicalMaterial({
        color: baseColor,
        roughness: dimmed ? 0.5 : spec.roughness,
        metalness: 0.0,
        clearcoat: dimmed ? 0.15 : spec.clearcoat,
        clearcoatRoughness: spec.clearcoatRoughness,
        ior: spec.ior,
        reflectivity: 0.75,
        envMapIntensity: dimmed ? 0.45 : 0.9,
      });

  materialCache.set(cacheKey, mat);
  return mat;
}

const inkLineCache = new Map<string, THREE.LineBasicMaterial>();

/**
 * Shared crisp dark ink line material for LEGO-manual edge outlines.
 * Uses cool light-slate edges on charcoal/black parts so brick seams stay legible.
 */
export function getInkLineMaterial(
  dimmed = false,
  darkBody = false,
): THREE.LineBasicMaterial {
  const key = `${dimmed ? 'dim' : 'full'}:${darkBody ? 'dark' : 'light'}`;
  const existing = inkLineCache.get(key);
  if (existing) return existing;

  const mat = new THREE.LineBasicMaterial({
    color: darkBody ? '#5C6878' : '#1C2632',
    transparent: true,
    opacity: dimmed ? 0.22 : darkBody ? 0.72 : 0.78,
  });
  inkLineCache.set(key, mat);
  return mat;
}

const studOutlineCache = new Map<string, THREE.Material>();

/**
 * Generates a single-draw-call instanced stud material with baked LEGO-manual
 * circular ink rings mapped precisely to LatheGeometry UVs:
 * - v = 0.25 (canvas y = 0.75) -> base seam against baseplate
 * - v = 0.50..0.75 (canvas y = 0.25..0.50) -> top chamfer edge ring
 */
export function getStudOutlineMaterial(colorKey: AbsColorKey): THREE.Material {
  const software = isSoftwareWebGL();
  const key = `stud:${colorKey}:${software ? 'sw' : 'hw'}`;
  const cached = studOutlineCache.get(key);
  if (cached) return cached;

  const spec = ABS_SPECS[colorKey];
  if (typeof document === 'undefined') {
    return getAbsMaterial(colorKey);
  }

  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return getAbsMaterial(colorKey);

  ctx.fillStyle = spec.color;
  ctx.fillRect(0, 0, w, h);

  // Subtle side shading gradient for crisp cylinder readability
  const grad = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.75);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.0)');
  grad.addColorStop(1, 'rgba(20,30,45,0.14)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.25, w, h * 0.5);

  // Crisp manual ink rings matching LatheGeometry UV stops
  const inkColor =
    colorKey === 'charcoal' || colorKey === 'black'
      ? 'rgba(130, 145, 165, 0.72)'
      : 'rgba(28, 38, 50, 0.56)';

  // Top chamfer ink band (v ≈ 0.58..0.64 -> canvas y ≈ 0.36..0.42)
  ctx.fillStyle = inkColor;
  ctx.fillRect(0, Math.round(h * 0.34), w, Math.round(h * 0.055));

  // Base plate contact ink seam (v ≈ 0.25..0.29 -> canvas y ≈ 0.71..0.75)
  ctx.fillRect(0, Math.round(h * 0.705), w, Math.round(h * 0.045));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const mat: THREE.Material = software
    ? new THREE.MeshStandardMaterial({
        map: tex,
        roughness: spec.roughness + 0.04,
        metalness: 0.02,
        envMapIntensity: 0.85,
      })
    : new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: spec.roughness,
        metalness: 0.0,
        clearcoat: spec.clearcoat,
        clearcoatRoughness: spec.clearcoatRoughness,
        ior: spec.ior,
        envMapIntensity: 0.88,
      });

  studOutlineCache.set(key, mat);
  return mat;
}

let acrylicMaterial: THREE.Material | null = null;

export function getAcrylicMaterial(): THREE.Material {
  if (acrylicMaterial) return acrylicMaterial;
  acrylicMaterial = isSoftwareWebGL()
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color('#dceeff'),
        roughness: 0.1,
        metalness: 0.05,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#dceeff'),
        roughness: 0.08,
        metalness: 0.04,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        ior: 1.49,
        clearcoat: 0.85,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.2,
      });
  return acrylicMaterial;
}
