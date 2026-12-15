import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { absAudio } from '../audio/absAudio';
import {
  PROJECTS,
  type ProjectFilter,
  type ProjectItem,
} from '../data/portfolioData';
import { useSceneStore } from '../store/useSceneStore';
import { Baseplate } from '../engine/Baseplate';
import { InkBrick } from '../engine/InkBrick';
import { getBeveledBox, getBoxEdgesGeometry } from '../engine/brickGeometries';
import {
  type AbsColorKey,
  getAbsMaterial,
  getInkLineMaterial,
} from '../engine/materials';
import {
  getLetterTileTexture,
  getPrintedTileTexture,
  getProjectPlaqueTexture,
  getProjectThumbnailTexture,
} from '../engine/proceduralTextures';
import { SCREEN_CENTERS } from '../engine/screenCenters';

const NOOP_RAYCAST = () => {};

function MosaicHeader({
  text,
  position,
}: {
  text: string;
  position: [number, number, number];
}) {
  const tileSize = 0.76;
  const gap = 0.08;
  const spaceW = 0.56;

  const items = useMemo(() => {
    let cursor = 0;
    const list: { char: string; x: number }[] = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === ' ') {
        cursor += spaceW;
      } else {
        list.push({ char: ch, x: cursor + tileSize / 2 });
        cursor += tileSize + gap;
      }
    }
    const total = Math.max(0, cursor - gap);
    return list.map((it) => ({ ...it, x: it.x - total / 2 }));
  }, [text]);

  const tileGeo = useMemo(
    () => getBeveledBox(tileSize, 0.14, tileSize, 0.012, 1),
    [tileSize],
  );
  const tileEdges = useMemo(
    () => getBoxEdgesGeometry(tileSize, 0.14, tileSize),
    [tileSize],
  );
  const lineMat = useMemo(() => getInkLineMaterial(false, false), []);

  const whiteSideMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#F7F8FA',
        roughness: 0.24,
        clearcoat: 0.6,
      }),
    [],
  );

  return (
    <group position={position}>
      {items.map((item, idx) => {
        const tex = getLetterTileTexture(item.char);
        const topMat = new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.24,
          clearcoat: 0.6,
        });
        const mats = [
          whiteSideMat,
          whiteSideMat,
          topMat,
          whiteSideMat,
          whiteSideMat,
          whiteSideMat,
        ];
        return (
          <mesh
            key={`${item.char}-${idx}`}
            geometry={tileGeo}
            material={mats}
            position={[item.x, 0.07, 0]}
            castShadow
            receiveShadow
          >
            <lineSegments
              geometry={tileEdges}
              material={lineMat}
              scale={[1.003, 1.005, 1.003]}
              raycast={NOOP_RAYCAST}
            />
          </mesh>
        );
      })}
    </group>
  );
}

interface FilterTileBrickProps {
  position: [number, number, number];
  width: number;
  filterKey: ProjectFilter;
  label: string;
  bgHex: string;
  textHex: string;
}

function FilterTileBrick({
  position,
  width,
  filterKey,
  label,
  bgHex,
  textHex,
}: FilterTileBrickProps) {
  const ref = useRef<THREE.Mesh>(null);
  const activeFilter = useSceneStore((s) => s.activeFilter);
  const setFilter = useSceneStore((s) => s.setFilter);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);
  const [hovered, setHovered] = useState(false);

  const isActive = activeFilter === filterKey;
  const depth = 0.5;
  const height = 0.18;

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
      fontSize: label.length <= 4 ? 96 : label.length > 8 ? 50 : 68,
      borderHex: isActive ? 'rgba(20, 25, 31, 0.72)' : 'rgba(20, 25, 31, 0.2)',
    });
    const sideMat = new THREE.MeshPhysicalMaterial({
      color: bgHex,
      roughness: 0.24,
      clearcoat: 0.65,
    });
    const topMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.36,
      clearcoat: 0.18,
    });
    return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
  }, [label, bgHex, textHex, width, depth, isActive]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const targetY = position[1] + (isActive ? -0.055 : hovered ? 0.04 : 0);
    easing.damp(ref.current.position, 'y', targetY, 0.14, delta);
  });

  return (
    <mesh
      ref={ref}
      geometry={geo}
      material={materials}
      position={position}
      castShadow
      receiveShadow
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel(`Filter Category: ${label}`);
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
    >
      <lineSegments
        geometry={edgesGeo}
        material={lineMat}
        scale={[1.003, 1.005, 1.003]}
        raycast={NOOP_RAYCAST}
      />
    </mesh>
  );
}

interface CollectorNicheProps {
  project: ProjectItem;
  position: [number, number, number];
  dimmed: boolean;
  elevated: boolean;
}

