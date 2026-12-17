import { create } from 'zustand';
import type {
  ModalType,
  ProjectFilter,
  RelicsMode,
  ScreenId,
  TruckMode,
} from '../data/portfolioData';

export const SCREEN_ORDER: ScreenId[] = ['hero', 'shelf', 'case-study'];
export type HeroStage = 0 | 1 | 2 | 3;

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
  heroStage: HeroStage;
  boxYawOffset: number;
  boxPitchOffset: number;
  isDraggingBox: boolean;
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

  setScreen: (screen: ScreenId, heroStageOverride?: HeroStage) => void;
  setHeroStage: (stage: HeroStage) => void;
  stepScroll: (delta: 1 | -1) => 'box-rotate' | 'box-open' | 'box-close' | 'screen-pan' | null;
  addBoxRotation: (dYaw: number, dPitch: number) => void;
  setIsDraggingBox: (dragging: boolean) => void;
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
  heroStage: 0,
  boxYawOffset: 0,
  boxPitchOffset: 0,
  isDraggingBox: false,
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

  setScreen: (screen, heroStageOverride) =>
    set((state) => ({
      activeScreen: screen,
      heroStage:
        heroStageOverride !== undefined
          ? heroStageOverride
          : screen === 'hero'
            ? state.activeScreen === 'hero' && state.heroStage === 3
              ? 0
              : 3
            : state.heroStage,
      boxYawOffset: 0,
      boxPitchOffset: 0,
      isDraggingBox: false,
      hoveredLabel: null,
    })),

  setHeroStage: (stage) =>
    set({
      activeScreen: 'hero',
      heroStage: stage,
      boxYawOffset: 0,
      boxPitchOffset: 0,
      isDraggingBox: false,
      hoveredLabel: null,
    }),

  stepScroll: (delta) => {
    const state = get();
    if (state.activeScreen === 'hero') {
      if (delta > 0) {
        if (state.heroStage < 3) {
          const nextStage = (state.heroStage + 1) as HeroStage;
          set({
            heroStage: nextStage,
            boxYawOffset: 0,
            boxPitchOffset: 0,
            isDraggingBox: false,
            hoveredLabel: null,
          });
          return nextStage === 2 ? 'box-open' : 'box-rotate';
        }
        set({
          activeScreen: 'shelf',
          isDraggingBox: false,
          hoveredLabel: null,
        });
        return 'screen-pan';
      }

      if (state.heroStage > 0) {
        const prevStage = (state.heroStage - 1) as HeroStage;
        set({
          heroStage: prevStage,
          boxYawOffset: 0,
          boxPitchOffset: 0,
          isDraggingBox: false,
          hoveredLabel: null,
        });
        return state.heroStage === 2 ? 'box-close' : 'box-rotate';
      }
      return null;
    }

    if (state.activeScreen === 'shelf' && delta < 0) {
      set({
        activeScreen: 'hero',
        heroStage: 3,
        boxYawOffset: 0,
        boxPitchOffset: 0,
        isDraggingBox: false,
        hoveredLabel: null,
      });
      return 'screen-pan';
    }

    return null;
  },

  addBoxRotation: (dYaw, dPitch) =>
    set((state) => ({
      boxYawOffset: state.boxYawOffset + dYaw,
      boxPitchOffset: Math.max(
        -0.28,
        Math.min(0.36, state.boxPitchOffset + dPitch),
      ),
    })),

  setIsDraggingBox: (dragging) => set({ isDraggingBox: dragging }),

  openProject: (id) =>
    set({
      activeProjectId: id,
      activeStepIndex: 0,
      pageTurnDirection: 'next',
      pageTurnNonce: 0,
      activeScreen: 'case-study',
      isDraggingBox: false,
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
