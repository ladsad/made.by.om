import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import { HERO_CARDS } from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { BrickTextLine } from '../engine/BrickText';
import {
  getAbstractPawnGeometry,
  getBeveledBox,
  getBeveledHexGeometry,
} from '../engine/brickGeometries';
import { type AbsColorKey, getAbsMaterial } from '../engine/materials';
import { getGameCardTexture } from '../engine/proceduralTextures';

interface NavBrickProps {
  position: [number, number, number];
  width: number;
  depth?: number;
  height?: number;
  color: AbsColorKey;
  label: string;
  isPill?: boolean;
  onClick: () => void;
}

function InteractiveNavBrick({
  position,
  width,
  depth = 0.56,
  height = 0.16,
  color,
  label,
  isPill = false,
  onClick,
}: NavBrickProps) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const geo = useMemo(
    () => getBeveledBox(width, height, depth, isPill ? height * 0.48 : 0.03, 3),
    [width, height, depth, isPill],
  );
  const mat = useMemo(() => getAbsMaterial(color), [color]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const offset = pressed ? -0.05 : hovered ? 0.04 : 0;
    easing.damp(ref.current.position, 'y', position[1] + offset, 0.12, delta);
  });

  return (
    <mesh
      ref={ref}
      geometry={geo}
      material={mat}
      position={position}
      castShadow
      receiveShadow
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel(label);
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
    />
  );
}

