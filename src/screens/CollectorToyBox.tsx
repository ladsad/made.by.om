import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import { useSceneStore } from '../store/useSceneStore';
import { InkBrick, InkMesh } from '../engine/InkBrick';
import { getCylinderGeometry } from '../engine/brickGeometries';
import { getAbsMaterial } from '../engine/materials';
import {
  getCollectorBoxTexture,
  getGiantStudCapTexture,
} from '../engine/proceduralTextures';
import { HeroScreen } from './HeroScreen';

// Hero baseplate inside is 20.0 x 14.0 (y = 0 .. 0.30).
// Molded LEGO Yellow Tub Base + Dark Charcoal Inner Liner wraps it snugly.
const TRAY_OUTER_W = 21.1;
const TRAY_OUTER_D = 15.1;
const TRAY_WALL_T = 0.34;
const TRAY_WALL_H = 0.68;

// LEGO Classic Brick Box Body + Cardboard Sleeve + Overhanging 8-Stud Molded Yellow Lid
const SLEEVE_OUTER_W = 21.66;
const SLEEVE_OUTER_D = 15.66;
const SLEEVE_WALL_T = 0.22;
const SLEEVE_H = 5.24; // sits from y = 0.18 .. 5.42 above yellow base foot

const LID_SKIRT_W = 22.44;
const LID_SKIRT_D = 16.44;
const LID_SKIRT_H = 1.02; // y = 5.74 .. 6.76

const LID_CROWN_W = 21.16;
const LID_CROWN_D = 15.16;
const LID_CROWN_H = 0.42; // y = 6.76 .. 7.18

const GIANT_STUD_X = [-7.65, -2.55, 2.55, 7.65];
const GIANT_STUD_Z = [-3.75, 3.75];

