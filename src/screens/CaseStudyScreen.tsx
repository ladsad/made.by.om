import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import {
  getProjectById,
  type ProjectItem,
  type RelicsMode,
  type TruckMode,
} from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { InkBrick, InkMesh } from '../engine/InkBrick';
import {
  getBeveledBox,
  getBoxEdgesGeometry,
  getCylinderGeometry,
  getSmoothStudGeometry,
} from '../engine/brickGeometries';
import {
  getAbsMaterial,
  getInkLineMaterial,
  getStudOutlineMaterial,
} from '../engine/materials';
import {
  getPrintedTileTexture,
  getProjectPlaqueTexture,
  getProjectThumbnailTexture,
  getRelicCardTexture,
  getRelicsBoxTexture,
  type RelicCardVariant,
} from '../engine/proceduralTextures';
import { SCREEN_CENTERS } from '../engine/screenCenters';

const NOOP_RAYCAST = () => {};

interface ManualTileProps {
  position: [number, number, number];
  width: number;
  depth?: number;
  label: string;
  active: boolean;
  hoverLabel: string;
  onClick: () => void;
}

function ManualActionTile({
  position,
  width,
  depth = 0.72,
  label,
  active,
  hoverLabel,
  onClick,
}: ManualTileProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const height = 0.16;
  const bgHex = active ? '#D01012' : '#E6ECF2';
  const textHex = active ? '#F7F8FA' : '#14191F';

  const geo = useMemo(
    () => getBeveledBox(width, height, depth, 0.012, 1),
    [width, height, depth],
  );
  const edgesGeo = useMemo(
    () => getBoxEdgesGeometry(width, height, depth),
    [width, height, depth],
  );
  const lineMat = useMemo(() => getInkLineMaterial(false, false), []);

  const materials = useMemo(() => {
    const tex = getPrintedTileTexture(label, bgHex, textHex, {
      width: 512,
      height: Math.round(512 * (depth / width)),
      fontSize: label.length > 6 ? 60 : 68,
      borderHex: active ? 'rgba(20, 25, 31, 0.55)' : 'rgba(20, 25, 31, 0.22)',
    });
    const sideMat = new THREE.MeshPhysicalMaterial({
      color: bgHex,
      roughness: 0.24,
      clearcoat: 0.65,
    });
    const topMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.22,
      clearcoat: 0.65,
    });
    return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
  }, [label, bgHex, textHex, width, depth, active]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = position[1] + (active ? -0.045 : hovered ? 0.035 : 0);
    easing.damp(groupRef.current.position, 'y', targetY, 0.12, delta);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel(hoverLabel);
        absAudio.playHoverTick();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        setHoveredLabel(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        absAudio.playSnap();
        onClick();
      }}
    >
      <mesh geometry={geo} material={materials} castShadow receiveShadow>
        <lineSegments
          geometry={edgesGeo}
          material={lineMat}
          scale={[1.003, 1.005, 1.003]}
          raycast={NOOP_RAYCAST}
        />
      </mesh>
    </group>
  );
}

/** Crisp 3D LEGO-manual directional snap arrow */
function ManualSnapArrow({
  position,
  rotation = [0, 0, 0],
  visible,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  visible: boolean;
}) {
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const coneGeo = useMemo(() => new THREE.ConeGeometry(0.13, 0.22, 4), []);

  if (!visible) return null;

  return (
    <group position={position} rotation={rotation}>
      <InkBrick size={[0.07, 0.34, 0.07]} position={[0, 0.24, 0]} material={redMat} />
      <InkMesh
        edgeKey="snap-arrow-head"
        geometry={coneGeo}
        material={redMat}
        position={[0, 0, 0]}
        rotation={[Math.PI, Math.PI / 4, 0]}
      />
    </group>
  );
}

/**
 * SET 01 — Museum of Relics Interactive 3D Showcase
 */
const RELIC_CARDS: { variant: Exclude<RelicCardVariant, 'back'>; title: string }[] = [
  { variant: 'urn', title: 'Ancient Urn' },
  { variant: 'mask', title: 'Aztec Mask' },
  { variant: 'ring', title: 'Ruby Ring' },
  { variant: 'trex', title: 'T-Rex Fossil' },
];

