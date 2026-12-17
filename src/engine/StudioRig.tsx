import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { type HeroStage, useSceneStore } from '../store/useSceneStore';
import type { ScreenId } from '../data/portfolioData';
import { SCREEN_CENTERS } from './screenCenters';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

const HERO_BG = new THREE.Color('#131720');
const MANUAL_BG = new THREE.Color('#CFE0EE');
const HERO_SHADOW = new THREE.Color('#05070B');
const MANUAL_SHADOW = new THREE.Color('#243B50');
const HERO_GROUND = new THREE.Color('#1F2735');
const MANUAL_GROUND = new THREE.Color('#B5CBE0');

const HERO_STAGE_CAMERAS: Record<HeroStage, CameraPreset> = {
  // Stop 0: Opening 3/4 LEGO Bricks Box view (8-stud yellow lid + Front & Right sleeve)
  0: {
    pos: [0.0, 12.4, 31.4],
    target: [0.0, 3.35, 0.0],
  },
  // Stop 1: Rotated LEGO Bricks Box (Back Builder Profile, Parts Strip & 1:1 Left Sleeve)
  1: {
    pos: [0.0, 12.0, 30.6],
    target: [0.0, 3.35, 0.0],
  },
  // Stop 2: Overhead Top View as the 8-stud yellow LEGO lid lifts off to reveal the baseplate inside
  2: {
    pos: [0.0, 28.6, 2.8],
    target: [0.0, 0.15, 0.0],
  },
  // Stop 3: Zoomed right into the 40x28 Hero Baseplate inside the open LEGO brick tub
  3: {
    pos: [0.75, 19.5, 15.4],
    target: [0.0, 0.1, -0.3],
  },
};

const SCREEN_PRESETS: Record<Exclude<ScreenId, 'hero'>, CameraPreset> = {
  shelf: {
    pos: [28.0, 5.2, 16.4],
    target: [28.0, 4.35, -3.6],
  },
  'case-study': {
    // Desktop shifts look target right (+4.15) so the entire angled baseplate
    // sits cleanly inside the left manual page without touching the center crease.
    pos: [58.3, 10.4, 16.0],
    target: [59.85, 0.45, 0.2],
  },
};

