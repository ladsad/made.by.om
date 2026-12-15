import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { useSceneStore } from '../store/useSceneStore';
import type { ScreenId } from '../data/portfolioData';
import { SCREEN_CENTERS } from './screenCenters';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<ScreenId, CameraPreset> = {
  hero: {
    pos: [1.8, 10.6, 12.8],
    target: [0.0, 0.15, 0.25],
  },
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
  const { camera, size } = useThree();

  const lookTarget = useRef(new THREE.Vector3(0, 0.15, 0.25));
  const desiredPos = useRef(new THREE.Vector3(1.8, 10.6, 12.8));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.15, 0.25));
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const keyTargetRef = useRef<THREE.Object3D>(null);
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
    const preset = CAMERA_PRESETS[activeScreen];

    const px = reducedMotion.current ? 0 : state.pointer.x * 0.36;
    const py = reducedMotion.current ? 0 : state.pointer.y * 0.22;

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
      const mobileScale =
        aspect < 1.25 ? Math.min(1.55, 1.25 / Math.max(0.55, aspect)) : 1.0;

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

    const smoothTime = reducedMotion.current ? 0.08 : 0.38;
    easing.damp3(camera.position, desiredPos.current, smoothTime, delta);
    easing.damp3(lookTarget.current, desiredTarget.current, smoothTime, delta);
    camera.lookAt(lookTarget.current);

    const centerX = SCREEN_CENTERS[activeScreen];
    if (keyLightRef.current && keyTargetRef.current) {
      easing.damp(keyLightRef.current.position, 'x', centerX - 10, 0.35, delta);
      easing.damp(keyTargetRef.current.position, 'x', centerX, 0.35, delta);
      keyTargetRef.current.updateMatrixWorld();
    }
  });

  return (
    <>
      <color attach="background" args={['#CFE0EE']} />

      {/* Bright Daylight Manual Studio Rig */}
      <hemisphereLight args={['#FFFFFF', '#B5CBE0', 1.0]} />
      <ambientLight intensity={0.35} color="#FFFFFF" />

      {/* Crisp Overhead-Left Daylight Key Light */}
      <object3D ref={keyTargetRef} position={[0, 0.5, -1]} />
      <directionalLight
        ref={keyLightRef}
        position={[-10, 18, 12]}
        intensity={1.95}
        color="#FFFDF8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={2.5}
        shadow-bias={-0.00025}
        shadow-normalBias={0.02}
        shadow-camera-near={2}
        shadow-camera-far={54}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />

      {/* Gentle Cool Fill (Right Side) */}
      <directionalLight
        position={[32, 11, 14]}
        intensity={0.72}
        color="#EBF3FB"
      />

      {/* Subtle Rim Light for Clean Bevel Separation */}
      <directionalLight
        position={[28, 14, -18]}
        intensity={0.55}
        color="#FFFFFF"
      />

      {/* Clean Studio Softboxes */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#FFFFFF"
          position={[0, 14, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[26, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#F8FBFF"
          position={[-16, 7, 6]}
          rotation={[0, Math.PI / 2.3, 0]}
          scale={[14, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#E6F0FA"
          position={[16, 7, 6]}
          rotation={[0, -Math.PI / 2.3, 0]}
          scale={[14, 8, 1]}
        />
      </Environment>

      {/* Transparent Shadow-Only Floor so Daylight Shadows Land Directly on #CFE0EE Paper */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[28, -0.008, 0]}
        receiveShadow
      >
        <planeGeometry args={[180, 90]} />
        <shadowMaterial transparent opacity={0.16} color="#243B50" />
      </mesh>
    </>
  );
}