function RelicsShowcase() {
  const relicsMode = useSceneStore((s) => s.relicsMode);
  const setRelicsMode = useSceneStore((s) => s.setRelicsMode);
  const inspectedRelicIndex = useSceneStore((s) => s.inspectedRelicIndex);
  const setInspectedRelicIndex = useSceneStore((s) => s.setInspectedRelicIndex);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const cardRefs = useRef<(THREE.Group | null)[]>([]);

  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);
  const parchmentMat = useMemo(() => getAbsMaterial('parchment'), []);
  const purpleMat = useMemo(() => getAbsMaterial('purple'), []);
  const inkLineMat = useMemo(() => getInkLineMaterial(false, false), []);
  const darkSlateMat = useMemo(() => getAbsMaterial('charcoal'), []);

  const cardGeo = useMemo(() => getBeveledBox(1.18, 1.65, 0.036, 0.008, 1), []);
  const cardEdges = useMemo(() => getBoxEdgesGeometry(1.18, 1.65, 0.036), []);

  const boxMaterials = useMemo(() => {
    const front = new THREE.MeshPhysicalMaterial({
      map: getRelicsBoxTexture('front'),
      roughness: 0.3,
      clearcoat: 0.35,
    });
    const side = new THREE.MeshPhysicalMaterial({
      map: getRelicsBoxTexture('side'),
      roughness: 0.3,
      clearcoat: 0.35,
    });
    const top = new THREE.MeshPhysicalMaterial({
      map: getRelicsBoxTexture('top'),
      roughness: 0.3,
      clearcoat: 0.35,
    });
    return [side, side, top, purpleMat, front, front];
  }, [purpleMat]);

  const cardMaterialSets = useMemo(() => {
    const backMat = new THREE.MeshPhysicalMaterial({
      map: getRelicCardTexture('back'),
      roughness: 0.28,
      clearcoat: 0.4,
    });
    return RELIC_CARDS.map((card) => {
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: getRelicCardTexture(card.variant),
        roughness: 0.28,
        clearcoat: 0.4,
      });
      return [
        parchmentMat,
        parchmentMat,
        parchmentMat,
        parchmentMat,
        frontMat,
        backMat,
      ];
    });
  }, [parchmentMat]);

  useFrame((_, delta) => {
    cardRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isInspected = inspectedRelicIndex === idx;
      let tx = 0;
      let ty = 0.65;
      let tz = 0.45;
      let rx = -0.95;
      let ry = 0;
      let rz = 0;

      if (relicsMode === 'deal') {
        tx = -0.15 + idx * 0.94;
        ty = 0.32 + idx * 0.015;
        tz = 0.62 + Math.abs(idx - 1.5) * 0.14;
        rx = -1.46;
        ry = 0;
        rz = (1.5 - idx) * 0.12;
      } else if (relicsMode === 'flip') {
        tx = -0.15 + idx * 0.78;
        ty = 0.68 + idx * 0.02;
        tz = 0.38 + (idx % 2) * 0.08;
        rx = -0.95;
        ry = Math.PI;
        rz = (1.5 - idx) * 0.1;
      } else {
        // 'relics' fanned inspection mode
        tx = -0.15 + idx * 0.78;
        ty = 0.85 + (isInspected ? 0.55 : 0);
        tz = 0.3 + idx * 0.06 + (isInspected ? 0.35 : 0);
        rx = isInspected ? -0.38 : -0.78;
        ry = 0;
        rz = isInspected ? 0 : (1.5 - idx) * 0.11;
      }

      easing.damp(grp.position, 'x', tx, 0.18, delta);
      easing.damp(grp.position, 'y', ty, 0.18, delta);
      easing.damp(grp.position, 'z', tz, 0.18, delta);
      easing.damp(grp.rotation, 'x', rx, 0.18, delta);
      easing.damp(grp.rotation, 'y', ry, 0.18, delta);
      easing.damp(grp.rotation, 'z', rz, 0.18, delta);
    });
  });

  // Curved dashed instruction arrow points from tuck box toward cards
  const arcPoints = useMemo(() => {
    const pts: { pos: [number, number, number]; rotZ: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const x = THREE.MathUtils.lerp(-1.15, 1.05, t);
      const y = 2.15 + Math.sin(t * Math.PI) * 0.72;
      const z = THREE.MathUtils.lerp(-0.95, 0.05, t);
      pts.push({ pos: [x, y, z], rotZ: (0.5 - t) * 0.9 });
    }
    return pts;
  }, []);

  return (
    <group>
      {/* Light Bluish Gray 16 x 12 Baseplate */}
      <Baseplate cols={16} rows={12} thickness={0.24} color="lightGray" />

      {/* Museum of Relics 3D Tuck Box + Open Lid Flap */}
      <group position={[-2.05, 1.32, -0.95]} rotation={[0, 0.24, 0]}>
        <InkBrick
          size={[1.55, 2.16, 0.72]}
          material={boxMaterials}
        />
        {/* Open top tuck lid flap */}
        <InkBrick
          size={[1.52, 0.04, 0.68]}
          position={[0, 1.24, -0.22]}
          rotation={[-0.48, 0, 0]}
          material={purpleMat}
        />
      </group>

      {/* Dashed Curved Manual Arc Arrow from Box to Cards */}
      <group>
        {arcPoints.map((pt, i) => (
          <InkBrick
            key={i}
            size={[0.24, 0.055, 0.055]}
            position={pt.pos}
            rotation={[0, -0.35, pt.rotZ]}
            material={darkSlateMat}
            darkEdges
          />
        ))}
        <ManualSnapArrow
          position={[1.22, 1.88, 0.12]}
          rotation={[0, 0, 0.45]}
          visible
        />
      </group>

      {/* 2 LEGO Brick Excavation Marker Flags (clear of dealt cards) */}
      <group position={[-2.85, 0.24, 0.88]}>
        <InkBrick size={[0.48, 0.26, 0.48]} position={[0, 0.13, 0]} material={redMat} />
        <InkBrick size={[0.08, 0.62, 0.08]} position={[0, 0.56, 0]} material={lightGrayMat} />
        <InkBrick size={[0.52, 0.28, 0.06]} position={[0.28, 0.72, 0]} material={redMat} />
      </group>
      <group position={[2.75, 0.24, -1.65]}>
        <InkBrick size={[0.48, 0.26, 0.48]} position={[0, 0.13, 0]} material={yellowMat} />
        <InkBrick size={[0.08, 0.62, 0.08]} position={[0, 0.56, 0]} material={lightGrayMat} />
        <InkBrick size={[0.52, 0.28, 0.06]} position={[0.28, 0.72, 0]} material={yellowMat} />
      </group>

      {/* 4 Interactive Pixel-Art Relic Cards */}
      {RELIC_CARDS.map((card, idx) => (
        <group
          key={card.variant}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          position={[0, 0.85, 0.35]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredLabel(`Relic Card: ${card.title} (Click to Inspect)`);
            absAudio.playHoverTick();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredLabel(null);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            absAudio.playClick(1.1);
            if (relicsMode !== 'relics') {
              setRelicsMode('relics');
            }
            setInspectedRelicIndex(idx);
          }}
        >
          <mesh
            geometry={cardGeo}
            material={cardMaterialSets[idx]}
            castShadow
            receiveShadow
          >
            <lineSegments
              geometry={cardEdges}
              material={inkLineMat}
              scale={[1.003, 1.003, 1.003]}
              raycast={NOOP_RAYCAST}
            />
          </mesh>
        </group>
      ))}

      {/* Front-Edge Pad-Printed Action Tiles (DEAL, RELICS, FLIP) */}
      {(
        [
          { mode: 'deal', label: 'DEAL', x: -2.15, w: 1.75, hover: 'DEAL — Spread Cards Across Baseplate' },
          { mode: 'relics', label: 'RELICS', x: 0.0, w: 2.0, hover: 'RELICS — Fan & Inspect Relic Artwork' },
          { mode: 'flip', label: 'FLIP', x: 2.15, w: 1.75, hover: 'FLIP — View Museum of Relics Card Backs' },
        ] as { mode: RelicsMode; label: string; x: number; w: number; hover: string }[]
      ).map((btn) => (
        <ManualActionTile
          key={btn.mode}
          position={[btn.x, 0.32, 2.38]}
          width={btn.w}
          label={btn.label}
          active={relicsMode === btn.mode}
          hoverLabel={btn.hover}
          onClick={() => setRelicsMode(btn.mode)}
        />
      ))}
    </group>
  );
}

