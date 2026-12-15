import { create } from 'zustand';
import type {
  ModalType,
  ProjectFilter,
  RelicsMode,
  ScreenId,
  TruckMode,
} from '../data/portfolioData';

export const SCREEN_ORDER: ScreenId[] = ['hero', 'shelf', 'case-study'];

const TRUCK_STEP_MODES: TruckMode[] = ['flatbed', 'explode', 'crane', 'mixer'];
const RELICS_STEP_MODES: RelicsMode[] = ['flip', 'deal', 'relics', 'deal'];

function getSynced3dPatch(projectId: string, stepIndex: number): Partial<SceneState> {
  if (projectId === 'modular-toy-truck') {
    return { truckMode: TRUCK_STEP_MODES[stepIndex] ?? 'mixer' };
  }
  if (projectId === 'museum-of-relics') {
    return {
      relicsMode: RELICS_STEP_MODES[stepIndex] ?? 'relics',
      inspectedRelicIndex: null,
    };
  }
  return { easelRotated: stepIndex % 2 === 1 };
}

interface SceneState {
  activeScreen: ScreenId;
  activeFilter: ProjectFilter;
  activeProjectId: string;
  activeStepIndex: number;
  pageTurnDirection: 'next' | 'prev';
  pageTurnNonce: number;
  truckMode: TruckMode;
  relicsMode: RelicsMode;
  inspectedRelicIndex: number | null;
  easelRotated: boolean;
  audioEnabled: boolean;
  activeModal: ModalType;
  hoveredLabel: string | null;

  setScreen: (screen: ScreenId) => void;
  openProject: (id: string) => void;
  setStepIndex: (index: number) => void;
  stepManual: (delta: 1 | -1) => void;
  setFilter: (filter: ProjectFilter) => void;
  setTruckMode: (mode: TruckMode) => void;
  setRelicsMode: (mode: RelicsMode) => void;
  setInspectedRelicIndex: (idx: number | null) => void;
  toggleEaselRotated: () => void;
  toggleAudio: () => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  setHoveredLabel: (label: string | null) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  activeScreen: 'hero',
  activeFilter: 'all',
  activeProjectId: 'museum-of-relics',
  activeStepIndex: 0,
  pageTurnDirection: 'next',
  pageTurnNonce: 0,
  truckMode: 'flatbed',
  relicsMode: 'flip',
  inspectedRelicIndex: null,
  easelRotated: false,
  audioEnabled: false,
  activeModal: null,
  hoveredLabel: null,

  setScreen: (screen) =>
    set({
      activeScreen: screen,
      hoveredLabel: null,
    }),

  openProject: (id) =>
    set({
      activeProjectId: id,
      activeStepIndex: 0,
      pageTurnDirection: 'next',
      pageTurnNonce: 0,
      activeScreen: 'case-study',
      hoveredLabel: null,
      ...getSynced3dPatch(id, 0),
    }),

  setStepIndex: (index) => {
    const clamped = Math.max(0, Math.min(3, index));
    const current = get().activeStepIndex;
    if (clamped === current) return;
    set({
      activeStepIndex: clamped,
      pageTurnDirection: clamped > current ? 'next' : 'prev',
      pageTurnNonce: get().pageTurnNonce + 1,
      ...getSynced3dPatch(get().activeProjectId, clamped),
    });
  },

  stepManual: (delta) => {
    const current = get().activeStepIndex;
    const next = Math.max(0, Math.min(3, current + delta));
    if (next !== current) {
      set({
        activeStepIndex: next,
        pageTurnDirection: delta > 0 ? 'next' : 'prev',
        pageTurnNonce: get().pageTurnNonce + 1,
        ...getSynced3dPatch(get().activeProjectId, next),
      });
    }
  },

  setFilter: (filter) => set({ activeFilter: filter }),

  setTruckMode: (mode) => set({ truckMode: mode }),

  setRelicsMode: (mode) =>
    set({
      relicsMode: mode,
      inspectedRelicIndex: null,
    }),

  setInspectedRelicIndex: (idx) =>
    set({
      inspectedRelicIndex: get().inspectedRelicIndex === idx ? null : idx,
    }),

  toggleEaselRotated: () =>
    set((state) => ({ easelRotated: !state.easelRotated })),

  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),

  openModal: (modal) => set({ activeModal: modal }),

  closeModal: () => set({ activeModal: null }),

  setHoveredLabel: (label) => set({ hoveredLabel: label }),
}));
