import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import {
  BRICK_GAP,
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

/**
 * Clean 4x5 (3x5 for I/T/Y, 5x5 for W/M) block voxel font tuned for crisp
 * LEGO-manual legibility on bright baseplates.
 */
const GLYPHS: Record<string, string[]> = {
  A: ['.XX.', 'X..X', 'XXXX', 'X..X', 'X..X'],
  C: ['.XXX', 'X...', 'X...', 'X...', '.XXX'],
  D: ['XXX.', 'X..X', 'X..X', 'X..X', 'XXX.'],
  E: ['XXXX', 'X...', 'XXX.', 'X...', 'XXXX'],
  F: ['XXXX', 'X...', 'XXX.', 'X...', 'X...'],
  G: ['.XXX', 'X...', 'X.XX', 'X..X', '.XXX'],
  H: ['X..X', 'X..X', 'XXXX', 'X..X', 'X..X'],
  I: ['XXX', '.X.', '.X.', '.X.', 'XXX'],
  K: ['X..X', 'X.X.', 'XX..', 'X.X.', 'X..X'],
  L: ['X...', 'X...', 'X...', 'X...', 'XXXX'],
  N: ['X..X', 'XX.X', 'X.XX', 'X..X', 'X..X'],
  O: ['.XX.', 'X..X', 'X..X', 'X..X', '.XX.'],
  P: ['XXX.', 'X..X', 'XXX.', 'X...', 'X...'],
  R: ['XXX.', 'X..X', 'XXX.', 'X.X.', 'X..X'],
  S: ['.XXX', 'X...', '.XX.', '...X', 'XXX.'],
  T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
  U: ['X..X', 'X..X', 'X..X', 'X..X', '.XX.'],
  W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'],
  X: ['X..X', 'X..X', '.XX.', 'X..X', 'X..X'],
  Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'],
  '-': ['...', '...', 'XXX', '...', '...'],
  ' ': ['..', '..', '..', '..', '..'],
};

interface BrickSegment {
  x: number;
  z: number;
  wUnits: number;
  dUnits: number;
  cellIndices: number[];
}

function buildSegmentsForGlyph(char: string): {
  segments: BrickSegment[];
  widthCols: number;
} {
  const rows = GLYPHS[char.toUpperCase()] ?? GLYPHS[' '];
  const widthCols = rows[0].length;
  const segments: BrickSegment[] = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    while (c < row.length) {
      if (row[c] === 'X') {
        let end = c;
        const cellIndices: number[] = [];
        while (end < row.length && row[end] === 'X') {
          cellIndices.push(end);
          end++;
        }
        const len = end - c;
        segments.push({
          x: c + len / 2,
          z: r + 0.5,
          wUnits: len,
          dUnits: 1,
          cellIndices,
        });
        c = end;
      } else {
        c++;
      }
    }
  }
  return { segments, widthCols };
}

interface BrickLetterProps {
  char: string;
  color: AbsColorKey;
  position: [number, number, number];
  cellSize: number;
  height: number;
  layers?: number;
  studded?: boolean;
  interactive?: boolean;
}

