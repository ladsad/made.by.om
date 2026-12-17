import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { BrickTextLine } from '../engine/BrickText';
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
  getRelicCardTexture,
  type RelicCardVariant,
} from '../engine/proceduralTextures';

const NOOP_RAYCAST = () => {};

interface PrintedTileButtonProps {
  position: [number, number, number];
  width: number;
  depth: number;
  height?: number;
  label: string;
  bgHex: string;
  textHex: string;
  hoverLabel: string;
  fontSize?: number;
  darkEdges?: boolean;
  borderHex?: string;
  onClick: () => void;
}

function PrintedTileButton({
  position,
  width,
  depth,
  height = 0.2,
  label,
  bgHex,
  textHex,
  hoverLabel,
  fontSize = 58,
  darkEdges = false,
  borderHex,
  onClick,
}: PrintedTileButtonProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const materials = useMemo(() => {
    const tex = getPrintedTileTexture(label, bgHex, textHex, {
      width: 512,
      height: Math.round(512 * (depth / width)),
      fontSize,
      borderHex,
    });
    const sideMat = new THREE.MeshPhysicalMaterial({
      color: bgHex,
      roughness: 0.25,
      clearcoat: 0.62,
      clearcoatRoughness: 0.09,
    });
    const topMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.26,
      clearcoat: 0.45,
      clearcoatRoughness: 0.09,
    });
    // Box face order: +x, -x, +y (top), -y, +z, -z
    return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
  }, [label, bgHex, textHex, width, depth, fontSize, borderHex]);

  const geo = useMemo(
    () => getBeveledBox(width, height, depth, 0.014, 1),
    [width, height, depth],
  );
  const edgesGeo = useMemo(
    () => getBoxEdgesGeometry(width, height, depth),
    [width, height, depth],
  );
  const lineMat = useMemo(
    () => getInkLineMaterial(false, darkEdges),
    [darkEdges],
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const offset = pressed ? -0.05 : hovered ? 0.05 : 0;
    easing.damp(groupRef.current.position, 'y', position[1] + offset, 0.12, delta);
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
        setPressed(false);
        setHoveredLabel(null);
        document.body.style.cursor = 'auto';
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        setPressed(true);
        absAudio.playClick(1.1);
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        setPressed(false);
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

const HERO_RELIC_CARDS: { variant: RelicCardVariant; title: string }[] = [
  { variant: 'back', title: 'Museum of Relics' },
  { variant: 'mask', title: 'Aztec Mask' },
  { variant: 'ring', title: 'Ruby Ring' },
  { variant: 'trex', title: 'T-Rex Fossil' },
];

function RelicsCardStandProp() {
  const [hoveredStand, setHoveredStand] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const cardRefs = useRef<(THREE.Group | null)[]>([]);
  const openProject = useSceneStore((s) => s.openProject);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const darkGrayMat = useMemo(() => getAbsMaterial('darkGray'), []);
  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const cardGeo = useMemo(() => getBeveledBox(1.36, 1.9, 0.04, 0.01, 1), []);
  const cardEdgesGeo = useMemo(() => getBoxEdgesGeometry(1.36, 1.9, 0.04), []);
  const lineMat = useMemo(() => getInkLineMaterial(false, false), []);

  const cardMaterials = useMemo(() => {
    return HERO_RELIC_CARDS.map((card) => {
      const frontTex = getRelicCardTexture(card.variant);
      const backTex = getRelicCardTexture('back');
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: frontTex,
        roughness: 0.28,
        clearcoat: 0.45,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        map: backTex,
        roughness: 0.28,
        clearcoat: 0.45,
      });
      return [whiteMat, whiteMat, whiteMat, whiteMat, frontMat, backMat];
    });
  }, [whiteMat]);

  useFrame((_, delta) => {
    const baseAngles = [0.26, 0.08, -0.09, -0.25];
    const baseOffsetsX = [-0.52, -0.18, 0.18, 0.52];
    const baseOffsetsZ = [-0.21, -0.07, 0.07, 0.21];

    cardRefs.current.forEach((group, idx) => {
      if (!group) return;
      const spreadBoost = hoveredStand ? 1.32 : 1.0;
      const isThisHovered = hoveredIdx === idx;
      const targetRotZ = baseAngles[idx] * spreadBoost;
      const targetX = baseOffsetsX[idx] * (hoveredStand ? 1.2 : 1.0);
      const targetY = 1.15 + (isThisHovered ? 0.28 : hoveredStand ? 0.08 : 0);
      const targetRotX = -0.2 + (isThisHovered ? 0.1 : 0);

      easing.damp(group.rotation, 'z', targetRotZ, 0.16, delta);
      easing.damp(group.rotation, 'x', targetRotX, 0.16, delta);
      easing.damp(group.position, 'x', targetX, 0.16, delta);
      easing.damp(group.position, 'y', targetY, 0.16, delta);
      easing.damp(group.position, 'z', baseOffsetsZ[idx], 0.16, delta);
    });
  });

  return (
    <group
      position={[6.45, 0.3, -1.75]}
      rotation={[0, -0.3, 0]}
      scale={1.15}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredStand(true);
        setHoveredLabel('SET 01 · Museum of Relics — Open Case Study');
        absAudio.playHoverTick();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHoveredStand(false);
        setHoveredIdx(null);
        setHoveredLabel(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        absAudio.playSnap();
        openProject('museum-of-relics');
      }}
    >
      {/* Sleek Slate-Gray Brick Card Tray Contrasting on Dark Charcoal Baseplate */}
      <InkBrick
        size={[2.6, 0.5, 1.05]}
        position={[0, 0.25, -0.05]}
        material={darkGrayMat}
        darkEdges
      />
      <InkBrick
        size={[2.6, 0.24, 0.24]}
        position={[0, 0.12, 0.52]}
        material={darkGrayMat}
        darkEdges
      />

      {HERO_RELIC_CARDS.map((card, idx) => (
        <group
          key={card.variant}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          position={[0, 1.15, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredStand(true);
            setHoveredIdx(idx);
            setHoveredLabel(`SET 01 · Museum of Relics (${card.title})`);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredIdx(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            absAudio.playSnap();
            openProject('museum-of-relics');
          }}
        >
          <mesh
            geometry={cardGeo}
            material={cardMaterials[idx]}
            castShadow
            receiveShadow
          >
            <lineSegments
              geometry={cardEdgesGeo}
              material={lineMat}
              scale={[1.003, 1.003, 1.003]}
              raycast={NOOP_RAYCAST}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MiniToyTruckProp() {
  const groupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const openProject = useSceneStore((s) => s.openProject);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);
  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const blackMat = useMemo(() => getAbsMaterial('black'), []);

  const tireGeo = useMemo(() => getCylinderGeometry(0.24, 0.24, 0.16, 20), []);
  const hubGeo = useMemo(() => getCylinderGeometry(0.12, 0.12, 0.18, 16), []);
  const pulleyGeo = useMemo(() => getCylinderGeometry(0.16, 0.16, 0.14, 18), []);
  const drumRing1 = useMemo(() => getCylinderGeometry(0.26, 0.34, 0.24, 20), []);
  const drumRing2 = useMemo(() => getCylinderGeometry(0.34, 0.34, 0.24, 20), []);
  const drumRing3 = useMemo(() => getCylinderGeometry(0.34, 0.24, 0.24, 20), []);
  const drumCap = useMemo(() => getCylinderGeometry(0.14, 0.24, 0.16, 18), []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      easing.damp(
        groupRef.current.position,
        'y',
        0.3 + (hovered ? 0.09 : 0),
        0.14,
        delta,
      );
    }
    if (mixerRef.current) {
      mixerRef.current.rotation.y += delta * (hovered ? 1.8 : 0.45);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[6.25, 0.3, 3.2]}
      rotation={[0, -0.45, 0]}
      scale={1.08}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel('SET 02 · Modular Toy Truck — Inspect Build');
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
        openProject('modular-toy-truck');
      }}
    >
      {/* Blue Flatbed Chassis */}
      <InkBrick size={[2.75, 0.22, 1.18]} position={[0.1, 0.32, 0]} material={blueMat} />
      <InkBrick size={[1.15, 0.14, 1.24]} position={[0.68, 0.48, 0]} material={lightGrayMat} />

      {/* Red Cab */}
      <InkBrick size={[0.92, 0.38, 1.12]} position={[-0.78, 0.6, 0]} material={redMat} />
      <InkBrick size={[0.18, 0.66, 1.04]} position={[-0.42, 1.02, 0]} material={greenMat} />
      <InkBrick size={[0.78, 0.18, 1.06]} position={[-0.75, 1.32, 0]} material={redMat} />
      <InkBrick size={[0.16, 0.56, 0.16]} position={[-1.12, 1.02, -0.44]} material={redMat} />
      <InkBrick size={[0.16, 0.56, 0.16]} position={[-1.12, 1.02, 0.44]} material={redMat} />
      {/* Yellow Headlight Bar */}
      <InkBrick size={[0.12, 0.18, 0.96]} position={[-1.26, 0.52, 0]} material={yellowMat} />

      {/* 6 Wheels (2 front + 4 tandem rear) */}
      {[
        [-0.78, 0.24, -0.62],
        [-0.78, 0.24, 0.62],
        [0.45, 0.24, -0.62],
        [0.45, 0.24, 0.62],
        [1.02, 0.24, -0.62],
        [1.02, 0.24, 0.62],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <InkMesh edgeKey="mini-tire" geometry={tireGeo} material={blackMat} darkEdges />
          <InkMesh edgeKey="mini-hub" geometry={hubGeo} material={lightGrayMat} />
        </group>
      ))}

      {/* Blue Crane Mast + Boom + Green Pulley */}
      <group position={[-0.08, 0.44, -0.18]}>
        <InkBrick size={[0.24, 1.25, 0.24]} position={[0, 0.62, 0]} material={blueMat} />
        <InkBrick size={[1.55, 0.18, 0.18]} position={[0.66, 1.26, 0]} material={blueMat} />
        <InkMesh
          edgeKey="mini-pulley"
          geometry={pulleyGeo}
          material={redMat}
          position={[0, 1.24, 0.12]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <InkMesh
          edgeKey="mini-pulley"
          geometry={pulleyGeo}
          material={greenMat}
          position={[1.42, 1.24, 0.08]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <InkBrick size={[0.14, 0.26, 0.08]} position={[1.42, 0.94, 0.08]} material={whiteMat} />
      </group>

      {/* Striped Cement Mixer Drum */}
      <group position={[0.78, 0.88, 0.08]} rotation={[0, 0, -0.62]}>
        <group ref={mixerRef}>
          <InkMesh edgeKey="mini-drum1" geometry={drumRing1} material={yellowMat} position={[0, -0.26, 0]} />
          <InkMesh edgeKey="mini-drum2" geometry={drumRing2} material={blueMat} position={[0, -0.02, 0]} />
          <InkMesh edgeKey="mini-drum2" geometry={drumRing2} material={redMat} position={[0, 0.22, 0]} />
          <InkMesh edgeKey="mini-drum3" geometry={drumRing3} material={greenMat} position={[0, 0.46, 0]} />
          <InkMesh edgeKey="mini-drumcap" geometry={drumCap} material={yellowMat} position={[0, 0.66, 0]} />
        </group>
      </group>
    </group>
  );
}

/** Tactile Loose Primary Brick Cluster on Front-Left Corner of XL Baseplate */
function CornerBrickAccent() {
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);
  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const redStudMat = useMemo(() => getStudOutlineMaterial('red'), []);
  const blueStudMat = useMemo(() => getStudOutlineMaterial('blue'), []);

  return (
    <group position={[-7.75, 0.3, 4.5]}>
      {/* Classic Red 2x4 Studded Brick */}
      <InkBrick size={[1.96, 0.36, 0.96]} position={[0, 0.18, 0]} material={redMat} />
      {[-0.75, -0.25, 0.25, 0.75].map((sx) =>
        [-0.25, 0.25].map((sz) => (
          <mesh
            key={`r-${sx}-${sz}`}
            geometry={studGeo}
            material={redStudMat}
            position={[sx, 0.36, sz]}
            castShadow
            receiveShadow
          />
        )),
      )}

      {/* Stacked Blue 2x2 Brick */}
      <InkBrick size={[0.96, 0.36, 0.96]} position={[0.5, 0.54, 0]} material={blueMat} />
      {[0.25, 0.75].map((sx) =>
        [-0.25, 0.25].map((sz) => (
          <mesh
            key={`b-${sx}-${sz}`}
            geometry={studGeo}
            material={blueStudMat}
            position={[sx, 0.72, sz]}
            castShadow
            receiveShadow
          />
        )),
      )}

      {/* Offset Green 1x2 Smooth Tile */}
      <InkBrick size={[0.96, 0.16, 0.48]} position={[-0.5, 0.08, 1.0]} material={greenMat} />
    </group>
  );
}