export function StudioRig() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const heroStage = useSceneStore((s) => s.heroStage);
  const { camera, size } = useThree();

  const lookTarget = useRef(new THREE.Vector3(0.0, 3.35, 0.0));
  const desiredPos = useRef(new THREE.Vector3(0.0, 12.4, 31.4));
  const desiredTarget = useRef(new THREE.Vector3(0.0, 3.35, 0.0));

  const bgColorRef = useRef<THREE.Color>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const keyTargetRef = useRef<THREE.Object3D>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const shadowMatRef = useRef<THREE.ShadowMaterial>(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (keyLightRef.current && keyTargetRef.current) {
      keyLightRef.current.target = keyTargetRef.current;
    }
  }, []);

  useFrame((state, delta) => {
    const aspect = size.width / Math.max(1, size.height);
    const isHero = activeScreen === 'hero';
    const isDraggingBox = useSceneStore.getState().isDraggingBox;
    const preset = isHero
      ? HERO_STAGE_CAMERAS[heroStage]
      : SCREEN_PRESETS[activeScreen];

    const parallaxFactor = reducedMotion.current || isDraggingBox ? 0 : 1;
    const px = state.pointer.x * 0.32 * parallaxFactor;
    const py = state.pointer.y * 0.2 * parallaxFactor;

    if (activeScreen === 'case-study' && aspect < 1.05) {
      // On stacked mobile/tablet layout, center horizontally and push model slightly up
      const narrowScale = Math.min(1.5, 1.08 / Math.max(0.55, aspect));
      desiredPos.current.set(
        SCREEN_CENTERS['case-study'] + 0.6 + px * 0.4,
        10.2 * narrowScale + py * 0.3,
        13.2 * narrowScale,
      );
      desiredTarget.current.set(
        SCREEN_CENTERS['case-study'] + px * 0.15,
        -1.6,
        0.5,
      );
    } else {
      const minAspectThreshold = isHero ? 1.55 : 1.25;
      const mobileScale =
        aspect < minAspectThreshold
          ? Math.min(1.75, minAspectThreshold / Math.max(0.55, aspect))
          : 1.0;

      const dx = preset.pos[0] - preset.target[0];
      const dy = preset.pos[1] - preset.target[1];
      const dz = preset.pos[2] - preset.target[2];

      desiredPos.current.set(
        preset.target[0] + dx * mobileScale + px,
        preset.target[1] + dy * mobileScale + py,
        preset.target[2] + dz * mobileScale,
      );
      desiredTarget.current.set(
        preset.target[0] + px * 0.18,
        preset.target[1] + py * 0.12,
        preset.target[2],
      );
    }

    const smoothTime = reducedMotion.current ? 0.08 : 0.4;
    easing.damp3(camera.position, desiredPos.current, smoothTime, delta);
    easing.damp3(lookTarget.current, desiredTarget.current, smoothTime, delta);
    camera.lookAt(lookTarget.current);

    // Smoothly transition studio atmosphere between Dark Collector Hero and Blue-Grey Manual
    const colorSmooth = reducedMotion.current ? 0.08 : 0.32;
    if (bgColorRef.current) {
      easing.dampC(
        bgColorRef.current,
        isHero ? HERO_BG : MANUAL_BG,
        colorSmooth,
        delta,
      );
    }
    if (hemiLightRef.current) {
      easing.dampC(
        hemiLightRef.current.groundColor,
        isHero ? HERO_GROUND : MANUAL_GROUND,
        colorSmooth,
        delta,
      );
      easing.damp(
        hemiLightRef.current,
        'intensity',
        isHero ? 0.72 : 1.0,
        colorSmooth,
        delta,
      );
    }
    if (rimLightRef.current) {
      easing.damp(
        rimLightRef.current,
        'intensity',
        isHero ? 1.18 : 0.55,
        colorSmooth,
        delta,
      );
    }
    if (shadowMatRef.current) {
      easing.dampC(
        shadowMatRef.current.color,
        isHero ? HERO_SHADOW : MANUAL_SHADOW,
        colorSmooth,
        delta,
      );
      easing.damp(
        shadowMatRef.current,
        'opacity',
        isHero ? 0.44 : 0.16,
        colorSmooth,
        delta,
      );
    }

    const centerX = SCREEN_CENTERS[activeScreen];
    if (keyLightRef.current && keyTargetRef.current) {
      easing.damp(keyLightRef.current.position, 'x', centerX - 10, 0.35, delta);
      easing.damp(keyTargetRef.current.position, 'x', centerX, 0.35, delta);
      keyTargetRef.current.updateMatrixWorld();
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={['#131720']} />

      {/* Adaptive Studio Lighting Rig */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#FFFFFF', '#1F2735', 0.72]}
      />
      <ambientLight intensity={0.34} color="#FFFFFF" />

      {/* Crisp Overhead-Left Key Light (widened to ±19 for Collector Box & 40x28 Baseplate) */}
      <object3D ref={keyTargetRef} position={[0, 0.5, -1]} />
      <directionalLight
        ref={keyLightRef}
        position={[-10, 20, 14]}
        intensity={2.1}
        color="#FFFDF8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={2.5}
        shadow-bias={-0.00025}
        shadow-normalBias={0.02}
        shadow-camera-near={2}
        shadow-camera-far={62}
        shadow-camera-left={-19}
        shadow-camera-right={19}
        shadow-camera-top={19}
        shadow-camera-bottom={-19}
      />

      {/* Front-Right Studio Fill so Closed Vertical Box Faces Read Crisply */}
      <directionalLight
        position={[24, 11, 22]}
        intensity={0.95}
        color="#EBF3FB"
      />

      {/* Rim Light for Clean Bevel & Stud Separation on Dark Hero Box & Plate */}
      <directionalLight
        ref={rimLightRef}
        position={[12, 15, -18]}
        intensity={1.18}
        color="#FFFFFF"
      />

      {/* Clean Studio Softboxes */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#FFFFFF"
          position={[0, 15, 3]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[28, 13, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#F8FBFF"
          position={[-16, 7, 8]}
          rotation={[0, Math.PI / 2.3, 0]}
          scale={[14, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#E6F0FA"
          position={[16, 7, 8]}
          rotation={[0, -Math.PI / 2.3, 0]}
          scale={[14, 8, 1]}
        />
      </Environment>

      {/* Transparent Shadow-Only Floor Just Below Collector Tray Bottom (y = -0.255) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[28, -0.255, 0]}
        receiveShadow
      >
        <planeGeometry args={[190, 96]} />
        <shadowMaterial
          ref={shadowMatRef}
          transparent
          opacity={0.44}
          color="#05070B"
        />
      </mesh>
    </>
  );
}