function FannedCardStand() {
  const [hoveredStand, setHoveredStand] = useState(false);
  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const openModal = useSceneStore((s) => s.openModal);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const cardRefs = useRef<(THREE.Group | null)[]>([]);

  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);
  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const standBaseGeo = useMemo(() => getBeveledBox(2.55, 0.56, 1.05, 0.035, 3), []);
  const standFrontLipGeo = useMemo(() => getBeveledBox(2.55, 0.24, 0.28, 0.03, 2), []);
  const cardGeo = useMemo(() => getBeveledBox(1.52, 2.15, 0.045, 0.018, 2), []);

  const cardMaterials = useMemo(() => {
    return HERO_CARDS.map((card) => {
      const tex = getGameCardTexture(card.color);
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.22,
        clearcoat: 0.75,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.1,
      });
      return [whiteMat, whiteMat, whiteMat, whiteMat, frontMat, whiteMat];
    });
  }, [whiteMat]);

  useFrame((_, delta) => {
    const baseAngles = [0.22, 0.03, -0.17];
    const baseOffsetsX = [-0.42, 0.0, 0.44];
    const baseOffsetsZ = [-0.16, 0.0, 0.16];

    cardRefs.current.forEach((group, idx) => {
      if (!group) return;
      const spreadBoost = hoveredStand ? 1.45 : 1.0;
      const isThisHovered = hoveredCardIdx === idx;
      const targetRotZ = baseAngles[idx] * spreadBoost;
      const targetX = baseOffsetsX[idx] * (hoveredStand ? 1.25 : 1.0);
      const targetY = 1.26 + (isThisHovered ? 0.34 : hoveredStand ? 0.1 : 0);
      const targetRotX = -0.22 + (isThisHovered ? 0.14 : 0);

      easing.damp(group.rotation, 'z', targetRotZ, 0.16, delta);
      easing.damp(group.rotation, 'x', targetRotX, 0.16, delta);
      easing.damp(group.position, 'x', targetX, 0.16, delta);
      easing.damp(group.position, 'y', targetY, 0.16, delta);
      easing.damp(group.position, 'z', baseOffsetsZ[idx], 0.16, delta);
    });
  });

  return (
    <group
      position={[5.25, 0.24, 1.85]}
      rotation={[0, -0.32, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredStand(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHoveredStand(false);
        setHoveredCardIdx(null);
        setHoveredLabel(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Charcoal Brick Card Stand */}
      <mesh
        geometry={standBaseGeo}
        material={charcoalMat}
        position={[0, 0.28, -0.08]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={standFrontLipGeo}
        material={charcoalMat}
        position={[0, 0.12, 0.48]}
        castShadow
        receiveShadow
      />

      {/* 3 Fanned Board-Game Cards */}
      {HERO_CARDS.map((card, idx) => (
        <group
          key={card.id}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          position={[0, 1.26, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredCardIdx(idx);
            setHoveredLabel(`Inspect Card: ${card.title}`);
            absAudio.playHoverTick();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredCardIdx(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            absAudio.playSnap();
            openModal('card-preview', card.id);
          }}
        >
          <mesh
            geometry={cardGeo}
            material={cardMaterials[idx]}
            castShadow
            receiveShadow
          />
        </group>
      ))}
    </group>
  );
}

function OrangeDomeCta() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const setScreen = useSceneStore((s) => s.setScreen);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const orangeMat = useMemo(() => getAbsMaterial('orange'), []);
  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetY = pressed ? 0.28 : hovered ? 0.37 : 0.33;
    easing.damp(meshRef.current.position, 'y', targetY, 0.12, delta);
  });

  return (
    <group position={[4.55, 0.24, 3.85]}>
      {/* Base ring */}
      <mesh position={[0, 0.05, 0]} material={charcoalMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.64, 0.68, 0.1, 32]} />
      </mesh>
      {/* Glossy Orange Dome Button */}
      <mesh
        ref={meshRef}
        position={[0, 0.33, 0]}
        scale={[1, 0.56, 1]}
        material={orangeMat}
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel('EXPLORE WORKS →');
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
          absAudio.playClick(0.95);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          setPressed(false);
          absAudio.playSnap();
          setScreen('shelf');
        }}
      >
        <sphereGeometry args={[0.58, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

export function HeroScreen() {
  const setScreen = useSceneStore((s) => s.setScreen);
  const openModal = useSceneStore((s) => s.openModal);

  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);
  const darkGrayMat = useMemo(() => getAbsMaterial('darkGray'), []);
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);

  const navStripGeo = useMemo(() => getBeveledBox(15.0, 0.56, 1.05, 0.032, 3), []);
  const hexChipGeo = useMemo(() => getBeveledHexGeometry(0.34, 0.16, 0.024), []);
  const pawnGeo = useMemo(() => getAbstractPawnGeometry(), []);

  return (
    <group position={[0, 0, 0]}>
      {/* Main Charcoal Studded Baseplate (30 x 20 studs = 15 x 10 units) */}
      <Baseplate
        cols={30}
        rows={20}
        thickness={0.24}
        skipStud={(_c, r) => r <= 1}
      />

      {/* Top Charcoal Flat-Tile Navigation Bar */}
      <group position={[0, 0.24, -4.48]}>
        <mesh
          geometry={navStripGeo}
          material={charcoalMat}
          position={[0, 0.28, 0]}
          castShadow
          receiveShadow
        />
        {/* Decorative segmented flat tiles along the nav rail */}
        {[-1.4, 0.9, 3.0].map((tx, i) => (
          <mesh
            key={i}
            geometry={getBeveledBox(2.15, 0.06, 0.96, 0.015, 2)}
            material={darkGrayMat}
            position={[tx, 0.58, 0]}
            receiveShadow
          />
        ))}

        {/* 3 Primary Brick Nav Tabs */}
        <InteractiveNavBrick
          position={[-5.7, 0.64, 0]}
          width={1.35}
          color="red"
          label="WORK — View Selected Works"
          onClick={() => {
            absAudio.playSnap();
            setScreen('shelf');
          }}
        />
        <InteractiveNavBrick
          position={[-4.15, 0.64, 0]}
          width={1.35}
          color="blue"
          label="PROCESS — Hexa-Foundry Case Study"
          onClick={() => {
            absAudio.playSnap();
            setScreen('case-study');
          }}
        />
        <InteractiveNavBrick
          position={[-2.6, 0.64, 0]}
          width={1.35}
          color="yellow"
          label="ABOUT — Om Dayal (made.by.om)"
          onClick={() => openModal('about')}
        />

        {/* Glossy Orange Pill CTA (CONTACT) */}
        <InteractiveNavBrick
          position={[5.85, 0.65, 0]}
          width={1.75}
          depth={0.54}
          height={0.18}
          color="orange"
          label="CONTACT — Get in Touch"
          isPill
          onClick={() => openModal('contact')}
        />
      </group>

      {/* 3D Multi-Layered Voxel ABS Headline: "I DESIGN THINGS YOU PLAY WITH" */}
      <group position={[-6.55, 0.24, -3.5]}>
        <BrickTextLine
          text="I DESIGN"
          colors={['red', 'blue', 'yellow', 'white', 'yellow', 'green', 'red']}
          position={[0.25, 0, 0]}
          cellSize={0.305}
          height={0.44}
          layers={2}
          letterGap={0.68}
        />
        <BrickTextLine
          text="THINGS"
          colors={['yellow', 'blue', 'red', 'green', 'red', 'white']}
          position={[0.12, 0, 1.92]}
          cellSize={0.305}
          height={0.44}
          layers={2}
          letterGap={0.78}
        />
        <BrickTextLine
          text="YOU PLAY"
          colors={['blue', 'yellow', 'green', 'white', 'blue', 'yellow', 'red']}
          position={[0.0, 0, 3.84]}
          cellSize={0.305}
          height={0.44}
          layers={2}
          letterGap={0.54}
        />
        <BrickTextLine
          text="WITH"
          colors={['red', 'green', 'white', 'yellow']}
          position={[0.05, 0, 5.76]}
          cellSize={0.305}
          height={0.44}
          layers={2}
          letterGap={0.9}
        />
      </group>

      {/* Foreground Board-Game Card Stand with 3 Fanned Cards */}
      <FannedCardStand />

      {/* Geometric Game Tokens Cluster (hex chips, stacked discs, abstract blue cone pawn) */}
      <group position={[2.2, 0.24, 3.45]}>
        {/* Red hex chip */}
        <mesh
          geometry={hexChipGeo}
          material={redMat}
          position={[-0.55, 0, 0.35]}
          castShadow
          receiveShadow
        />
        {/* Stacked red + blue hex chips */}
        <mesh
          geometry={hexChipGeo}
          material={redMat}
          position={[-0.08, 0, -0.1]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={hexChipGeo}
          material={blueMat}
          position={[-0.08, 0.16, -0.1]}
          castShadow
          receiveShadow
        />
        {/* Yellow circular token */}
        <mesh
          position={[0.42, 0.08, 0.42]}
          material={yellowMat}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.34, 0.34, 0.16, 28]} />
        </mesh>
        {/* Stacked green/yellow/blue cylinder discs */}
        <group position={[0.75, 0, -0.32]}>
          <mesh position={[0, 0.08, 0]} material={blueMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 24]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} material={yellowMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 24]} />
          </mesh>
          <mesh position={[0, 0.4, 0]} material={greenMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 24]} />
          </mesh>
        </group>
        {/* Blue abstract cone pawn */}
        <mesh
          geometry={pawnGeo}
          material={blueMat}
          position={[1.38, 0, 0.24]}
          scale={1.15}
          castShadow
          receiveShadow
        />
      </group>

      {/* Glossy Orange Dome CTA Button ("EXPLORE WORKS") */}
      <OrangeDomeCta />
    </group>
  );
}
