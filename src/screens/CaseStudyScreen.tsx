import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import {
  CASE_STUDY_METRICS,
  CASE_STUDY_TIMELINE,
  type TimelineStage,
} from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { BrickTextLine } from '../engine/BrickText';
import {
  getAbstractPawnGeometry,
  getBeveledBox,
  getBeveledHexGeometry,
  getSmoothStudGeometry,
} from '../engine/brickGeometries';
import {
  type AbsColorKey,
  getAbsMaterial,
  getAcrylicMaterial,
} from '../engine/materials';
import { getDiceMaterials } from '../engine/proceduralTextures';
import { SCREEN_CENTERS } from '../engine/StudioRig';

interface HexPieceConfig {
  id: string;
  x: number;
  z: number;
  color: AbsColorKey;
  baseLift: number;
  explodeLift: number;
  label: string;
}

const HEX_PIECES: HexPieceConfig[] = [
  { id: 'h-center', x: 0.0, z: 0.0, color: 'yellow', baseLift: 0.28, explodeLift: 1.05, label: 'Solar Core Hex — Central Foundry Tile' },
  { id: 'h-top-left', x: -1.12, z: -0.98, color: 'red', baseLift: 0.44, explodeLift: 1.48, label: 'Forge Hex — Primary Resource Producer' },
  { id: 'h-top', x: 0.0, z: -0.98, color: 'blue', baseLift: 0.34, explodeLift: 1.25, label: 'Coolant Hex — Flow Conduit Tile' },
  { id: 'h-top-right', x: 1.12, z: -0.98, color: 'charcoal', baseLift: 0.24, explodeLift: 0.88, label: 'Basalt Hex — Foundry Wall Tile' },
  { id: 'h-mid-left', x: -1.68, z: 0.0, color: 'red', baseLift: 0.26, explodeLift: 0.92, label: 'Smelter Hex — Secondary Input' },
  { id: 'h-mid-right', x: 1.68, z: 0.0, color: 'green', baseLift: 0.34, explodeLift: 1.28, label: 'Bio-Alloy Hex — Wildcard Yield' },
  { id: 'h-bot-left', x: -1.12, z: 0.98, color: 'blue', baseLift: 0.3, explodeLift: 1.12, label: 'Harbor Hex — Trade Scoring Tile' },
  { id: 'h-bot', x: 0.0, z: 0.98, color: 'red', baseLift: 0.38, explodeLift: 1.38, label: 'Anvil Hex — Multiplier Tile' },
  { id: 'h-bot-right', x: 1.12, z: 0.98, color: 'yellow', baseLift: 0.28, explodeLift: 0.98, label: 'Vault Hex — Endgame Scoring Tile' },
  { id: 'h-far-bot', x: 0.56, z: 1.78, color: 'green', baseLift: 0.22, explodeLift: 0.78, label: 'Outpost Hex — Starting Border' },
];

