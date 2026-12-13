import { create } from 'zustand';
import type {
  ModalType,
  ProjectFilter,
  ScreenId,
  TimelineStage,
} from '../data/portfolioData';

export const SCREEN_ORDER: ScreenId[] = ['hero', 'shelf', 'case-study'];

interface SceneState {
  activeScreen: ScreenId;
  activeFilter: ProjectFilter;
  exploded: boolean;
  activeTimeline: TimelineStage;
  audioEnabled: boolean;
  activeModal: ModalType;
  selectedCardId: string | null;
  hoveredLabel: string | null;
  selectedComponentCallout: string | null;
  diceSpinTrigger: number;

  setScreen: (screen: ScreenId) => void;
  stepScreen: (delta: 1 | -1) => void;
  setFilter: (filter: ProjectFilter) => void;
  toggleExploded: () => void;
  setActiveTimeline: (stage: TimelineStage) => void;
  toggleAudio: () => void;
  openModal: (modal: ModalType, cardId?: string) => void;
  closeModal: () => void;
  setHoveredLabel: (label: string | null) => void;
  setComponentCallout: (callout: string | null) => void;
  triggerDiceSpin: () => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  activeScreen: 'hero',
  activeFilter: 'all',
  exploded: false,
  activeTimeline: 'sketch',
  audioEnabled: false, // Muted by default per locked-in choice
  activeModal: null,
  selectedCardId: null,
  hoveredLabel: null,
  selectedComponentCallout: null,
  diceSpinTrigger: 0,

  setScreen: (screen) =>
    set({
      activeScreen: screen,
      hoveredLabel: null,
    }),

  stepScreen: (delta) => {
    const currentIdx = SCREEN_ORDER.indexOf(get().activeScreen);
    const nextIdx = Math.max(
      0,
      Math.min(SCREEN_ORDER.length - 1, currentIdx + delta),
    );
    if (nextIdx !== currentIdx) {
      set({
        activeScreen: SCREEN_ORDER[nextIdx],
        hoveredLabel: null,
      });
    }
  },

  setFilter: (filter) => set({ activeFilter: filter }),

  toggleExploded: () => set((state) => ({ exploded: !state.exploded })),

  setActiveTimeline: (stage) => set({ activeTimeline: stage }),

  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),

  openModal: (modal, cardId) =>
    set({
      activeModal: modal,
      selectedCardId: cardId ?? get().selectedCardId,
    }),

  closeModal: () => set({ activeModal: null }),

  setHoveredLabel: (label) => set({ hoveredLabel: label }),

  setComponentCallout: (callout) => set({ selectedComponentCallout: callout }),

  triggerDiceSpin: () =>
    set((state) => ({ diceSpinTrigger: state.diceSpinTrigger + 1 })),
}));
