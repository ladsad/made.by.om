import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { isSoftwareWebGL } from './engine/gpuDetect';
import { StudioRig } from './engine/StudioRig';
import { HeroScreen } from './screens/HeroScreen';
import { ProjectShelfScreen } from './screens/ProjectShelfScreen';
import { CaseStudyScreen } from './screens/CaseStudyScreen';
import { PortfolioHud } from './components/PortfolioHud';
import { ManualOverlay } from './components/ManualOverlay';

import { useSceneStore } from './store/useSceneStore';

export function App() {
  const software = useMemo(() => isSoftwareWebGL(), []);
  const activeScreen = useSceneStore((s) => s.activeScreen);
  const isHero = activeScreen === 'hero';

  return (
    <main className={`app-root ${isHero ? 'hero-dark' : ''}`}>
      <div className="canvas-shell">
        <Canvas
          shadows={!software}
          dpr={software ? 0.8 : [1, 1.75]}
          camera={{
            fov: 38,
            near: 0.1,
            far: 140,
            position: [0.75, 18.6, 14.7],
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
            <HeroScreen />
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