export function CollectorToyBox() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const heroStage = useSceneStore((s) => s.heroStage);
  const setHeroStage = useSceneStore((s) => s.setHeroStage);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const boxGroupRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const interiorRef = useRef<THREE.Group>(null);
  const lidProgressRef = useRef(0);

  const trayDarkMat = useMemo(() => getAbsMaterial('black'), []);
  const yellowAbsMat = useMemo(() => getAbsMaterial('yellow'), []);

  const giantStudGeo = useMemo(
    () => getCylinderGeometry(1.62, 1.66, 0.96, 32),
    [],
  );
  const giantStudMaterials = useMemo(() => {
    const capMat = new THREE.MeshPhysicalMaterial({
      map: getGiantStudCapTexture(),
      roughness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.08,
    });
    // CylinderGeometry material groups: [side (0), top cap (1), bottom cap (2)]
    return [yellowAbsMat, capMat, yellowAbsMat];
  }, [yellowAbsMat]);

  const sleeveMaterials = useMemo(() => {
    const makeFaceMat = (face: 'front' | 'back' | 'left' | 'right') =>
      new THREE.MeshPhysicalMaterial({
        map: getCollectorBoxTexture(face),
        roughness: 0.34,
        clearcoat: 0.32,
        clearcoatRoughness: 0.14,
      });

    const frontMat = makeFaceMat('front');
    const backMat = makeFaceMat('back');
    const rightMat = makeFaceMat('right');
    const leftMat = makeFaceMat('left');
    const inner = yellowAbsMat;

    // BoxGeometry face order: [+X, -X, +Y, -Y, +Z, -Z]
    return {
      front: [inner, inner, inner, inner, frontMat, inner],
      back: [inner, inner, inner, inner, inner, backMat],
      right: [rightMat, inner, inner, inner, inner, inner],
      left: [inner, leftMat, inner, inner, inner, inner],
    };
  }, [yellowAbsMat]);

  useFrame((_, delta) => {
    const state = useSceneStore.getState();
    const onHero = state.activeScreen === 'hero';
    const stage = state.heroStage;

    // 1. Brick Box Rotation (discrete Front / Back stops + free 360° drag rotation)
    if (boxGroupRef.current) {
      const baseYaw = !onHero
        ? 0
        : stage === 0
          ? -0.34
          : stage === 1
            ? Math.PI - 0.36
            : 0;
      const desiredYaw =
        baseYaw + (onHero && stage <= 1 ? state.boxYawOffset : 0);
      const currentY = boxGroupRef.current.rotation.y;
      const shortestDelta = Math.atan2(
        Math.sin(desiredYaw - currentY),
        Math.cos(desiredYaw - currentY),
      );
      const rotSmooth = state.isDraggingBox ? 0.06 : 0.34;
      easing.damp(
        boxGroupRef.current.rotation,
        'y',
        currentY + shortestDelta,
        rotSmooth,
        delta,
      );

      const desiredPitch = onHero && stage <= 1 ? state.boxPitchOffset : 0;
      easing.damp(
        boxGroupRef.current.rotation,
        'x',
        desiredPitch,
        rotSmooth,
        delta,
      );
    }

    // 2. Giant 8-Stud LEGO Brick Lid + Sleeve Lift & Clear Kinematics
    const targetLid = !onHero || stage >= 2 ? 1 : 0;
    easing.damp(lidProgressRef, 'current', targetLid, 0.34, delta);
    const p = lidProgressRef.current;

    if (lidGroupRef.current) {
      lidGroupRef.current.visible = p < 0.985;
      lidGroupRef.current.position.y = p * 29.0;
      lidGroupRef.current.position.z = -Math.pow(p, 1.45) * 24.5;
      lidGroupRef.current.rotation.x = -Math.pow(p, 1.25) * 0.44;
    }

    // Cull interior 1,120-stud Hero build while brick box is closed (p <= 0.03)
    if (interiorRef.current) {
      interiorRef.current.visible = p > 0.03;
    }
  });

  const isTopOverview = activeScreen === 'hero' && heroStage === 2;

  return (
    <group ref={boxGroupRef} position={[0, 0, 0]}>
      {/* MOLDED LEGO BRICK TUB BASE FOOT & DARK INNER DISPLAY TRAY */}
      <group>
        {/* LEGO Yellow Molded Tub Foot Rim (peeks beneath sleeve when closed, frames tray when open) */}
        <InkBrick
          size={[21.44, 0.42, 15.44]}
          position={[0, -0.04, 0]}
          material={yellowAbsMat}
        />
        {/* Dark Inner Tray Floor */}
        <InkBrick
          size={[TRAY_OUTER_W, 0.24, TRAY_OUTER_D]}
          position={[0, -0.13, 0]}
          material={trayDarkMat}
          darkEdges
        />
        {/* Front & Back Low-Profile Tray Rim Walls */}
        <InkBrick
          size={[TRAY_OUTER_W, TRAY_WALL_H, TRAY_WALL_T]}
          position={[0, 0.09, TRAY_OUTER_D / 2 - TRAY_WALL_T / 2]}
          material={trayDarkMat}
          darkEdges
        />
        <InkBrick
          size={[TRAY_OUTER_W, TRAY_WALL_H, TRAY_WALL_T]}
          position={[0, 0.09, -TRAY_OUTER_D / 2 + TRAY_WALL_T / 2]}
          material={trayDarkMat}
          darkEdges
        />
        {/* Left & Right Low-Profile Tray Rim Walls */}
        <InkBrick
          size={[TRAY_WALL_T, TRAY_WALL_H, TRAY_OUTER_D - TRAY_WALL_T * 2]}
          position={[-TRAY_OUTER_W / 2 + TRAY_WALL_T / 2, 0.09, 0]}
          material={trayDarkMat}
          darkEdges
        />
        <InkBrick
          size={[TRAY_WALL_T, TRAY_WALL_H, TRAY_OUTER_D - TRAY_WALL_T * 2]}
          position={[TRAY_OUTER_W / 2 - TRAY_WALL_T / 2, 0.09, 0]}
          material={trayDarkMat}
          darkEdges
        />
      </group>

      {/* HERO 40x28 BASEPLATE NESTLED INSIDE THE LEGO BRICK TUB */}
      <group ref={interiorRef}>
        <HeroScreen />
      </group>

      {/* TOP-VIEW CLICK-TO-ZOOM CATCHER (active only in Stage 2 Bird's-Eye View) */}
      {isTopOverview && (
        <mesh
          position={[0, 2.8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredLabel('Click or Scroll to Zoom Into Baseplate ↓');
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredLabel(null);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            absAudio.playSnap();
            setHoveredLabel(null);
            setHeroStage(3);
          }}
        >
          <planeGeometry args={[TRAY_OUTER_W, TRAY_OUTER_D]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* REMOVABLE UPPER LEGO BRICK TUB SLEEVE + MOLDED 8-STUD YELLOW LEGO LID */}
      <group ref={lidGroupRef}>
        {/* 4 Printed LEGO Classic Cardboard Sleeve Walls (y = 0.18 .. 5.42) */}
        <InkBrick
          size={[SLEEVE_OUTER_W, SLEEVE_H, SLEEVE_WALL_T]}
          position={[0, 0.18 + SLEEVE_H / 2, SLEEVE_OUTER_D / 2 - SLEEVE_WALL_T / 2]}
          material={sleeveMaterials.front}
        />
        <InkBrick
          size={[SLEEVE_OUTER_W, SLEEVE_H, SLEEVE_WALL_T]}
          position={[0, 0.18 + SLEEVE_H / 2, -SLEEVE_OUTER_D / 2 + SLEEVE_WALL_T / 2]}
          material={sleeveMaterials.back}
        />
        <InkBrick
          size={[SLEEVE_WALL_T, SLEEVE_H, SLEEVE_OUTER_D - SLEEVE_WALL_T * 2]}
          position={[SLEEVE_OUTER_W / 2 - SLEEVE_WALL_T / 2, 0.18 + SLEEVE_H / 2, 0]}
          material={sleeveMaterials.right}
        />
        <InkBrick
          size={[SLEEVE_WALL_T, SLEEVE_H, SLEEVE_OUTER_D - SLEEVE_WALL_T * 2]}
          position={[-SLEEVE_OUTER_W / 2 + SLEEVE_WALL_T / 2, 0.18 + SLEEVE_H / 2, 0]}
          material={sleeveMaterials.left}
        />

        {/* Exposed Yellow Molded Tub Upper Collar Above Sleeve (y = 5.42 .. 5.74) */}
        <InkBrick
          size={[21.48, 0.34, 15.48]}
          position={[0, 5.58, 0]}
          material={yellowAbsMat}
        />

        {/* Chunky Overhanging LEGO Yellow Molded Lid Rim Skirt (y = 5.74 .. 6.76) */}
        <InkBrick
          size={[LID_SKIRT_W, LID_SKIRT_H, LID_SKIRT_D]}
          position={[0, 6.25, 0]}
          material={yellowAbsMat}
          bevelRadius={0.035}
        />

        {/* Stepped Molded LEGO Brick Crown Plate (y = 6.76 .. 7.18) */}
        <InkBrick
          size={[LID_CROWN_W, LID_CROWN_H, LID_CROWN_D]}
          position={[0, 6.97, 0]}
          material={yellowAbsMat}
          bevelRadius={0.025}
        />

        {/* 8 GIANT 3D MOLDED LEGO STUDS (4 x 2 Grid on Top of Lid, y = 7.18 .. 8.14) */}
        {GIANT_STUD_Z.map((sz) =>
          GIANT_STUD_X.map((sx) => (
            <InkMesh
              key={`giant-stud-${sx}-${sz}`}
              edgeKey="giant-box-stud"
              geometry={giantStudGeo}
              material={giantStudMaterials}
              position={[sx, 7.66, sz]}
              thresholdAngle={24}
            />
          )),
        )}
      </group>
    </group>
  );
}
