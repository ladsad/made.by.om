import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import type { ProjectFilter } from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { BrickTextLine } from '../engine/BrickText';
import {
  getAbstractPawnGeometry,
  getBeveledBox,
  getBeveledHexGeometry,
  getGearGeometry,
} from '../engine/brickGeometries';
import { type AbsColorKey, getAbsMaterial } from '../engine/materials';
import { getGameCardTexture } from '../engine/proceduralTextures';
import { SCREEN_CENTERS } from '../engine/StudioRig';

interface FilterBrickProps {
  position: [number, number, number];
  width: number;
  color: AbsColorKey;
  filterKey: ProjectFilter;
  label: string;
}

function FilterTabBrick({
  position,
  width,
  color,
  filterKey,
  label,
}: FilterBrickProps) {
  const ref = useRef<THREE.Mesh>(null);
  const activeFilter = useSceneStore((s) => s.activeFilter);
  const setFilter = useSceneStore((s) => s.setFilter);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);
  const [hovered, setHovered] = useState(false);

  const isActive = activeFilter === filterKey;
  const geo = useMemo(() => getBeveledBox(width, 0.2, 0.38, 0.025, 2), [width]);
  const mat = useMemo(() => getAbsMaterial(color), [color]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    // Physically depress active filter brick, slightly lift on hover
    const targetY = position[1] + (isActive ? -0.06 : hovered ? 0.045 : 0);
    easing.damp(ref.current.position, 'y', targetY, 0.14, delta);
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
        setHoveredLabel(`Filter: ${label}`);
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
        absAudio.playClick(1.05);
        setFilter(filterKey);
      }}
    />
  );
}

interface NicheFrameProps {
  color: AbsColorKey;
  splitRightColor?: AbsColorKey;
  dimmed: boolean;
}