export function HeroScreen() {
  const setScreen = useSceneStore((s) => s.setScreen);
  const openModal = useSceneStore((s) => s.openModal);

  return (
    <group position={[0, 0, 0]}>
      {/* Expanded XL Dark Charcoal Studded Baseplate (40 x 28 studs = 20 x 14 units, 1,120 studs) */}
      <Baseplate
        cols={40}
        rows={28}
        thickness={0.3}
        color="charcoal"
        skipStud={(c, r) => r >= 1 && r <= 3 && c >= 11 && c <= 28}
      />

      {/* Top Back-Edge Pad-Printed Slate Nav Tiles (WORK, ABOUT, CONTACT) */}
      <group position={[0, 0.3, -5.75]}>
        <PrintedTileButton
          position={[-2.75, 0.1, 0]}
          width={2.4}
          depth={0.92}
          height={0.2}
          label="WORK"
          bgHex="#394353"
          textHex="#F7F8FA"
          borderHex="rgba(226, 232, 240, 0.24)"
          darkEdges
          hoverLabel="WORK — Open Selected Sets Catalog"
          fontSize={62}
          onClick={() => {
            absAudio.playSnap();
            setScreen('shelf');
          }}
        />
        <PrintedTileButton
          position={[0, 0.1, 0]}
          width={2.4}
          depth={0.92}
          height={0.2}
          label="ABOUT"
          bgHex="#394353"
          textHex="#F7F8FA"
          borderHex="rgba(226, 232, 240, 0.24)"
          darkEdges
          hoverLabel="ABOUT — Meet the Builder (Om Dayal)"
          fontSize={62}
          onClick={() => {
            absAudio.playClick(1.0);
            openModal('about');
          }}
        />
        <PrintedTileButton
          position={[2.8, 0.1, 0]}
          width={2.55}
          depth={0.92}
          height={0.2}
          label="CONTACT"
          bgHex="#394353"
          textHex="#F7F8FA"
          borderHex="rgba(226, 232, 240, 0.24)"
          darkEdges
          hoverLabel="CONTACT — Get in Touch"
          fontSize={58}
          onClick={() => {
            absAudio.playClick(0.95);
            openModal('contact');
          }}
        />
      </group>

      {/* High-Contrast Off-White Smooth-Tile Headline + Primary Studded "PLAY" */}
      <group position={[0, 0.3, 0]}>
        <BrickTextLine
          text="I DESIGN"
          colors={['white']}
          position={[-8.75, 0, -4.05]}
          cellSize={0.31}
          height={0.28}
          layers={1}
          letterGap={0.88}
        />
        <BrickTextLine
          text="THINGS YOU"
          colors={['white']}
          position={[-8.75, 0, -1.75]}
          cellSize={0.3}
          height={0.28}
          layers={1}
          letterGap={0.86}
        />
        <BrickTextLine
          text="PLAY"
          colors={['red', 'yellow', 'blue', 'green']}
          position={[-8.75, 0, 0.58]}
          cellSize={0.33}
          height={0.4}
          layers={2}
          letterGap={0.85}
          studded
        />
        <BrickTextLine
          text="WITH"
          colors={['white']}
          position={[-2.15, 0, 0.65]}
          cellSize={0.3}
          height={0.28}
          layers={1}
          letterGap={0.86}
        />
      </group>

      {/* Front-Left Primary Brick Stack Accent */}
      <CornerBrickAccent />

      {/* Pad-Printed LEGO Yellow "EXPLORE WORK ->" CTA Tile Snapped Directly onto Front Studs */}
      <PrintedTileButton
        position={[-2.65, 0.41, 4.45]}
        width={5.1}
        depth={1.26}
        height={0.22}
        label="EXPLORE WORK →"
        bgHex="#F5CD2F"
        textHex="#14191F"
        hoverLabel="EXPLORE WORK → View All 7 Sets"
        fontSize={48}
        onClick={() => {
          absAudio.playSnap();
          setScreen('shelf');
        }}
      />

      {/* Right-Side Real Portfolio Props Scaled for XL Baseplate */}
      <RelicsCardStandProp />
      <MiniToyTruckProp />
    </group>
  );
}