function CollectorNiche({
  project,
  position,
  dimmed,
  elevated,
}: CollectorNicheProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const openProject = useSceneStore((s) => s.openProject);
  const setHoveredLabel = useSceneStore((s) => s.setHoveredLabel);

  const w = 3.34;
  const h = 2.86;
  const wallT = 0.16;
  const frameDepth = 0.5;
  const innerW = w - wallT * 2;
  const bayH = 1.84;
  const plaqueH = h - bayH - wallT * 2;

  const frameColor: AbsColorKey = project.frameColor;
  const frameMat = useMemo(
    () => getAbsMaterial(frameColor, dimmed),
    [frameColor, dimmed],
  );
  const backingMat = useMemo(
    () => getAbsMaterial('white', dimmed),
    [dimmed],
  );

  const thumbMat = useMemo(() => {
    const tex = getProjectThumbnailTexture(project.id);
    return new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: dimmed ? 0.55 : 0.28,
      clearcoat: dimmed ? 0.1 : 0.45,
      color: dimmed ? '#B7C2CE' : '#FFFFFF',
    });
  }, [project.id, dimmed]);

  const plaqueMat = useMemo(() => {
    const tex = getProjectPlaqueTexture(
      project.setNumber,
      project.shortTitle,
      Boolean(project.interactive3d),
    );
    return new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: dimmed ? 0.55 : 0.25,
      clearcoat: dimmed ? 0.1 : 0.5,
      color: dimmed ? '#C4CFD9' : '#FFFFFF',
    });
  }, [project.setNumber, project.shortTitle, project.interactive3d, dimmed]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const lift = hovered ? 0.12 : elevated ? 0.08 : dimmed ? -0.05 : 0;
    easing.damp(groupRef.current.position, 'y', position[1] + lift, 0.16, delta);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredLabel(`${project.setNumber} · ${project.title} — Open Manual`);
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
        openProject(project.id);
      }}
    >
      {/* Frame Border Beams (Top, Bottom, Left, Right) */}
      <InkBrick
        size={[w, frameDepth, wallT]}
        position={[0, frameDepth / 2, -h / 2 + wallT / 2]}
        material={frameMat}
        dimmed={dimmed}
      />
      <InkBrick
        size={[w, frameDepth, wallT]}
        position={[0, frameDepth / 2, h / 2 - wallT / 2]}
        material={frameMat}
        dimmed={dimmed}
      />
      <InkBrick
        size={[wallT, frameDepth, h - wallT * 2]}
        position={[-w / 2 + wallT / 2, frameDepth / 2, 0]}
        material={frameMat}
        dimmed={dimmed}
      />
      <InkBrick
        size={[wallT, frameDepth, h - wallT * 2]}
        position={[w / 2 - wallT / 2, frameDepth / 2, 0]}
        material={frameMat}
        dimmed={dimmed}
      />

      {/* Recessed Showcase Artwork Tile */}
      <InkBrick
        size={[innerW, 0.12, bayH]}
        position={[0, 0.06, -h / 2 + wallT + bayH / 2]}
        material={[
          backingMat,
          backingMat,
          thumbMat,
          backingMat,
          backingMat,
          backingMat,
        ]}
        dimmed={dimmed}
      />

      {/* Printed White Lower Title Plaque (replaces old skeleton bars) */}
      <InkBrick
        size={[innerW, 0.24, plaqueH]}
        position={[0, 0.12, h / 2 - wallT - plaqueH / 2]}
        material={[
          backingMat,
          backingMat,
          plaqueMat,
          backingMat,
          backingMat,
          backingMat,
        ]}
        dimmed={dimmed}
      />
    </group>
  );
}

const SHELF_POSITIONS: [number, number][] = [
  [-5.55, -0.52],
  [-1.85, -0.52],
  [1.85, -0.52],
  [5.55, -0.52],
  [-3.75, 2.66],
  [0.0, 2.66],
  [3.75, 2.66],
];

export function ProjectShelfScreen() {
  const activeFilter = useSceneStore((s) => s.activeFilter);
  const centerX = SCREEN_CENTERS.shelf;
  const tilt = 0.14;
  const boardHalfH = (19 * 0.5) / 2;
  const boardCenterY = boardHalfH * Math.cos(tilt) + 0.18;

  return (
    <group
      position={[centerX, boardCenterY, -3.6]}
      rotation={[Math.PI / 2 - tilt, 0, 0]}
    >
      {/* Light Bluish Gray Studded Display Board (32 x 19 studs = 16 x 9.5 units) */}
      <Baseplate
        cols={32}
        rows={19}
        thickness={0.26}
        color="lightGray"
        skipStud={(c, r) => r >= 5 && r <= 17 && c >= 2 && c <= 29}
      />

      {/* White Square Mosaic Tile Header: "SELECTED WORKS" */}
      <MosaicHeader text="SELECTED WORKS" position={[0, 0.26, -3.82]} />

      {/* 4 Pad-Printed Clickable 3D Category Filter Tiles */}
      <FilterTileBrick
        position={[-4.25, 0.35, -2.72]}
        width={1.55}
        filterKey="all"
        label="ALL"
        bgHex="#1B8A48"
        textHex="#FFFFFF"
      />
      <FilterTileBrick
        position={[-1.75, 0.35, -2.72]}
        width={2.95}
        filterKey="toys-games"
        label="TOYS & GAMES"
        bgHex="#D01012"
        textHex="#F7F8FA"
      />
      <FilterTileBrick
        position={[1.55, 0.35, -2.72]}
        width={3.1}
        filterKey="brand-space"
        label="BRAND & SPACE"
        bgHex="#0055BF"
        textHex="#F7F8FA"
      />
      <FilterTileBrick
        position={[4.4, 0.35, -2.72]}
        width={2.1}
        filterKey="digital"
        label="DIGITAL"
        bgHex="#F5CD2F"
        textHex="#14191F"
      />

      {/* 7 Collector Display Niches */}
      {PROJECTS.map((project, idx) => {
        const [nx, nz] = SHELF_POSITIONS[idx] ?? [0, 0];
        const isDimmed =
          activeFilter !== 'all' && activeFilter !== project.category;
        const isElevated =
          activeFilter !== 'all' && activeFilter === project.category;
        return (
          <CollectorNiche
            key={project.id}
            project={project}
            position={[nx, 0.26, nz]}
            dimmed={isDimmed}
            elevated={isElevated}
          />
        );
      })}
    </group>
  );
}