function ExplodedHexShowcase() {
  const exploded = useSceneStore((s) => s.exploded);
  const diceSpinTrigger = useSceneStore((s) => s.diceSpinTrigger);
  const triggerDiceSpin = useSceneStore((s) => s.triggerDiceSpin);
  const setComponentCallout = useSceneStore((s) => s.setComponentCallout);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const hexRefs = useRef<(THREE.Group | null)[]>([]);
  const diceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pawnRefs = useRef<(THREE.Mesh | null)[]>([]);
  const spinTargets = useRef<[number, number, number][]>([
    [0.2, 0.4, 0.1],
    [0.1, 0.8, 0.2],
    [0.3, 0.2, 0.1],
  ]);
  const lastSpinTrigger = useRef(diceSpinTrigger);

  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);
  const acrylicMat = useMemo(() => getAcrylicMaterial(), []);
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const darkMat = useMemo(() => getAbsMaterial('charcoal'), []);

  const hexGeo = useMemo(() => getBeveledHexGeometry(0.56, 0.2, 0.03), []);
  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const pawnGeo = useMemo(() => getAbstractPawnGeometry(), []);
  const diceGeo = useMemo(() => new THREE.BoxGeometry(0.62, 0.62, 0.62), []);

  const blackDiceMats = useMemo(() => getDiceMaterials('#1B1E24', '#F2F3F5'), []);
  const whiteDiceMats = useMemo(() => getDiceMaterials('#F2F3F5', '#1B1E24'), []);
  const yellowDiceMats = useMemo(() => getDiceMaterials('#F2C200', '#1B1E24'), []);

  useFrame((_, delta) => {
    if (lastSpinTrigger.current !== diceSpinTrigger) {
      lastSpinTrigger.current = diceSpinTrigger;
      spinTargets.current = spinTargets.current.map(([rx, ry, rz], idx) => [
        rx + Math.PI * (1 + (idx % 2)),
        ry + Math.PI * 1.5,
        rz + Math.PI * 0.5,
      ]);
    }

    HEX_PIECES.forEach((h, idx) => {
      const grp = hexRefs.current[idx];
      if (!grp) return;
      const targetY = exploded ? h.explodeLift : h.baseLift;
      easing.damp(grp.position, 'y', targetY, 0.24, delta);
    });

    const diceBaseY = [0.95, 0.85, 0.48];
    const diceExplodeY = [2.15, 1.95, 1.35];
    diceRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const targetY = exploded ? diceExplodeY[idx] : diceBaseY[idx];
      easing.damp(mesh.position, 'y', targetY, 0.26, delta);
      easing.damp(mesh.rotation, 'x', spinTargets.current[idx][0], 0.3, delta);
      easing.damp(mesh.rotation, 'y', spinTargets.current[idx][1], 0.3, delta);
      easing.damp(mesh.rotation, 'z', spinTargets.current[idx][2], 0.3, delta);
    });

    const pawnBaseY = [0.5, 0.58, 0.48, 0.14];
    const pawnExplodeY = [1.85, 1.92, 1.75, 0.95];
    pawnRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const targetY = exploded ? pawnExplodeY[idx] : pawnBaseY[idx];
      easing.damp(mesh.position, 'y', targetY, 0.24, delta);
    });
  });

  const frameW = 7.45;
  const frameD = 5.65;
  const borderT = 0.34;
  const wallH = 0.42;

  return (
    <group position={[-3.05, 0.26, 0.98]}>
      {/* Recessed Light-Gray Tiled Bay Floor */}
      <mesh
        geometry={getBeveledBox(frameW - borderT, 0.14, frameD - borderT, 0.02, 2)}
        material={lightGrayMat}
        position={[0, 0.07, 0]}
        receiveShadow
      />

      {/* Crisp White ABS Raised Frame */}
      <mesh
        geometry={getBeveledBox(frameW, wallH, borderT, 0.03, 2)}
        material={whiteMat}
        position={[0, wallH / 2, -frameD / 2 + borderT / 2]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={getBeveledBox(frameW, wallH, borderT, 0.03, 2)}
        material={whiteMat}
        position={[0, wallH / 2, frameD / 2 - borderT / 2]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={getBeveledBox(borderT, wallH, frameD, 0.03, 2)}
        material={whiteMat}
        position={[-frameW / 2 + borderT / 2, wallH / 2, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={getBeveledBox(borderT, wallH, frameD, 0.03, 2)}
        material={whiteMat}
        position={[frameW / 2 - borderT / 2, wallH / 2, 0]}
        castShadow
        receiveShadow
      />

      {/* Hex Tiles + Clear Acrylic Risers */}
      <group position={[0.1, 0.14, -0.1]}>
        {HEX_PIECES.map((h, idx) => (
          <group key={h.id}>
            {/* Clear Acrylic Riser Column */}
            <mesh
              position={[h.x, h.baseLift / 2, h.z]}
              material={acrylicMat}
              castShadow
            >
              <cylinderGeometry args={[0.24, 0.24, Math.max(0.18, h.baseLift), 18]} />
            </mesh>

            {/* Glossy ABS Hex Tile with Smooth Center Stud */}
            <group
              ref={(el) => {
                hexRefs.current[idx] = el;
              }}
              position={[h.x, h.baseLift, h.z]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLabel(h.label);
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
                setComponentCallout(h.label);
              }}
            >
              <mesh
                geometry={hexGeo}
                material={getAbsMaterial(h.color)}
                castShadow
                receiveShadow
              />
              <mesh
                geometry={studGeo}
                material={getAbsMaterial(h.color)}
                position={[0, 0.2, 0]}
                castShadow
              />
            </group>
          </group>
        ))}

        {/* 3 Custom 6-Sided Dice (click to roll & inspect) */}
        {[
          { pos: [0.05, 0.95, -0.92] as [number, number, number], mats: blackDiceMats, label: 'Weighted Obsidian Die — 16 mm Action Roll' },
          { pos: [-0.82, 0.85, 0.12] as [number, number, number], mats: whiteDiceMats, label: 'Ivory Yield Die — Resource Multiplier' },
          { pos: [1.02, 0.9, -0.58] as [number, number, number], mats: yellowDiceMats, label: 'Solar Modifier Die — Bonus Forge Roll' },
        ].map((die, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              diceRefs.current[idx] = el;
            }}
            geometry={diceGeo}
            material={die.mats}
            position={die.pos}
            castShadow
            receiveShadow
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredLabel(`Click to Roll: ${die.label}`);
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
              triggerDiceSpin();
              setComponentCallout(die.label);
            }}
          />
        ))}

        {/* Extra resting black die in foreground-left */}
        <mesh
          geometry={diceGeo}
          material={blackDiceMats}
          position={[-1.78, 0.31, 1.92]}
          rotation={[0, 0.45, 0]}
          castShadow
        />

        {/* Abstract Turned Geometric Pawns */}
        <mesh
          ref={(el) => {
            pawnRefs.current[0] = el;
          }}
          geometry={pawnGeo}
          material={blueMat}
          position={[-1.12, 0.5, 0.98]}
          scale={1.35}
          castShadow
        />
        <mesh
          ref={(el) => {
            pawnRefs.current[1] = el;
          }}
          geometry={pawnGeo}
          material={greenMat}
          position={[0.0, 0.58, 0.1]}
          scale={1.35}
          castShadow
        />
        <mesh
          ref={(el) => {
            pawnRefs.current[2] = el;
          }}
          geometry={pawnGeo}
          material={yellowMat}
          position={[1.38, 0.48, -0.78]}
          scale={1.2}
          castShadow
        />
        <mesh
          ref={(el) => {
            pawnRefs.current[3] = el;
          }}
          geometry={pawnGeo}
          material={redMat}
          position={[-2.48, 0.14, 1.25]}
          scale={1.35}
          castShadow
        />

        {/* Accent pyramid & stepped brick markers */}
        <mesh position={[-2.58, 0.16, -1.25]} material={darkMat} castShadow>
          <coneGeometry args={[0.24, 0.32, 4]} />
        </mesh>
        <mesh
          geometry={getBeveledBox(0.38, 0.52, 0.46, 0.025, 2)}
          material={greenMat}
          position={[2.38, 0.26, 0.85]}
          castShadow
        />
      </group>
    </group>
  );
}