function NicheFrame({ color, splitRightColor, dimmed }: NicheFrameProps) {
  const mainMat = useMemo(() => getAbsMaterial(color, dimmed), [color, dimmed]);
  const rightMat = useMemo(
    () => getAbsMaterial(splitRightColor ?? color, dimmed),
    [splitRightColor, color, dimmed],
  );

  const w = 4.05;
  const h = 5.45;
  const wallT = 0.28;
  const depth = 0.92;
  const bayH = 2.95; // Upper recessed display window height

  return (
    <group>
      {/* Backplate behind upper display bay */}
      {splitRightColor ? (
        <>
          <mesh
            geometry={getBeveledBox(w / 2, 0.12, bayH, 0.015, 2)}
            material={mainMat}
            position={[-w / 4, 0.06, -h / 2 + bayH / 2 + wallT]}
            receiveShadow
          />
          <mesh
            geometry={getBeveledBox(w / 2, 0.12, bayH, 0.015, 2)}
            material={rightMat}
            position={[w / 4, 0.06, -h / 2 + bayH / 2 + wallT]}
            receiveShadow
          />
        </>
      ) : (
        <mesh
          geometry={getBeveledBox(w, 0.12, bayH, 0.015, 2)}
          material={mainMat}
          position={[0, 0.06, -h / 2 + bayH / 2 + wallT]}
          receiveShadow
        />
      )}

      {/* Top border beam */}
      {splitRightColor ? (
        <>
          <mesh
            geometry={getBeveledBox(w / 2, depth, wallT, 0.025, 2)}
            material={mainMat}
            position={[-w / 4, depth / 2, -h / 2 + wallT / 2]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={getBeveledBox(w / 2, depth, wallT, 0.025, 2)}
            material={rightMat}
            position={[w / 4, depth / 2, -h / 2 + wallT / 2]}
            castShadow
            receiveShadow
          />
        </>
      ) : (
        <mesh
          geometry={getBeveledBox(w, depth, wallT, 0.025, 2)}
          material={mainMat}
          position={[0, depth / 2, -h / 2 + wallT / 2]}
          castShadow
          receiveShadow
        />
      )}

      {/* Left & Right border pillars */}
      <mesh
        geometry={getBeveledBox(wallT, depth, h, 0.025, 2)}
        material={mainMat}
        position={[-w / 2 + wallT / 2, depth / 2, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={getBeveledBox(wallT, depth, h, 0.025, 2)}
        material={rightMat}
        position={[w / 2 - wallT / 2, depth / 2, 0]}
        castShadow
        receiveShadow
      />

      {/* Lower solid card panel (also acts as shelf floor for the recessed bay) */}
      {splitRightColor ? (
        <>
          <mesh
            geometry={getBeveledBox(w / 2 - 0.02, depth, h - bayH - wallT, 0.025, 2)}
            material={mainMat}
            position={[-w / 4, depth / 2, h / 2 - (h - bayH - wallT) / 2]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={getBeveledBox(w / 2 - 0.02, depth, h - bayH - wallT, 0.025, 2)}
            material={rightMat}
            position={[w / 4, depth / 2, h / 2 - (h - bayH - wallT) / 2]}
            castShadow
            receiveShadow
          />
        </>
      ) : (
        <mesh
          geometry={getBeveledBox(w, depth, h - bayH - wallT, 0.025, 2)}
          material={mainMat}
          position={[0, depth / 2, h / 2 - (h - bayH - wallT) / 2]}
          castShadow
          receiveShadow
        />
      )}
    </group>
  );
}

/** Red Niche: Miniature Hexa-Foundry Board Game + Orange CTA Brick */
function RedBoardGameNiche({
  position,
  dimmed,
  elevated,
}: {
  position: [number, number, number];
  dimmed: boolean;
  elevated: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ctaRef = useRef<THREE.Mesh>(null);
  const [ctaHover, setCtaHover] = useState(false);
  const [ctaPressed, setCtaPressed] = useState(false);

  const setScreen = useSceneStore((s) => s.setScreen);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const hexGeo = useMemo(() => getBeveledHexGeometry(0.27, 0.14, 0.02), []);
  const pawnGeo = useMemo(() => getAbstractPawnGeometry(), []);
  const redMat = useMemo(() => getAbsMaterial('red', dimmed), [dimmed]);
  const blueMat = useMemo(() => getAbsMaterial('blue', dimmed), [dimmed]);
  const yellowMat = useMemo(() => getAbsMaterial('yellow', dimmed), [dimmed]);
  const greenMat = useMemo(() => getAbsMaterial('green', dimmed), [dimmed]);
  const whiteMat = useMemo(() => getAbsMaterial('white', dimmed), [dimmed]);
  const orangeMat = useMemo(() => getAbsMaterial('orange', dimmed), [dimmed]);
  const boxTex = useMemo(() => getGameCardTexture('red'), []);

  const hexCluster: { x: number; y: number; color: AbsColorKey }[] = [
    { x: 0, y: 0, color: 'yellow' },
    { x: 0.48, y: 0, color: 'green' },
    { x: -0.48, y: 0, color: 'blue' },
    { x: 0.24, y: 0.42, color: 'red' },
    { x: -0.24, y: 0.42, color: 'yellow' },
    { x: 0.24, y: -0.42, color: 'blue' },
    { x: -0.24, y: -0.42, color: 'green' },
  ];

  useFrame((_, delta) => {
    if (groupRef.current) {
      easing.damp(
        groupRef.current.position,
        'y',
        position[1] + (elevated ? 0.16 : 0),
        0.18,
        delta,
      );
    }
    if (ctaRef.current) {
      const targetY = 0.99 + (ctaPressed ? -0.04 : ctaHover ? 0.04 : 0);
      easing.damp(ctaRef.current.position, 'y', targetY, 0.12, delta);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredLabel('Hexa-Foundry — Board Game');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHoveredLabel(null);
      }}
    >
      <NicheFrame color="red" dimmed={dimmed} />

      {/* Miniature Hex-Tile Board resting upright on the inner shelf ledge */}
      <group position={[0.05, 0.56, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        {hexCluster.map((h, i) => (
          <mesh
            key={i}
            geometry={hexGeo}
            material={getAbsMaterial(h.color, dimmed)}
            position={[h.x, 0, h.y]}
            castShadow
            receiveShadow
          />
        ))}
        {/* Tiny abstract pawns on the hex board */}
        <mesh
          geometry={pawnGeo}
          material={redMat}
          position={[0.1, 0.14, 0.05]}
          scale={0.62}
          castShadow
        />
        <mesh
          geometry={pawnGeo}
          material={whiteMat}
          position={[-0.38, 0.14, 0.12]}
          scale={0.62}
          castShadow
        />
        <mesh
          geometry={pawnGeo}
          material={blueMat}
          position={[0.38, 0.14, -0.28]}
          scale={0.62}
          castShadow
        />
        {/* Tiny printed game box standing behind the hexes */}
        <mesh position={[-0.52, 0.36, -0.68]} rotation={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.68, 0.72, 0.24]} />
          <meshPhysicalMaterial
            map={boxTex}
            roughness={0.22}
            clearcoat={0.7}
          />
        </mesh>
        {/* Loose accent tiles */}
        <mesh
          geometry={getBeveledBox(0.24, 0.12, 0.24, 0.02, 2)}
          material={greenMat}
          position={[-0.95, 0.06, 0.38]}
          castShadow
        />
        <mesh
          geometry={getBeveledBox(0.24, 0.12, 0.24, 0.02, 2)}
          material={yellowMat}
          position={[0.92, 0.06, 0.32]}
          castShadow
        />
      </group>

      {/* Raised tile metadata bars on the lower front panel */}
      {[
        { z: 1.05, w: 2.8, x: -0.22 },
        { z: 1.36, w: 2.1, x: -0.57 },
        { z: 1.67, w: 2.55, x: -0.35 },
      ].map((bar, i) => (
        <mesh
          key={i}
          geometry={getBeveledBox(bar.w, 0.1, 0.16, 0.02, 2)}
          material={redMat}
          position={[bar.x, 0.96, bar.z]}
          castShadow
          receiveShadow
        />
      ))}

      {/* Single Orange Accent CTA Brick ("VIEW CASE STUDY") */}
      <mesh
        ref={ctaRef}
        geometry={getBeveledBox(1.58, 0.18, 0.44, 0.03, 3)}
        material={orangeMat}
        position={[-0.84, 0.99, 2.24]}
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          setCtaHover(true);
          setHoveredLabel('VIEW CASE STUDY — Hexa-Foundry →');
          absAudio.playHoverTick();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setCtaHover(false);
          setCtaPressed(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          setCtaPressed(true);
          absAudio.playClick(0.95);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          setCtaPressed(false);
          absAudio.playSnap();
          setScreen('case-study');
        }}
      />
    </group>
  );
}

/** Blue Niche: Animated Kinetic Desk Toy (Interlocking Gears & Lever) */
function BlueKineticToyNiche({
  position,
  dimmed,
  elevated,
}: {
  position: [number, number, number];
  dimmed: boolean;
  elevated: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gearLeftRef = useRef<THREE.Mesh>(null);
  const gearRightRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);
  const openModal = useSceneStore((s) => s.openModal);

  const blueMat = useMemo(() => getAbsMaterial('blue', dimmed), [dimmed]);
  const tanMat = useMemo(() => getAbsMaterial('tan', dimmed), [dimmed]);
  const gearMat = useMemo(() => getAbsMaterial('lightGray', dimmed), [dimmed]);
  const darkMat = useMemo(() => getAbsMaterial('darkGray', dimmed), [dimmed]);

  const gearGeoA = useMemo(() => getGearGeometry(12, 0.4, 0.54, 0.14, 0.13), []);
  const gearGeoB = useMemo(() => getGearGeometry(10, 0.34, 0.47, 0.14, 0.12), []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      easing.damp(
        groupRef.current.position,
        'y',
        position[1] + (elevated ? 0.16 : 0),
        0.18,
        delta,
      );
    }
    const speed = hovered ? 1.85 : 0.48;
    if (gearLeftRef.current) {
      gearLeftRef.current.rotation.z += delta * speed;
    }
    if (gearRightRef.current) {
      gearRightRef.current.rotation.z -= delta * speed * (12 / 10);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel('Kinetic Desk Toy — Toy & Character Design');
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
        absAudio.playClick(1.1);
        openModal('card-preview', 'card-toy');
      }}
    >
      <NicheFrame color="blue" dimmed={dimmed} />

      {/* Mechanical Gear & Lever Assembly on Tan Brick Plinth */}
      <group position={[0, 0.56, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Tan Brick Plinth */}
        <mesh
          geometry={getBeveledBox(2.25, 0.34, 0.95, 0.03, 2)}
          material={tanMat}
          position={[0, 0.17, 0]}
          castShadow
          receiveShadow
        />
        {/* Dual vertical support brackets */}
        <mesh
          geometry={getBeveledBox(0.24, 0.96, 0.36, 0.025, 2)}
          material={tanMat}
          position={[-0.48, 0.72, 0.18]}
          castShadow
        />
        <mesh
          geometry={getBeveledBox(0.24, 0.96, 0.36, 0.025, 2)}
          material={tanMat}
          position={[0.42, 0.72, 0.18]}
          castShadow
        />
        {/* Interlocking Spur Gears */}
        <mesh
          ref={gearLeftRef}
          geometry={gearGeoA}
          material={gearMat}
          position={[-0.48, 0.95, -0.06]}
          castShadow
          receiveShadow
        />
        <mesh
          ref={gearRightRef}
          geometry={gearGeoB}
          material={gearMat}
          position={[0.42, 0.95, -0.06]}
          castShadow
          receiveShadow
        />
        {/* Axle Pins */}
        <mesh position={[-0.48, 0.95, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={darkMat}>
          <cylinderGeometry args={[0.1, 0.1, 0.6, 16]} />
        </mesh>
        <mesh position={[0.42, 0.95, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={darkMat}>
          <cylinderGeometry args={[0.1, 0.1, 0.6, 16]} />
        </mesh>
        {/* Side Crank Lever */}
        <mesh
          geometry={getBeveledBox(0.14, 0.65, 0.14, 0.02, 2)}
          material={gearMat}
          position={[0.72, 1.25, 0.18]}
          rotation={[0, 0, -0.45]}
          castShadow
        />
      </group>

      {/* Raised tile metadata bars on lower front panel */}
      {[
        { z: 1.05, w: 2.75, x: -0.24 },
        { z: 1.36, w: 2.35, x: -0.44 },
        { z: 1.67, w: 1.95, x: -0.64 },
        { z: 2.08, w: 1.35, x: -0.94 },
      ].map((bar, i) => (
        <mesh
          key={i}
          geometry={getBeveledBox(bar.w, 0.1, 0.16, 0.02, 2)}
          material={blueMat}
          position={[bar.x, 0.96, bar.z]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

/** Yellow/Green Split Niche: Polyhedral Dice Cluster & Mini Puzzle Cards */
function SplitPuzzleNiche({
  position,
  dimmed,
  elevated,
}: {
  position: [number, number, number];
  dimmed: boolean;
  elevated: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const diceGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);
  const openModal = useSceneStore((s) => s.openModal);

  const redMat = useMemo(() => getAbsMaterial('red', dimmed), [dimmed]);
  const greenMat = useMemo(() => getAbsMaterial('green', dimmed), [dimmed]);
  const orangeMat = useMemo(() => getAbsMaterial('orange', dimmed), [dimmed]);
  const yellowMat = useMemo(() => getAbsMaterial('yellow', dimmed), [dimmed]);
  const blueMat = useMemo(() => getAbsMaterial('blue', dimmed), [dimmed]);
  const whiteMat = useMemo(() => getAbsMaterial('white', dimmed), [dimmed]);
  const cardTex = useMemo(() => getGameCardTexture('yellow'), []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      easing.damp(
        groupRef.current.position,
        'y',
        position[1] + (elevated ? 0.16 : 0),
        0.18,
        delta,
      );
    }
    if (diceGroupRef.current && hovered) {
      diceGroupRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 2.2) * 0.12;
    } else if (diceGroupRef.current) {
      easing.damp(diceGroupRef.current.rotation, 'y', 0, 0.2, delta);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel('Poly-Grid & Wayfinding Set — Puzzles & Spatial');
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
        absAudio.playClick(1.1);
        openModal('card-preview', 'card-wayfinding');
      }}
    >
      <NicheFrame color="yellow" splitRightColor="green" dimmed={dimmed} />

      {/* Polyhedral Dice Cluster & Mini Puzzle Cards on Shelf */}
      <group position={[0, 0.56, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <group ref={diceGroupRef} position={[-0.1, 0.28, -0.25]}>
          {/* Red D20 */}
          <mesh position={[-0.78, 0.05, 0.08]} rotation={[0.4, 0.6, 0.2]} material={redMat} castShadow>
            <icosahedronGeometry args={[0.28, 0]} />
          </mesh>
          {/* Green D12 */}
          <mesh position={[-0.3, 0.14, -0.2]} rotation={[0.2, 0.9, 0.4]} material={greenMat} castShadow>
            <dodecahedronGeometry args={[0.27, 0]} />
          </mesh>
          {/* Orange D8 */}
          <mesh position={[0.18, 0.18, -0.15]} rotation={[0.6, 0.2, 0.5]} material={orangeMat} castShadow>
            <octahedronGeometry args={[0.28, 0]} />
          </mesh>
          {/* Yellow D6 */}
          <mesh
            geometry={getBeveledBox(0.36, 0.36, 0.36, 0.05, 2)}
            material={yellowMat}
            position={[0.02, -0.02, 0.3]}
            rotation={[0.2, 0.5, 0.1]}
            castShadow
          />
          {/* Blue D20 */}
          <mesh position={[0.66, 0.06, 0.12]} rotation={[0.5, 0.3, 0.6]} material={blueMat} castShadow>
            <icosahedronGeometry args={[0.26, 0]} />
          </mesh>
        </group>

        {/* Fanned Mini Puzzle / Wayfinding Cards */}
        {[-0.85, -0.35, 0.35, 0.88].map((cx, i) => (
          <mesh
            key={i}
            position={[cx, 0.08, 0.34]}
            rotation={[-Math.PI / 2 + 0.12, 0, (i - 1.5) * 0.18]}
            castShadow
          >
            <boxGeometry args={[0.42, 0.56, 0.04]} />
            <meshPhysicalMaterial
              map={cardTex}
              roughness={0.22}
              clearcoat={0.75}
            />
          </mesh>
        ))}
        {/* Tiny white divider accent */}
        <mesh
          geometry={getBeveledBox(0.18, 0.08, 0.18, 0.02, 2)}
          material={whiteMat}
          position={[0.92, 0.12, 0.16]}
          castShadow
        />
      </group>
    </group>
  );
}

export function ProjectShelfScreen() {
  const activeFilter = useSceneStore((s) => s.activeFilter);
  const centerX = SCREEN_CENTERS.shelf;
  const tilt = 0.24;
  // Rest bottom edge cleanly on reflective floor y = 0
  const boardHalfH = (17 * 0.5) / 2;
  const boardCenterY = boardHalfH * Math.cos(tilt) + 0.12;

  const isBoardDimmed = activeFilter !== 'all' && activeFilter !== 'board-games';
  const isToyDimmed = activeFilter !== 'all' && activeFilter !== 'toys';
  const isPuzzleDimmed = activeFilter !== 'all' && activeFilter !== 'puzzles';

  return (
    <group
      position={[centerX, boardCenterY, -4.0]}
      rotation={[Math.PI / 2 - tilt, 0.07, 0]}
    >
      {/* Charcoal Studded Display Board (28 x 17 studs = 14 x 8.5 units) */}
      <Baseplate
        cols={28}
        rows={17}
        thickness={0.26}
        skipStud={(c, r) => r >= 5 && r <= 15 && c >= 1 && c <= 26}
      />

      {/* Raised Glossy White Brick Lettering: "SELECTED WORKS" */}
      <BrickTextLine
        text="SELECTED WORKS"
        colors={['white']}
        position={[0, 0.26, -3.68]}
        cellSize={0.202}
        height={0.3}
        layers={2}
        letterGap={0.58}
        align="center"
      />

      {/* 4 Interactive Primary Filter Tabs */}
      <FilterTabBrick
        position={[-4.55, 0.36, -2.18]}
        width={2.8}
        color="red"
        filterKey="board-games"
        label="BOARD GAMES"
      />
      <FilterTabBrick
        position={[-1.5, 0.36, -2.18]}
        width={2.8}
        color="blue"
        filterKey="toys"
        label="TOYS"
      />
      <FilterTabBrick
        position={[1.55, 0.36, -2.18]}
        width={2.8}
        color="yellow"
        filterKey="puzzles"
        label="PUZZLES"
      />
      <FilterTabBrick
        position={[4.6, 0.36, -2.18]}
        width={2.8}
        color="green"
        filterKey="all"
        label="ALL WORKS"
      />

      {/* 3-Column Modular Display Niches */}
      <RedBoardGameNiche
        position={[-4.32, 0.26, 1.15]}
        dimmed={isBoardDimmed}
        elevated={activeFilter === 'board-games'}
      />
      <BlueKineticToyNiche
        position={[0.0, 0.26, 1.15]}
        dimmed={isToyDimmed}
        elevated={activeFilter === 'toys'}
      />
      <SplitPuzzleNiche
        position={[4.32, 0.26, 1.15]}
        dimmed={isPuzzleDimmed}
        elevated={activeFilter === 'puzzles'}
      />
    </group>
  );
}
