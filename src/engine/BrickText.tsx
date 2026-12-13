import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import {
  BRICK_GAP,
  getBeveledBox,
  STUD_PITCH,
} from './brickGeometries';
import { type AbsColorKey, getAbsMaterial } from './materials';

/**
 * Clean 4x5 (and 5x5 for W/M) block voxel font matching the bold brick typography
 * across Hero ("I DESIGN THINGS YOU PLAY WITH"), Shelf ("SELECTED WORKS"),
 * and Case Study ("HEXA-FOUNDRY").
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
  T: ['XXXX', '.XX.', '.XX.', '.XX.', '.XX.'],
  U: ['X..X', 'X..X', 'X..X', 'X..X', '.XX.'],
  W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'],
  X: ['X..X', 'X..X', '.XX.', 'X..X', 'X..X'],
  Y: ['X..X', 'X..X', '.XX.', '.XX.', '.XX.'],
  '-': ['...', '...', 'XXX', '...', '...'],
  ' ': ['..', '..', '..', '..', '..'],
};

interface BrickSegment {
  x: number;
  z: number;
  wUnits: number;
  dUnits: number;
}

/**
 * Merges horizontal contiguous pixels per row into clean multi-stud ABS tiles
 * so each letter shows authentic physical brick joints rather than uniform cubes.
 */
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
        while (end < row.length && row[end] === 'X') end++;
        const len = end - c;
        segments.push({
          x: c + len / 2,
          z: r + 0.5,
          wUnits: len,
          dUnits: 1,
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
  interactive?: boolean;
}

function BrickLetter({
  char,
  color,
  position,
  cellSize,
  height,
  layers = 2,
  interactive = true,
}: BrickLetterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const { segments } = useMemo(() => buildSegmentsForGlyph(char), [char]);
  const material = useMemo(() => getAbsMaterial(color), [color]);

  const layerH = height / layers;

  useFrame((_, delta) => {
    if (!groupRef.current || !interactive) return;
    const targetY = position[1] + (hovered ? 0.11 : 0);
    const targetRotX = hovered ? -0.06 : 0;
    const targetRotZ = hovered ? 0.04 : 0;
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
          const geo = getBeveledBox(w, h, d, Math.min(0.024, cellSize * 0.11), 2);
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
            />
          );
        }),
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
  interactive?: boolean;
  align?: 'left' | 'center';
}

export function BrickTextLine({
  text,
  colors,
  position = [0, 0, 0],
  cellSize = STUD_PITCH * 0.65,
  height = 0.44,
  layers = 2,
  letterGap = 0.75,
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
        cursor += 2.0;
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
          interactive={interactive}
        />
      ))}
    </group>
  );
}