/** Right Column: Metric Bars, Process Timeline, Keypad & Orange CTA */
function CaseStudyRightColumn() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const activeTimeline = useSceneStore((s) => s.activeTimeline);
  const setActiveTimeline = useSceneStore((s) => s.setActiveTimeline);
  const openModal = useSceneStore((s) => s.openModal);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ctaRef = useRef<THREE.Group>(null);
  const [ctaHover, setCtaHover] = useState(false);
  const [ctaPressed, setCtaPressed] = useState(false);

  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);
  const orangeMat = useMemo(() => getAbsMaterial('orange'), []);
  const blueMat = useMemo(() => getAbsMaterial('blue'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);

  // Animate vertical metric bars upward smoothly when Case Study screen becomes active
  useFrame((_, delta) => {
    const isVisible = activeScreen === 'case-study';
    CASE_STUDY_METRICS.forEach((metric, idx) => {
      const mesh = barRefs.current[idx];
      if (!mesh) return;
      const targetScaleZ = isVisible ? metric.value / 100 : 0.08;
      easing.damp(mesh.scale, 'z', targetScaleZ, 0.35 + idx * 0.06, delta);
    });
    if (ctaRef.current) {
      const targetY = 0.26 + (ctaPressed ? -0.05 : ctaHover ? 0.045 : 0);
      easing.damp(ctaRef.current.position, 'y', targetY, 0.12, delta);
    }
  });

  return (
    <group position={[3.95, 0.26, 0.98]}>
      {/* TOP-LEFT CARD: Horizontal Spec Bars */}
      <group position={[-1.42, 0, -1.82]}>
        <mesh
          geometry={getBeveledBox(2.55, 0.18, 2.02, 0.03, 2)}
          material={whiteMat}
          position={[0, 0.09, 0]}
          castShadow
          receiveShadow
        />
        {/* Header dark bar */}
        <mesh
          geometry={getBeveledBox(1.15, 0.1, 0.18, 0.02, 2)}
          material={charcoalMat}
          position={[-0.48, 0.22, -0.68]}
          castShadow
        />
        {/* 4 horizontal progress tracks */}
        {[
          { z: -0.25, w: 0.95, color: redMat },
          { z: 0.12, w: 1.55, color: blueMat },
          { z: 0.49, w: 1.32, color: redMat },
          { z: 0.84, w: 1.68, color: greenMat },
        ].map((row, i) => (
          <group key={i} position={[0, 0.21, row.z]}>
            <mesh
              geometry={getBeveledBox(2.05, 0.06, 0.18, 0.015, 2)}
              material={lightGrayMat}
              position={[0, 0, 0]}
            />
            <mesh
              geometry={getBeveledBox(row.w, 0.11, 0.18, 0.02, 2)}
              material={row.color}
              position={[-1.02 + row.w / 2, 0.03, 0]}
              castShadow
            />
          </group>
        ))}
      </group>

      {/* TOP-RIGHT CARD: Vertical 4-Color Stacked-Brick Metric Bars */}
      <group position={[1.42, 0, -1.82]}>
        <mesh
          geometry={getBeveledBox(2.55, 0.18, 2.02, 0.03, 2)}
          material={whiteMat}
          position={[0, 0.09, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={getBeveledBox(1.15, 0.1, 0.18, 0.02, 2)}
          material={charcoalMat}
          position={[-0.48, 0.22, -0.68]}
          castShadow
        />
        {CASE_STUDY_METRICS.map((metric, idx) => {
          const x = -0.82 + idx * 0.54;
          const maxLen = 1.32;
          return (
            <group key={metric.id} position={[x, 0.26, 0.78]}>
              <mesh
                ref={(el) => {
                  barRefs.current[idx] = el;
                }}
                geometry={getBeveledBox(0.36, 0.24, maxLen, 0.025, 2)}
                material={getAbsMaterial(metric.colorKey)}
                position={[0, 0, -maxLen / 2]}
                castShadow
                receiveShadow
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredLabel(`${metric.label}: ${metric.displayValue}`);
                  absAudio.playHoverTick();
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredLabel(null);
                }}
              />
            </group>
          );
        })}
      </group>

      {/* MIDDLE CARD: 3-Node Interactive Process Timeline (SKETCH -> MOLD -> PLAYTEST) */}
      <group position={[0, 0, 0.24]}>
        <mesh
          geometry={getBeveledBox(5.38, 0.18, 1.56, 0.03, 2)}
          material={whiteMat}
          position={[0, 0.09, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={getBeveledBox(1.35, 0.1, 0.18, 0.02, 2)}
          material={charcoalMat}
          position={[-1.78, 0.22, -0.45]}
          castShadow
        />
        {/* Connecting colored brick track segments */}
        <mesh
          geometry={getBeveledBox(1.55, 0.12, 0.24, 0.02, 2)}
          material={blueMat}
          position={[-0.95, 0.23, 0.15]}
          castShadow
        />
        <mesh
          geometry={getBeveledBox(1.55, 0.12, 0.24, 0.02, 2)}
          material={yellowMat}
          position={[0.95, 0.23, 0.15]}
          castShadow
        />

        {/* 3 Clickable Process Timeline Stud Nodes */}
        {CASE_STUDY_TIMELINE.map((node, idx) => {
          const xPos = idx === 0 ? -1.95 : idx === 1 ? 0.0 : 1.95;
          const colorKey: AbsColorKey =
            idx === 0 ? 'red' : idx === 1 ? 'yellow' : 'green';
          const isSelected = activeTimeline === node.id;
          return (
            <group
              key={node.id}
              position={[xPos, isSelected ? 0.34 : 0.26, 0.15]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLabel(`Timeline: ${node.label} — ${node.title}`);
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
                setActiveTimeline(node.id as TimelineStage);
              }}
            >
              <mesh material={getAbsMaterial(colorKey)} castShadow receiveShadow>
                <cylinderGeometry args={[0.24, 0.26, 0.22, 24]} />
              </mesh>
              {/* Subtle white indicator plate underneath */}
              <mesh
                geometry={getBeveledBox(0.95, 0.06, 0.14, 0.015, 2)}
                material={isSelected ? charcoalMat : lightGrayMat}
                position={[0, -0.06, 0.42]}
              />
            </group>
          );
        })}
      </group>

      {/* BOTTOM CARD: Spec Keypad Grid + Glossy Orange CTA Brick ("PLAYTEST NOTES ->") */}
      <group position={[0, 0, 2.02]}>
        <mesh
          geometry={getBeveledBox(5.38, 0.18, 1.56, 0.03, 2)}
          material={whiteMat}
          position={[0, 0.09, 0]}
          castShadow
          receiveShadow
        />
        {/* Left header & tactile keypad tile grid */}
        <mesh
          geometry={getBeveledBox(1.25, 0.1, 0.18, 0.02, 2)}
          material={charcoalMat}
          position={[-1.82, 0.22, -0.46]}
          castShadow
        />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <mesh
              key={`${row}-${col}`}
              geometry={getBeveledBox(0.26, 0.08, 0.18, 0.015, 2)}
              material={(row + col) % 5 === 0 ? charcoalMat : lightGrayMat}
              position={[-2.28 + col * 0.34, 0.21, -0.08 + row * 0.26]}
              castShadow
            />
          )),
        )}

        {/* Right Glossy Orange CTA Brick with White Chevron ">" */}
        <group
          ref={ctaRef}
          position={[1.25, 0.26, 0.06]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setCtaHover(true);
            setHoveredLabel('PLAYTEST NOTES → Read DTU Session Logs');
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
            openModal('playtest');
          }}
        >
          <mesh
            geometry={getBeveledBox(2.42, 0.22, 1.04, 0.035, 3)}
            material={orangeMat}
            castShadow
            receiveShadow
          />
          {/* Raised White Directional Chevron ">" */}
          <mesh
            geometry={getBeveledBox(0.42, 0.08, 0.14, 0.015, 2)}
            material={whiteMat}
            position={[0.04, 0.13, -0.14]}
            rotation={[0, -Math.PI / 4, 0]}
            castShadow
          />
          <mesh
            geometry={getBeveledBox(0.42, 0.08, 0.14, 0.015, 2)}
            material={whiteMat}
            position={[0.04, 0.13, 0.14]}
            rotation={[0, Math.PI / 4, 0]}
            castShadow
          />
        </group>
      </group>
    </group>
  );
}