function BrickLetter({
  char,
  color,
  position,
  cellSize,
  height,
  layers = 2,
  studded = false,
  interactive = true,
}: BrickLetterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const { segments } = useMemo(() => buildSegmentsForGlyph(char), [char]);
  const material = useMemo(() => getAbsMaterial(color), [color]);
  const studMat = useMemo(() => getStudOutlineMaterial(color), [color]);
  const studGeo = useMemo(() => getSmoothStudGeometry(), []);
  const darkEdges = color === 'charcoal' || color === 'black';
  const lineMat = useMemo(() => getInkLineMaterial(false, darkEdges), [darkEdges]);

  const layerH = height / layers;
  const studScale = Math.min(1, (cellSize * 0.92) / STUD_PITCH);

  useFrame((_, delta) => {
    if (!groupRef.current || !interactive) return;
    const targetY = position[1] + (hovered ? 0.08 : 0);
    const targetRotX = hovered ? -0.04 : 0;
    const targetRotZ = hovered ? 0.03 : 0;
    easing.damp(groupRef.current.position, 'y', targetY, 0.14, delta);
    easing.damp(groupRef.current.rotation, 'x', targetRotX, 0.14, delta);
    easing.damp(groupRef.current.rotation, 'z', targetRotZ, 0.14, delta);
  });

  if (segments.length === 0) return null;

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={
        interactive
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              absAudio.playHoverTick();
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? (e) => {
              e.stopPropagation();
              setHovered(false);
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
    >
      {Array.from({ length: layers }).map((_, layerIdx) =>
        segments.map((seg, segIdx) => {
          const w = seg.wUnits * cellSize - BRICK_GAP;
          const d = seg.dUnits * cellSize - BRICK_GAP;
          const h = layerH - 0.008;
          const geo = getBeveledBox(w, h, d, Math.min(0.014, cellSize * 0.06), 1);
          const edgesGeo = getBoxEdgesGeometry(w, h, d);
          return (
            <mesh
              key={`${layerIdx}-${segIdx}`}
              geometry={geo}
              material={material}
              position={[
                seg.x * cellSize,
                layerIdx * layerH + layerH / 2,
                seg.z * cellSize,
              ]}
              castShadow
              receiveShadow
            >
              <lineSegments
                geometry={edgesGeo}
                material={lineMat}
                scale={[1.004, 1.004, 1.004]}
                raycast={NOOP_RAYCAST}
              />
            </mesh>
          );
        }),
      )}

      {studded &&
        segments.map((seg, segIdx) =>
          seg.cellIndices.map((colIdx) => (
            <mesh
              key={`stud-${segIdx}-${colIdx}`}
              geometry={studGeo}
              material={studMat}
              position={[(colIdx + 0.5) * cellSize, height, seg.z * cellSize]}
              scale={studScale}
              castShadow
              receiveShadow
              raycast={NOOP_RAYCAST}
            />
          )),
        )}
    </group>
  );
}

interface BrickTextLineProps {
  text: string;
  colors: AbsColorKey[];
  position?: [number, number, number];
  cellSize?: number;
  height?: number;
  layers?: number;
  letterGap?: number;
  studded?: boolean;
  interactive?: boolean;
  align?: 'left' | 'center';
}

export function BrickTextLine({
  text,
  colors,
  position = [0, 0, 0],
  cellSize = STUD_PITCH * 0.52,
  height = 0.24,
  layers = 2,
  letterGap = 0.85,
  studded = false,
  interactive = true,
  align = 'left',
}: BrickTextLineProps) {
  const layout = useMemo(() => {
    let cursor = 0;
    let colorIdx = 0;
    const items: {
      char: string;
      xOffset: number;
      color: AbsColorKey;
    }[] = [];

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const { widthCols } = buildSegmentsForGlyph(ch);
      if (ch !== ' ') {
        items.push({
          char: ch,
          xOffset: cursor * cellSize,
          color: colors[colorIdx % colors.length],
        });
        colorIdx++;
        cursor += widthCols + letterGap;
      } else {
        cursor += 1.85;
      }
    }
    const totalWidth = Math.max(0, (cursor - letterGap) * cellSize);
    return { items, totalWidth };
  }, [text, colors, cellSize, letterGap]);

  const alignOffsetX = align === 'center' ? -layout.totalWidth / 2 : 0;

  return (
    <group position={position}>
      {layout.items.map((item, idx) => (
        <BrickLetter
          key={`${item.char}-${idx}`}
          char={item.char}
          color={item.color}
          position={[alignOffsetX + item.xOffset, 0, 0]}
          cellSize={cellSize}
          height={height}
          layers={layers}
          studded={studded}
          interactive={interactive}
        />
      ))}
    </group>
  );
}
