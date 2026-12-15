import { create } from 'zustand';
import type {
  ModalType,
  ProjectFilter,
  RelicsMode,
  ScreenId,
  TruckMode,
} from '../data/portfolioData';

export const SCREEN_ORDER: ScreenId[] = ['hero', 'shelf', 'case-study'];

interface SceneState {
  activeScreen: ScreenId;
  activeFilter: ProjectFilter;
  activeProjectId: string;
  activeStepIndex: number;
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
  truckMode: 'mixer',
  relicsMode: 'relics',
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
      activeScreen: 'case-study',
      inspectedRelicIndex: null,
      easelRotated: false,
      hoveredLabel: null,
    }),

  setStepIndex: (index) =>
    set({
      activeStepIndex: Math.max(0, Math.min(3, index)),
    }),

  stepManual: (delta) => {
    const next = Math.max(0, Math.min(3, get().activeStepIndex + delta));
    if (next !== get().activeStepIndex) {
      set({ activeStepIndex: next });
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
