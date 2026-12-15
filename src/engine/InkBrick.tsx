import { type ReactNode, type Ref, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getBeveledBox,
  getBoxEdgesGeometry,
  getEdgesForGeometry,
} from './brickGeometries';
import { getInkLineMaterial } from './materials';

const NOOP_RAYCAST = () => {};

interface InkBrickProps {
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material | THREE.Material[];
  dimmed?: boolean;
  darkEdges?: boolean;
  bevelRadius?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  meshRef?: Ref<THREE.Mesh>;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerUp?: (e: ThreeEvent<PointerEvent>) => void;
  onClick?: (e: ThreeEvent<PointerEvent>) => void;
  children?: ReactNode;
}

/**
 * LEGO brick/tile mesh paired with razor-clean manual ink edge lines derived from
 * a matching BoxGeometry so chamfer seams never double-draw.
 */
export function InkBrick({
  size,
  position,
  rotation,
  material,
  dimmed = false,
  darkEdges = false,
  bevelRadius = 0.012,
  castShadow = true,
  receiveShadow = true,
  meshRef,
  onPointerOver,
  onPointerOut,
  onPointerDown,
  onPointerUp,
  onClick,
  children,
}: InkBrickProps) {
  const [w, h, d] = size;
  const geo = useMemo(
    () => getBeveledBox(w, h, d, bevelRadius, 1),
    [w, h, d, bevelRadius],
  );
  const edgesGeo = useMemo(() => getBoxEdgesGeometry(w, h, d), [w, h, d]);
  const lineMat = useMemo(
    () => getInkLineMaterial(dimmed, darkEdges),
    [dimmed, darkEdges],
  );

  return (
    <mesh
      ref={meshRef}
      geometry={geo}
      material={material}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClick={onClick}
    >
      <lineSegments
        geometry={edgesGeo}
        material={lineMat}
        scale={[1.003, 1.003, 1.003]}
        raycast={NOOP_RAYCAST}
      />
      {children}
    </mesh>
  );
}

interface InkMeshProps {
  edgeKey: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  thresholdAngle?: number;
  dimmed?: boolean;
  darkEdges?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  meshRef?: Ref<THREE.Mesh>;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  onClick?: (e: ThreeEvent<PointerEvent>) => void;
}

/**
 * Arbitrary non-box mesh (cylinders, drums, arches, cones) with cached ink edges.
 */
export function InkMesh({
  edgeKey,
  geometry,
  material,
  position,
  rotation,
  scale,
  thresholdAngle = 24,
  dimmed = false,
  darkEdges = false,
  castShadow = true,
  receiveShadow = true,
  meshRef,
  onPointerOver,
  onPointerOut,
  onClick,
}: InkMeshProps) {
  const edgesGeo = useMemo(
    () => getEdgesForGeometry(edgeKey, geometry, thresholdAngle),
    [edgeKey, geometry, thresholdAngle],
  );
  const lineMat = useMemo(
    () => getInkLineMaterial(dimmed, darkEdges),
    [dimmed, darkEdges],
  );

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <lineSegments
        geometry={edgesGeo}
        material={lineMat}
        scale={[1.004, 1.004, 1.004]}
        raycast={NOOP_RAYCAST}
      />
    </mesh>
  );
}
