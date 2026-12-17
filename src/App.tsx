import { type PointerEvent as ReactPointerEvent, Suspense, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { isSoftwareWebGL } from './engine/gpuDetect';
import { StudioRig } from './engine/StudioRig';
import { CollectorToyBox } from './screens/CollectorToyBox';
import { ProjectShelfScreen } from './screens/ProjectShelfScreen';
import { CaseStudyScreen } from './screens/CaseStudyScreen';
import { PortfolioHud } from './components/PortfolioHud';
import { ManualOverlay } from './components/ManualOverlay';
import { useSceneStore } from './store/useSceneStore';

export function App() {
  const software = useMemo(() => isSoftwareWebGL(), []);
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const heroStage = useSceneStore((s) => s.heroStage);
  const isDraggingBox = useSceneStore((s) => s.isDraggingBox);
  const addBoxRotation = useSceneStore((s) => s.addBoxRotation);
  const setIsDraggingBox = useSceneStore((s) => s.setIsDraggingBox);

  const dragMeta = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const isHero = activeScreen === 'hero';
  const canDragBox = isHero && heroStage <= 1;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canDragBox || e.button !== 0) return;
    if (useSceneStore.getState().activeModal) return;

    dragMeta.current = {
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    setIsDraggingBox(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMeta.current;
    if (!meta || meta.pointerId !== e.pointerId) return;

    const dx = e.clientX - meta.lastX;
    const dy = e.clientY - meta.lastY;
    meta.lastX = e.clientX;
    meta.lastY = e.clientY;

    addBoxRotation(dx * 0.0056, dy * 0.004);
  };

  const endBoxDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMeta.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
    dragMeta.current = null;
    setIsDraggingBox(false);
  };

  return (
    <main className={`app-root ${isHero ? 'hero-dark' : ''}`}>
      <div
        className={`canvas-shell ${canDragBox ? 'box-draggable' : ''} ${isDraggingBox ? 'box-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endBoxDrag}
        onPointerCancel={endBoxDrag}
      >
        <Canvas
          shadows={!software}
          dpr={software ? 0.8 : [1, 1.75]}
          camera={{
            fov: 38,
            near: 0.1,
            far: 160,
            position: [0.0, 12.4, 31.4],
          }}
          gl={{
            antialias: !software,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <StudioRig />
            <CollectorToyBox />
            <ProjectShelfScreen />
            <CaseStudyScreen />
          </Suspense>
        </Canvas>
      </div>

      <PortfolioHud />
      <ManualOverlay />
    </main>
  );
}

export default App;
