import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getBeveledBox,
  getBoxEdgesGeometry,
  getSmoothStudGeometry,
  STUD_PITCH,
} from './brickGeometries';
import {
  type AbsColorKey,
  getAbsMaterial,
  getInkLineMaterial,
  getStudOutlineMaterial,
} from './materials';

const NOOP_RAYCAST = () => {};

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
 * Light Bluish Gray studded LEGO baseplate rendered in 3 draw calls:
 * 1 beveled plate body + 1 crisp ink edge wireframe + 1 InstancedMesh of ink-ringed studs.
 */
export function Baseplate({
  cols,
  rows,
  thickness = 0.24,
  color = 'lightGray',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  skipStud,
}: BaseplateProps) {
  const width = cols * STUD_PITCH;
  const depth = rows * STUD_PITCH;

  const bodyGeo = useMemo(
    () => getBeveledBox(width, thickness, depth, 0.014, 1),
    [width, thickness, depth],
  );
  const bodyEdgesGeo = useMemo(
    () => getBoxEdgesGeometry(width, thickness, depth),
    [width, thickness, depth],
  );
  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const bodyMat = useMemo(() => getAbsMaterial(color), [color]);
  const studMat = useMemo(() => getStudOutlineMaterial(color), [color]);
  const inkLineMat = useMemo(
    () => getInkLineMaterial(false, color === 'charcoal' || color === 'black'),
    [color],
  );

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
        material={bodyMat}
        position={[0, thickness / 2, 0]}
        castShadow
        receiveShadow
      >
        <lineSegments
          geometry={bodyEdgesGeo}
          material={inkLineMat}
          scale={[1.002, 1.004, 1.002]}
          raycast={NOOP_RAYCAST}
        />
      </mesh>
      {studPositions.length > 0 && (
        <instancedMesh
          ref={instRef}
          args={[studGeo, studMat, studPositions.length]}
          receiveShadow
          castShadow
        />
      )}
    </group>
  );
}
