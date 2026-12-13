import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { useSceneStore } from '../store/useSceneStore';
import type { ScreenId } from '../data/portfolioData';

export const SCREEN_CENTERS: Record<ScreenId, number> = {
  hero: 0,
  shelf: 24,
  'case-study': 48,
};

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<ScreenId, CameraPreset> = {
  hero: {
    pos: [1.8, 10.6, 12.2],
    target: [0.0, 0.25, 0.2],
  },
  shelf: {
    pos: [22.6, 5.7, 13.8],
    target: [24.0, 4.15, -4.0],
  },
  'case-study': {
    pos: [47.0, 6.2, 14.8],
    target: [48.0, 4.35, -4.0],
  },
};

export function StudioRig() {
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const { camera, size } = useThree();

  const lookTarget = useRef(new THREE.Vector3(0, 0.25, 0.2));
  const desiredPos = useRef(new THREE.Vector3(1.8, 10.6, 12.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.25, 0.2));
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

  useFrame((state, delta) => {
    const preset = CAMERA_PRESETS[activeScreen];
    const aspect = size.width / Math.max(1, size.height);
    // Pull back gracefully on narrow/portrait viewports so baseplates never clip
    const mobileScale = aspect < 1.25 ? Math.min(1.65, 1.28 / Math.max(0.55, aspect)) : 1.0;

    const px = reducedMotion.current ? 0 : state.pointer.x * 0.55;
    const py = reducedMotion.current ? 0 : state.pointer.y * 0.35;

    const dx = preset.pos[0] - preset.target[0];
    const dy = preset.pos[1] - preset.target[1];
    const dz = preset.pos[2] - preset.target[2];

    desiredPos.current.set(
      preset.target[0] + dx * mobileScale + px,
      preset.target[1] + dy * mobileScale + py,
      preset.target[2] + dz * mobileScale,
    );
    desiredTarget.current.set(
      preset.target[0] + px * 0.22,
      preset.target[1] + py * 0.14,
      preset.target[2],
    );

    const smoothTime = reducedMotion.current ? 0.08 : 0.42;
    easing.damp3(camera.position, desiredPos.current, smoothTime, delta);
    easing.damp3(lookTarget.current, desiredTarget.current, smoothTime, delta);
    camera.lookAt(lookTarget.current);

    // Track the single shadow-casting key light cleanly to the active baseplate
    const centerX = SCREEN_CENTERS[activeScreen];
    if (keyLightRef.current && keyTargetRef.current) {
      easing.damp(keyLightRef.current.position, 'x', centerX - 10, 0.35, delta);
      easing.damp(keyTargetRef.current.position, 'x', centerX, 0.35, delta);
      keyTargetRef.current.updateMatrixWorld();
    }
  });

  return (
    <>
      <color attach="background" args={['#14161A']} />
      <fog attach="fog" args={['#14161A', 30, 68]} />

      {/* 3-Point Studio Rig */}
      <ambientLight intensity={0.28} color="#DCE6F5" />

      {/* Warm Key Light (top-left 45°) with crisp PCF shadows */}
      <object3D ref={keyTargetRef} position={[0, 1, -2]} />
      <directionalLight
        ref={keyLightRef}
        target={keyTargetRef.current ?? undefined}
        position={[-10, 16, 11]}
        intensity={2.45}
        color="#FFF7ED"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-camera-near={2}
        shadow-camera-far={44}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />

      {/* Cool Fill Light (right side) */}
      <directionalLight
        position={[24, 9, 14]}
        intensity={0.78}
        color="#DCE8FF"
      />

      {/* Crisp Back-Top Rim Light to trace glossy ABS specular edges */}
      <directionalLight
        position={[24, 15, -18]}
        intensity={1.15}
        color="#FFFFFF"
      />

      {/* Procedural Studio Softboxes for authentic product-photography stud reflections */}
      <Environment resolution={256} frames={1}>
        {/* Main overhead softbox */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFFBF5"
          position={[0, 12, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 10, 1]}
        />
        {/* Left warm fill strip */}
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FFF3E0"
          position={[-16, 6, 6]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[14, 7, 1]}
        />
        {/* Right cool fill strip */}
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#D6E6FF"
          position={[16, 6, 6]}
          rotation={[0, -Math.PI / 2.4, 0]}
          scale={[14, 7, 1]}
        />
        {/* Crisp rear rim strip */}
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#FFFFFF"
          position={[0, 8, -14]}
          rotation={[0, 0, 0]}
          scale={12}
        />
      </Environment>

      {/* Reflective Dark Charcoal Studio Cyclorama Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[24, -0.01, -1]}
        receiveShadow
      >
        <planeGeometry args={[140, 80]} />
        <MeshReflectorMaterial
          mirror={0.35}
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={0.48}
          roughness={0.35}
          depthScale={0.6}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.35}
          color="#14161A"
          metalness={0.18}
        />
      </mesh>
    </>
  );
}
