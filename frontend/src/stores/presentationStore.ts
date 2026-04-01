import { create } from "zustand";
import { temporal } from "zundo";
import { v4 as uuidv4 } from "uuid";
import type {
  Presentation,
  Slide,
  SlideElement,
  SourceNode,
  ElementContent,
  ElementType,
  Position,
  Size,
  Background,
} from "@/types/slide";

// === State Types ===

interface PresentationState {
  presentation: Presentation;
  currentSlideIndex: number;
  selectedElementId: string | null;
}

interface UIState {
  isGenerating: boolean;
  sidebarOpen: boolean;
  zoom: number;
  propertyPanelOpen: boolean;
  aiChatOpen: boolean;
  focusChatInput: boolean;
  showEditorSettings: boolean;
}

interface PresentationActions {
  // Presentation
  setPresentation: (presentation: Presentation) => void;
  updateTitle: (title: string) => void;

  // Slides
  addSlide: (slide?: Partial<Slide>) => void;
  removeSlide: (slideId: string) => void;
  duplicateSlide: (slideId: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  setCurrentSlide: (index: number) => void;
  updateSlideBackground: (slideId: string, background: Background) => void;
  updateSlideNotes: (slideId: string, notes: string) => void;

  // Elements
  addElement: (
    slideId: string,
    type: ElementType,
    content: ElementContent,
    position?: Position,
    size?: Size
  ) => void;
  removeElement: (slideId: string, elementId: string) => void;
  updateElement: (
    slideId: string,
    elementId: string,
    updates: Partial<SlideElement>
  ) => void;
  updateElementContent: (
    slideId: string,
    elementId: string,
    content: Partial<ElementContent>
  ) => void;
  moveElement: (slideId: string, elementId: string, position: Position) => void;
  resizeElement: (slideId: string, elementId: string, size: Size) => void;
  selectElement: (elementId: string | null) => void;

  // Source Nodes
  addSourceNodes: (nodes: SourceNode[]) => void;

  // AI Generation
  setGeneratedSlides: (slides: Slide[], sourceNodes: SourceNode[]) => void;

  // UI
  setGenerating: (isGenerating: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setZoom: (zoom: number) => void;
  setPropertyPanelOpen: (open: boolean) => void;
  setAiChatOpen: (open: boolean) => void;
  setFocusChatInput: (focus: boolean) => void;
  setShowEditorSettings: (show: boolean) => void;
}

type StoreState = PresentationState & UIState & PresentationActions;

// === Helpers ===

function createEmptySlide(order: number): Slide {
  return {
    id: uuidv4(),
    order,
    elements: [],
    notes: "",
    importanceScore: 1,
    background: { type: "solid", value: "#1a1a2e" },
  };
}

function createEmptyPresentation(): Presentation {
  return {
    id: uuidv4(),
    title: "Başlıksız Sunum",
    theme: {
      primaryColor: "#6366f1",
      backgroundColor: "#1a1a2e",
      fontFamily: "system-ui, sans-serif",
      fontSize: 16,
    },
    slides: [createEmptySlide(0)],
    sourceNodes: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: "",
      tags: [],
    },
  };
}

// === Store ===

export const usePresentationStore = create<StoreState>()(
  temporal(
    (set, get) => ({
      // Initial state
      presentation: createEmptyPresentation(),
      currentSlideIndex: 0,
      selectedElementId: null,
      isGenerating: false,
      sidebarOpen: true,
      zoom: 1,
      propertyPanelOpen: true,
      aiChatOpen: true,
      focusChatInput: false,
      showEditorSettings: false,

      // Presentation actions
      setPresentation: (presentation) => set({ presentation }),

      updateTitle: (title) =>
        set((state) => ({
          presentation: { ...state.presentation, title },
        })),

      // Slide actions
      addSlide: (partial) =>
        set((state) => {
          const newSlide: Slide = {
            ...createEmptySlide(state.presentation.slides.length),
            ...partial,
          };
          return {
            presentation: {
              ...state.presentation,
              slides: [...state.presentation.slides, newSlide],
            },
            currentSlideIndex: state.presentation.slides.length,
          };
        }),

      removeSlide: (slideId) =>
        set((state) => {
          const slides = state.presentation.slides
            .filter((s) => s.id !== slideId)
            .map((s, i) => ({ ...s, order: i }));
          if (slides.length === 0) {
            slides.push(createEmptySlide(0));
          }
          return {
            presentation: { ...state.presentation, slides },
            currentSlideIndex: Math.min(
              state.currentSlideIndex,
              slides.length - 1
            ),
          };
        }),

      duplicateSlide: (slideId) =>
        set((state) => {
          const source = state.presentation.slides.find(
            (s) => s.id === slideId
          );
          if (!source) return state;
          const newSlide: Slide = {
            ...JSON.parse(JSON.stringify(source)),
            id: uuidv4(),
            order: state.presentation.slides.length,
            elements: source.elements.map((el) => ({
              ...el,
              id: uuidv4(),
            })),
          };
          return {
            presentation: {
              ...state.presentation,
              slides: [...state.presentation.slides, newSlide],
            },
          };
        }),

      reorderSlides: (fromIndex, toIndex) =>
        set((state) => {
          const slides = [...state.presentation.slides];
          const [moved] = slides.splice(fromIndex, 1);
          slides.splice(toIndex, 0, moved);
          return {
            presentation: {
              ...state.presentation,
              slides: slides.map((s, i) => ({ ...s, order: i })),
            },
            currentSlideIndex: toIndex,
          };
        }),

      setCurrentSlide: (index) => set({ currentSlideIndex: index }),

      updateSlideBackground: (slideId, background) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId ? { ...s, background } : s
            ),
          },
        })),

      updateSlideNotes: (slideId, notes) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId ? { ...s, notes } : s
            ),
          },
        })),

      // Element actions
      addElement: (slideId, type, content, position, size) =>
        set((state) => {
          const newElement: SlideElement = {
            id: uuidv4(),
            type,
            position: position ?? { x: 100, y: 100 },
            size: size ?? { width: 300, height: 200 },
            rotation: 0,
            opacity: 1,
            zIndex:
              Math.max(
                0,
                ...state.presentation.slides
                  .find((s) => s.id === slideId)
                  ?.elements.map((e) => e.zIndex) ?? [0]
              ) + 1,
            locked: false,
            content,
            sourceNodeIds: [],
            confidenceLevel: "high",
          };
          return {
            presentation: {
              ...state.presentation,
              slides: state.presentation.slides.map((s) =>
                s.id === slideId
                  ? { ...s, elements: [...s.elements, newElement] }
                  : s
              ),
            },
            selectedElementId: newElement.id,
          };
        }),

      removeElement: (slideId, elementId) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    elements: s.elements.filter((e) => e.id !== elementId),
                  }
                : s
            ),
          },
          selectedElementId:
            state.selectedElementId === elementId
              ? null
              : state.selectedElementId,
        })),

      updateElement: (slideId, elementId, updates) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    elements: s.elements.map((e) =>
                      e.id === elementId ? { ...e, ...updates } : e
                    ),
                  }
                : s
            ),
          },
        })),

      updateElementContent: (slideId, elementId, content) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    elements: s.elements.map((e) =>
                      e.id === elementId
                        ? { ...e, content: { ...e.content, ...content } }
                        : e
                    ),
                  }
                : s
            ),
          },
        })),

      moveElement: (slideId, elementId, position) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    elements: s.elements.map((e) =>
                      e.id === elementId ? { ...e, position } : e
                    ),
                  }
                : s
            ),
          },
        })),

      resizeElement: (slideId, elementId, size) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: state.presentation.slides.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    elements: s.elements.map((e) =>
                      e.id === elementId ? { ...e, size } : e
                    ),
                  }
                : s
            ),
          },
        })),

      selectElement: (elementId) => set({ selectedElementId: elementId }),

      // Source Nodes
      addSourceNodes: (nodes) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            sourceNodes: [...state.presentation.sourceNodes, ...nodes],
          },
        })),

      // AI Generation
      setGeneratedSlides: (slides, sourceNodes) =>
        set((state) => ({
          presentation: {
            ...state.presentation,
            slides: [...state.presentation.slides, ...slides],
            sourceNodes: [...state.presentation.sourceNodes, ...sourceNodes],
          },
        })),

      // UI actions
      setGenerating: (isGenerating) => set({ isGenerating }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setZoom: (zoom) => set({ zoom }),
      setPropertyPanelOpen: (propertyPanelOpen) => set({ propertyPanelOpen }),
      setAiChatOpen: (aiChatOpen) => set({ aiChatOpen }),
      setFocusChatInput: (focusChatInput) => set({ focusChatInput }),
      setShowEditorSettings: (showEditorSettings) => set({ showEditorSettings }),
    }),
    {
      // zundo: only track presentation data changes, not UI state
      partialize: (state) => ({
        presentation: state.presentation,
        currentSlideIndex: state.currentSlideIndex,
      }),
      limit: 50,
    }
  )
);

// === Computed selectors ===

export const useCurrentSlide = () =>
  usePresentationStore((state) => state.presentation.slides[state.currentSlideIndex]);

export const useSelectedElement = () =>
  usePresentationStore((state) => {
    if (!state.selectedElementId) return null;
    const slide = state.presentation.slides[state.currentSlideIndex];
    return slide?.elements.find((e) => e.id === state.selectedElementId) ?? null;
  });

export const useSourceNode = (id: string) =>
  usePresentationStore((state) =>
    state.presentation.sourceNodes.find((n) => n.id === id)
  );