/**
 * SET 02 — Modular Toy Truck Interactive 3D Showcase
 */
function TruckShowcase() {
  const truckMode = useSceneStore((s) => s.truckMode);
  const setTruckMode = useSceneStore((s) => s.setTruckMode);

  const cabRef = useRef<THREE.Group>(null);
  const craneRef = useRef<THREE.Group>(null);
  const mixerGroupRef = useRef<THREE.Group>(null);
  const mixerSpinRef = useRef<THREE.Group>(null);

  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);
  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);

  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const blueStudMat = useMemo(() => getStudOutlineMaterial('blue'), []);
  const redStudMat = useMemo(() => getStudOutlineMaterial('red'), []);

  const tireGeo = useMemo(() => getCylinderGeometry(0.32, 0.32, 0.22, 24), []);
  const hubGeo = useMemo(() => getCylinderGeometry(0.16, 0.16, 0.25, 18), []);
  const pivotGeo = useMemo(() => getCylinderGeometry(0.24, 0.24, 0.2, 20), []);
  const pulleyGeo = useMemo(() => getCylinderGeometry(0.25, 0.25, 0.18, 22), []);
  const pulleyInnerGeo = useMemo(() => getCylinderGeometry(0.12, 0.12, 0.22, 16), []);
  const drumRingA = useMemo(() => getCylinderGeometry(0.34, 0.44, 0.28, 24), []);
  const drumRingB = useMemo(() => getCylinderGeometry(0.44, 0.44, 0.28, 24), []);
  const drumRingC = useMemo(() => getCylinderGeometry(0.44, 0.32, 0.28, 24), []);
  const drumTipGeo = useMemo(() => getCylinderGeometry(0.16, 0.32, 0.2, 20), []);

  useFrame((_, delta) => {
    const isExplode = truckMode === 'explode';
    const hasCrane = truckMode === 'crane' || truckMode === 'mixer' || isExplode;
    const hasMixer = truckMode === 'mixer' || isExplode;

    if (cabRef.current) {
      easing.damp(cabRef.current.position, 'x', isExplode ? -0.35 : 0, 0.18, delta);
      easing.damp(cabRef.current.position, 'y', isExplode ? 0.35 : 0, 0.18, delta);
    }

    if (craneRef.current) {
      const targetY = isExplode ? 1.05 : hasCrane ? 0 : 1.85;
      const targetScale = hasCrane ? 1 : 0.001;
      easing.damp(craneRef.current.position, 'y', targetY, 0.2, delta);
      easing.damp(craneRef.current.scale, 'x', targetScale, 0.16, delta);
      easing.damp(craneRef.current.scale, 'y', targetScale, 0.16, delta);
      easing.damp(craneRef.current.scale, 'z', targetScale, 0.16, delta);
    }

    if (mixerGroupRef.current) {
      const targetY = isExplode ? 0.95 : hasMixer ? 0 : 1.75;
      const targetX = isExplode ? 0.3 : 0;
      const targetScale = hasMixer ? 1 : 0.001;
      easing.damp(mixerGroupRef.current.position, 'y', targetY, 0.2, delta);
      easing.damp(mixerGroupRef.current.position, 'x', targetX, 0.2, delta);
      easing.damp(mixerGroupRef.current.scale, 'x', targetScale, 0.16, delta);
      easing.damp(mixerGroupRef.current.scale, 'y', targetScale, 0.16, delta);
      easing.damp(mixerGroupRef.current.scale, 'z', targetScale, 0.16, delta);
    }

    if (mixerSpinRef.current && hasMixer) {
      mixerSpinRef.current.rotation.y += delta * 0.65;
    }
  });

  const showSnapArrows = truckMode === 'explode';

  return (
    <group>
      {/* Light Bluish Gray 16 x 12 Baseplate */}
      <Baseplate cols={16} rows={12} thickness={0.24} color="lightGray" />

      {/* Main Modular Toy Truck Assembly */}
      <group position={[-0.15, 0.24, -0.35]} scale={1.18}>
        {/* CHASSIS & WHEELS */}
        <group>
          <InkBrick size={[3.65, 0.24, 1.48]} position={[0.15, 0.42, 0]} material={blueMat} />
          {/* Blue Chassis Studs */}
          {[0.55, 1.05, 1.55].map((sx) =>
            [-0.45, 0.45].map((sz) => (
              <mesh
                key={`${sx}-${sz}`}
                geometry={studGeo}
                material={blueStudMat}
                position={[sx, 0.54, sz]}
                castShadow
                receiveShadow
              />
            )),
          )}
          {/* Yellow Side Trim & Light Gray Rear Wheel Arches */}
          <InkBrick size={[0.85, 0.18, 1.52]} position={[-0.35, 0.56, 0]} material={yellowMat} />
          <InkBrick size={[1.48, 0.2, 1.56]} position={[1.0, 0.62, 0]} material={lightGrayMat} />
          {/* Rear Bumper */}
          <InkBrick size={[0.18, 0.24, 1.42]} position={[1.95, 0.42, 0]} material={blueMat} />

          {/* 6 Rubber Tires + Light Gray Hubs */}
          {[
            [-1.1, 0.32, -0.78],
            [-1.1, 0.32, 0.78],
            [0.62, 0.32, -0.78],
            [0.62, 0.32, 0.78],
            [1.36, 0.32, -0.78],
            [1.36, 0.32, 0.78],
          ].map(([wx, wy, wz], i) => (
            <group key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <InkMesh edgeKey="truck-tire" geometry={tireGeo} material={charcoalMat} darkEdges />
              <InkMesh edgeKey="truck-hub" geometry={hubGeo} material={lightGrayMat} />
            </group>
          ))}
        </group>

        {/* RED CAB MODULE */}
        <group ref={cabRef}>
          <InkBrick size={[1.2, 0.44, 1.4]} position={[-1.08, 0.76, 0]} material={redMat} />
          <InkBrick size={[0.16, 0.24, 1.18]} position={[-1.68, 0.68, 0]} material={charcoalMat} darkEdges />
          <InkBrick size={[0.14, 0.2, 0.24]} position={[-1.68, 0.68, -0.45]} material={yellowMat} />
          <InkBrick size={[0.14, 0.2, 0.24]} position={[-1.68, 0.68, 0.45]} material={yellowMat} />
          {/* Green Cab Bulkhead + Yellow Seat */}
          <InkBrick size={[0.2, 0.84, 1.32]} position={[-0.58, 1.32, 0]} material={greenMat} />
          <InkBrick size={[0.42, 0.36, 0.75]} position={[-0.95, 1.12, 0]} material={yellowMat} />
          {/* Front Windshield Pillars & Roof */}
          <InkBrick size={[0.18, 0.68, 0.18]} position={[-1.48, 1.3, -0.56]} material={redMat} />
          <InkBrick size={[0.18, 0.68, 0.18]} position={[-1.48, 1.3, 0.56]} material={redMat} />
          <InkBrick size={[0.96, 0.2, 1.36]} position={[-1.04, 1.72, 0]} material={redMat} />
          {[-1.22, -0.82].map((sx) =>
            [-0.36, 0.36].map((sz) => (
              <mesh
                key={`cab-stud-${sx}-${sz}`}
                geometry={studGeo}
                material={redStudMat}
                position={[sx, 1.82, sz]}
                castShadow
                receiveShadow
              />
            )),
          )}
        </group>

        {/* CRANE MODULE */}
        <group ref={craneRef}>
          <InkBrick size={[0.38, 0.18, 0.48]} position={[-0.22, 0.62, -0.2]} material={lightGrayMat} />
          <InkBrick size={[0.26, 1.55, 0.26]} position={[-0.22, 1.44, -0.2]} material={blueMat} />
          {/* Red Swivel Joint */}
          <InkMesh
            edgeKey="truck-pivot"
            geometry={pivotGeo}
            material={redMat}
            position={[-0.22, 2.22, -0.16]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <InkBrick size={[2.05, 0.2, 0.2]} position={[0.72, 2.25, -0.16]} material={blueMat} />
          {/* Green Pulley Wheel + White Hook */}
          <InkMesh
            edgeKey="truck-pulley"
            geometry={pulleyGeo}
            material={greenMat}
            position={[1.76, 2.24, -0.08]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <InkMesh
            edgeKey="truck-pulley-hub"
            geometry={pulleyInnerGeo}
            material={yellowMat}
            position={[1.76, 2.24, -0.08]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <InkBrick size={[0.1, 0.34, 0.08]} position={[1.76, 1.88, -0.08]} material={whiteMat} />
          <InkBrick size={[0.26, 0.1, 0.1]} position={[1.68, 1.68, -0.08]} material={whiteMat} />
        </group>

        {/* STRIPED CEMENT MIXER MODULE */}
        <group ref={mixerGroupRef}>
          <InkBrick size={[0.55, 0.22, 0.72]} position={[0.96, 0.78, 0.1]} material={yellowMat} />
          <group position={[1.05, 1.24, 0.1]} rotation={[0, 0, -0.62]}>
            <group ref={mixerSpinRef}>
              <InkMesh edgeKey="drumA" geometry={drumRingA} material={yellowMat} position={[0, -0.38, 0]} />
              <InkMesh edgeKey="drumB" geometry={drumRingB} material={blueMat} position={[0, -0.1, 0]} />
              <InkMesh edgeKey="drumB" geometry={drumRingB} material={redMat} position={[0, 0.18, 0]} />
              <InkMesh edgeKey="drumC" geometry={drumRingC} material={greenMat} position={[0, 0.46, 0]} />
              <InkMesh edgeKey="drumTip" geometry={drumTipGeo} material={yellowMat} position={[0, 0.7, 0]} />
            </group>
          </group>
        </group>

        {/* Manual-Style Red Snap Direction Arrows in Explode Mode */}
        <ManualSnapArrow position={[-0.22, 0.92, -0.2]} visible={showSnapArrows} />
        <ManualSnapArrow position={[1.15, 0.95, 0.1]} visible={showSnapArrows} />
        <ManualSnapArrow position={[-1.08, 0.65, 0.78]} visible={showSnapArrows} />
      </group>

      {/* 4 Front-Edge Pad-Printed Mode Tiles (FLATBED, CRANE, MIXER, EXPLODE) */}
      {(
        [
          { mode: 'flatbed', label: 'FLATBED', x: -2.65, hover: 'FLATBED — Open Modular Chassis Only' },
          { mode: 'crane', label: 'CRANE', x: -0.88, hover: 'CRANE — Mount Pulley Crane Boom' },
          { mode: 'mixer', label: 'MIXER', x: 0.88, hover: 'MIXER — Mount Crane & Rotating Mixer Drum' },
          { mode: 'explode', label: 'EXPLODE', x: 2.65, hover: 'EXPLODE — Inspect Sub-Assembly Snap Vectors' },
        ] as { mode: TruckMode; label: string; x: number; hover: string }[]
      ).map((btn) => (
        <ManualActionTile
          key={btn.mode}
          position={[btn.x, 0.32, 2.38]}
          width={1.58}
          label={btn.label}
          active={truckMode === btn.mode}
          hoverLabel={btn.hover}
          onClick={() => setTruckMode(btn.mode)}
        />
      ))}
    </group>
  );
}

/**
 * SETS 03–07 — LEGO-Framed Collector Display Easel Showcase
 */
function CatalogEaselShowcase({ project }: { project: ProjectItem }) {
  const easelRotated = useSceneStore((s) => s.easelRotated);
  const toggleEaselRotated = useSceneStore((s) => s.toggleEaselRotated);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);
  const easelRef = useRef<THREE.Group>(null);

  const frameMat = useMemo(
    () => getAbsMaterial(project.frameColor),
    [project.frameColor],
  );
  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const darkGrayMat = useMemo(() => getAbsMaterial('darkGray'), []);
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);

  const thumbMat = useMemo(() => {
    const tex = getProjectThumbnailTexture(project.id);
    return new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.28,
      clearcoat: 0.4,
    });
  }, [project.id]);

  const plaqueMat = useMemo(() => {
    const tex = getProjectPlaqueTexture(project.setNumber, project.shortTitle, false);
    return new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.25,
      clearcoat: 0.45,
    });
  }, [project.setNumber, project.shortTitle]);

  useFrame((_, delta) => {
    if (!easelRef.current) return;
    easing.damp(easelRef.current.rotation, 'y', easelRotated ? -0.45 : 0.04, 0.18, delta);
  });

  return (
    <group>
      <Baseplate cols={16} rows={12} thickness={0.24} color="lightGray" />

      {/* Angled LEGO-Framed Collector Display Easel */}
      <group
        ref={easelRef}
        position={[0, 0.24, -0.35]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredLabel(`${project.setNumber} · ${project.title} (Click to Angle)`);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          absAudio.playClick(1.05);
          toggleEaselRotated();
        }}
      >
        {/* Support Struts */}
        <InkBrick size={[0.35, 1.4, 0.85]} position={[-1.4, 0.7, -0.55]} material={darkGrayMat} />
        <InkBrick size={[0.35, 1.4, 0.85]} position={[1.4, 0.7, -0.55]} material={darkGrayMat} />

        {/* Tilted Frame */}
        <group position={[0, 1.95, 0]} rotation={[-0.22, 0, 0]}>
          <InkBrick size={[5.0, 0.26, 0.42]} position={[0, 1.72, 0]} material={frameMat} />
          <InkBrick size={[5.0, 0.26, 0.42]} position={[0, -1.72, 0]} material={frameMat} />
          <InkBrick size={[0.26, 3.2, 0.42]} position={[-2.37, 0, 0]} material={frameMat} />
          <InkBrick size={[0.26, 3.2, 0.42]} position={[2.37, 0, 0]} material={frameMat} />

          {/* Artwork Panel */}
          <InkBrick
            size={[4.48, 2.38, 0.16]}
            position={[0, 0.4, -0.05]}
            material={[whiteMat, whiteMat, whiteMat, whiteMat, thumbMat, whiteMat]}
          />
          {/* Title Plaque */}
          <InkBrick
            size={[4.48, 0.78, 0.22]}
            position={[0, -1.2, 0.02]}
            material={[whiteMat, whiteMat, whiteMat, whiteMat, plaqueMat, whiteMat]}
          />
        </group>
      </group>

      {/* Accent Brick Tokens on Rear-Right Studs */}
      <InkBrick size={[0.48, 0.28, 0.48]} position={[2.75, 0.38, 1.1]} material={redMat} />
      <InkBrick size={[0.48, 0.44, 0.48]} position={[3.3, 0.46, 0.7]} material={yellowMat} />

      {/* Front-Edge Pad-Printed View Tiles */}
      <ManualActionTile
        position={[-1.2, 0.32, 2.38]}
        width={1.85}
        label="FRONT"
        active={!easelRotated}
        hoverLabel="FRONT — Face Easel Straight On"
        onClick={() => {
          if (easelRotated) toggleEaselRotated();
        }}
      />
      <ManualActionTile
        position={[1.2, 0.32, 2.38]}
        width={1.85}
        label="ANGLE"
        active={easelRotated}
        hoverLabel="ANGLE — Tilt Easel to Inspect Frame"
        onClick={() => {
          if (!easelRotated) toggleEaselRotated();
        }}
      />
    </group>
  );
}

export function CaseStudyScreen() {
  const activeProjectId = useSceneStore((s) => s.activeProjectId);
  const project = getProjectById(activeProjectId);
  const centerX = SCREEN_CENTERS['case-study'];

  return (
    <group position={[centerX - 0.8, 0, 0.15]} rotation={[0, 0.22, 0]}>
      {project.interactive3d === 'relics' ? (
        <RelicsShowcase />
      ) : project.interactive3d === 'truck' ? (
        <TruckShowcase />
      ) : (
        <CatalogEaselShowcase project={project} />
      )}
    </group>
  );
}
