import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getBeveledBox,
  getSmoothStudGeometry,
  STUD_PITCH,
} from './brickGeometries';
import { type AbsColorKey, getAbsMaterial } from './materials';

interface BaseplateProps {
  cols: number;
  rows: number;
  thickness?: number;
  color?: AbsColorKey;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Optional predicate to skip studs under recessed niches or smooth tile areas */
  skipStud?: (col: number, row: number) => boolean;
}

/**
 * Studded ABS baseplate rendered in just 2 draw calls:
 * 1 beveled plate body + 1 InstancedMesh for all smooth unbranded studs.
 */
export function Baseplate({
  cols,
  rows,
  thickness = 0.24,
  color = 'charcoal',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  skipStud,
}: BaseplateProps) {
  const width = cols * STUD_PITCH;
  const depth = rows * STUD_PITCH;

  const bodyGeo = useMemo(
    () => getBeveledBox(width, thickness, depth, 0.032, 3),
    [width, thickness, depth],
  );
  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const material = useMemo(() => getAbsMaterial(color), [color]);

  const studPositions = useMemo(() => {
    const list: [number, number][] = [];
    const startX = -width / 2 + STUD_PITCH / 2;
    const startZ = -depth / 2 + STUD_PITCH / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (skipStud && skipStud(c, r)) continue;
        list.push([startX + c * STUD_PITCH, startZ + r * STUD_PITCH]);
      }
    }
    return list;
  }, [cols, rows, width, depth, skipStud]);

  const instRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = instRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < studPositions.length; i++) {
      const [sx, sz] = studPositions[i];
      dummy.position.set(sx, thickness, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [studPositions, thickness]);

  return (
    <group position={position} rotation={rotation}>
      <mesh
        geometry={bodyGeo}
        material={material}
        position={[0, thickness / 2, 0]}
        castShadow
        receiveShadow
      />
      {studPositions.length > 0 && (
        <instancedMesh
          ref={instRef}
          args={[studGeo, material, studPositions.length]}
          castShadow
          receiveShadow
        />
      )}
    </group>
  );
}
