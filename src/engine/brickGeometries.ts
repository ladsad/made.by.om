import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const STUD_PITCH = 0.5;
export const PLATE_H = 0.16;
export const BRICK_H = 0.48;
export const STUD_R = 0.155;
export const STUD_H = 0.095;
export const BRICK_GAP = 0.016;

const boxGeoCache = new Map<string, THREE.BufferGeometry>();
const boxEdgesCache = new Map<string, THREE.EdgesGeometry>();
const genericEdgesCache = new Map<string, THREE.EdgesGeometry>();

/**
 * Cached micro-beveled RoundedBoxGeometry for crisp LEGO brick edges.
 */
export function getBeveledBox(
  width: number,
  height: number,
  depth: number,
  radius = 0.012,
  segments = 1,
): THREE.BufferGeometry {
  const effectiveSegments = Math.min(segments, 1);
  const key = `${width.toFixed(3)}:${height.toFixed(3)}:${depth.toFixed(3)}:${radius.toFixed(3)}:${effectiveSegments}`;
  const cached = boxGeoCache.get(key);
  if (cached) return cached;

  const safeRadius = Math.min(radius, width * 0.42, height * 0.42, depth * 0.42);
  const geo = new RoundedBoxGeometry(
    width,
    height,
    depth,
    effectiveSegments,
    safeRadius,
  );
  boxGeoCache.set(key, geo);
  return geo;
}

/**
 * Crisp 12-edge outline geometry derived from BoxGeometry so beveled faces
 * never create noisy double lines.
 */
export function getBoxEdgesGeometry(
  width: number,
  height: number,
  depth: number,
): THREE.EdgesGeometry {
  const key = `edges:${width.toFixed(3)}:${height.toFixed(3)}:${depth.toFixed(3)}`;
  const cached = boxEdgesCache.get(key);
  if (cached) return cached;

  const box = new THREE.BoxGeometry(width, height, depth);
  const edges = new THREE.EdgesGeometry(box, 15);
  box.dispose();
  boxEdgesCache.set(key, edges);
  return edges;
}

/**
 * Cached EdgesGeometry for arbitrary non-box geometries (cylinders, gears, cones).
 */
export function getEdgesForGeometry(
  key: string,
  geo: THREE.BufferGeometry,
  thresholdAngle = 22,
): THREE.EdgesGeometry {
  const fullKey = `${key}:${thresholdAngle}`;
  const cached = genericEdgesCache.get(fullKey);
  if (cached) return cached;

  const edges = new THREE.EdgesGeometry(geo, thresholdAngle);
  genericEdgesCache.set(fullKey, edges);
  return edges;
}

let sharedStudGeo: THREE.BufferGeometry | null = null;

/**
 * Generic unbranded smooth stud with subtle top chamfer.
 * 20 radial segments keep circular manual ink rings crisp in 1 instanced draw call.
 */
export function getSmoothStudGeometry(): THREE.BufferGeometry {
  if (sharedStudGeo) return sharedStudGeo;

  const r = STUD_R;
  const h = STUD_H;
  const c = 0.02;
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r, 0),
    new THREE.Vector2(r, h - c),
    new THREE.Vector2(r - c * 0.85, h),
    new THREE.Vector2(0, h),
  ];
  sharedStudGeo = new THREE.LatheGeometry(points, 20);
  sharedStudGeo.computeVertexNormals();
  return sharedStudGeo;
}

const cylGeoCache = new Map<string, THREE.BufferGeometry>();

export function getCylinderGeometry(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments = 24,
): THREE.BufferGeometry {
  const key = `cyl:${radiusTop.toFixed(3)}:${radiusBottom.toFixed(3)}:${height.toFixed(3)}:${radialSegments}`;
  const cached = cylGeoCache.get(key);
  if (cached) return cached;

  const geo = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    height,
    radialSegments,
  );
  cylGeoCache.set(key, geo);
  return geo;
}

const hexGeoCache = new Map<string, THREE.BufferGeometry>();

export function getBeveledHexGeometry(
  radius = 0.56,
  height = 0.22,
  bevel = 0.022,
): THREE.BufferGeometry {
  const key = `hex:${radius.toFixed(3)}:${height.toFixed(3)}:${bevel.toFixed(3)}`;
  const cached = hexGeoCache.get(key);
  if (cached) return cached;

  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  hexGeoCache.set(key, geo);
  return geo;
}

const gearGeoCache = new Map<string, THREE.BufferGeometry>();

export function getGearGeometry(
  teeth = 12,
  innerRadius = 0.42,
  outerRadius = 0.56,
  thickness = 0.14,
  holeRadius = 0.14,
): THREE.BufferGeometry {
  const key = `gear:${teeth}:${innerRadius}:${outerRadius}:${thickness}:${holeRadius}`;
  const cached = gearGeoCache.get(key);
  if (cached) return cached;

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.74;

    const p0x = Math.cos(a0) * innerRadius;
    const p0y = Math.sin(a0) * innerRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * innerRadius, Math.sin(a1) * innerRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * innerRadius, Math.sin(a4) * innerRadius);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  gearGeoCache.set(key, geo);
  return geo;
}

let sharedPawnGeo: THREE.BufferGeometry | null = null;

export function getAbstractPawnGeometry(): THREE.BufferGeometry {
  if (sharedPawnGeo) return sharedPawnGeo;
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.18, 0.06),
    new THREE.Vector2(0.15, 0.1),
    new THREE.Vector2(0.11, 0.42),
    new THREE.Vector2(0.08, 0.48),
    new THREE.Vector2(0, 0.48),
  ];
  sharedPawnGeo = new THREE.LatheGeometry(pts, 20);
  sharedPawnGeo.computeVertexNormals();
  return sharedPawnGeo;
}
