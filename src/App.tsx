import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioRig } from './engine/StudioRig';
import { HeroScreen } from './screens/HeroScreen';
import { ProjectShelfScreen } from './screens/ProjectShelfScreen';
import { CaseStudyScreen } from './screens/CaseStudyScreen';
import { PortfolioHud } from './components/PortfolioHud';

export function App() {
  return (
    <main className="app-root">
      <div className="canvas-shell">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            fov: 38,
            near: 0.1,
            far: 120,
            position: [1.8, 10.6, 12.2],
          }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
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
    </main>
  );
}

export default App;