export function CaseStudyScreen() {
  const setScreen = useSceneStore((s) => s.setScreen);
  const exploded = useSceneStore((s) => s.exploded);
  const toggleExploded = useSceneStore((s) => s.toggleExploded);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const whiteMat = useMemo(() => getAbsMaterial('white'), []);
  const charcoalMat = useMemo(() => getAbsMaterial('charcoal'), []);
  const redMat = useMemo(() => getAbsMaterial('red'), []);
  const greenMat = useMemo(() => getAbsMaterial('green'), []);
  const yellowMat = useMemo(() => getAbsMaterial('yellow'), []);
  const lightGrayMat = useMemo(() => getAbsMaterial('lightGray'), []);

  const centerX = SCREEN_CENTERS['case-study'];
  const tilt = 0.3;
  const boardHalfH = (18 * 0.5) / 2;
  const boardCenterY = boardHalfH * Math.cos(tilt) + 0.12;

  return (
    <group
      position={[centerX, boardCenterY, -4.0]}
      rotation={[Math.PI / 2 - tilt, 0.06, 0]}
    >
      {/* Main Charcoal Studded Baseplate (30 x 18 studs = 15 x 9 units) */}
      <Baseplate
        cols={30}
        rows={18}
        thickness={0.26}
        skipStud={(c, r) =>
          r <= 1 ||
          (r >= 5 && r <= 16 && c >= 1 && c <= 15) ||
          (r >= 5 && r <= 16 && c >= 17 && c <= 28)
        }
      />

      {/* Top White Brick Breadcrumb Strip ("<- WORK / HEXA-FOUNDRY") */}
      <group position={[0, 0.26, -4.16]}>
        <mesh
          geometry={getBeveledBox(15.0, 0.36, 0.72, 0.03, 2)}
          material={whiteMat}
          position={[0, 0.18, 0]}
          castShadow
          receiveShadow
        />
        {/* Clickable Back-to-Work Breadcrumb Tile */}
        <mesh
          geometry={getBeveledBox(1.25, 0.12, 0.28, 0.02, 2)}
          material={charcoalMat}
          position={[-6.2, 0.4, 0]}
          castShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredLabel('← Back to Selected Works');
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
            absAudio.playSnap();
            setScreen('shelf');
          }}
        />
        <mesh
          geometry={getBeveledBox(1.15, 0.12, 0.28, 0.02, 2)}
          material={charcoalMat}
          position={[-4.55, 0.4, 0]}
          castShadow
        />
        <mesh
          geometry={getBeveledBox(1.15, 0.12, 0.28, 0.02, 2)}
          material={lightGrayMat}
          position={[-2.95, 0.4, 0]}
          castShadow
        />
        {/* Center status bar */}
        <mesh
          geometry={getBeveledBox(4.8, 0.08, 0.22, 0.015, 2)}
          material={charcoalMat}
          position={[0.6, 0.38, 0]}
        />
        {/* Right indicator studs */}
        <mesh position={[5.2, 0.42, 0]} material={lightGrayMat} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 20]} />
        </mesh>
        <mesh position={[5.75, 0.42, 0]} material={redMat} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 20]} />
        </mesh>
        <mesh position={[6.35, 0.42, 0]} material={charcoalMat} castShadow>
          <boxGeometry args={[0.38, 0.14, 0.32]} />
        </mesh>
      </group>

      {/* Bold Raised White Brick Title: "HEXA-FOUNDRY" */}
      <BrickTextLine
        text="HEXA-FOUNDRY"
        colors={['white']}
        position={[-6.78, 0.26, -3.45]}
        cellSize={0.185}
        height={0.26}
        layers={2}
        letterGap={0.55}
      />

      {/* Interactive Explode / Assemble Brick Switches next to title */}
      <group
        position={[2.95, 0.38, -2.92]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredLabel(
            exploded
              ? 'Click to Assemble Prototype'
              : 'Click to Explode Prototype Layers',
          );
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
          absAudio.playSnap();
          toggleExploded();
        }}
      >
        <mesh
          geometry={getBeveledBox(0.74, exploded ? 0.12 : 0.2, 0.34, 0.02, 2)}
          material={redMat}
          position={[-0.45, 0, 0]}
          castShadow
        />
        <mesh
          geometry={getBeveledBox(0.74, exploded ? 0.2 : 0.12, 0.34, 0.02, 2)}
          material={greenMat}
          position={[0.45, 0, 0]}
          castShadow
        />
      </group>

      {/* Decorative top-right pill bricks matching render */}
      <mesh
        geometry={getBeveledBox(1.1, 0.18, 0.4, 0.025, 2)}
        material={whiteMat}
        position={[4.75, 0.36, -2.92]}
        castShadow
      />
      <mesh
        geometry={getBeveledBox(1.1, 0.18, 0.4, 0.025, 2)}
        material={yellowMat}
        position={[6.1, 0.36, -2.92]}
        castShadow
      />

      {/* Left Stage: Exploded Hexa-Foundry Prototype Bay */}
      <ExplodedHexShowcase />

      {/* Right Column: Metric Bars, Process Timeline, Keypad & Orange CTA */}
      <CaseStudyRightColumn />
    </group>
  );
}
