"use client";

import { useEffect, useCallback, useRef } from "react";
import { usePresentationStore } from "@/stores/presentationStore";

export function useKeyboardShortcuts() {
  const store = usePresentationStore.getState;
  const undo = usePresentationStore.temporal.getState().undo;
  const redo = usePresentationStore.temporal.getState().redo;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey;

      // Undo: Ctrl+Z
      if (isMeta && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Redo: Ctrl+Shift+Z
      if (isMeta && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
        return;
      }

      // Delete selected element
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        !isEditingText()
      ) {
        const state = store();
        const slide =
          state.presentation.slides[state.currentSlideIndex];
        if (state.selectedElementId && slide) {
          e.preventDefault();
          state.removeElement(slide.id, state.selectedElementId);
        }
        return;
      }

      // Escape: deselect
      if (e.key === "Escape") {
        store().selectElement(null);
        return;
      }

      // Navigate slides: Arrow Up/Down
      if (e.key === "ArrowUp" && !isEditingText() && !store().selectedElementId) {
        e.preventDefault();
        const s = store();
        s.setCurrentSlide(Math.max(0, s.currentSlideIndex - 1));
        return;
      }

      if (e.key === "ArrowDown" && !isEditingText() && !store().selectedElementId) {
        e.preventDefault();
        const s = store();
        s.setCurrentSlide(
          Math.min(s.presentation.slides.length - 1, s.currentSlideIndex + 1)
        );
        return;
      }
    },
    [undo, redo, store]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Auto-save hook: saves presentation to backend API when store changes (debounced).
 * Silently fails if backend is unavailable.
 */
export function useAutoSave() {
  const presentation = usePresentationStore((s) => s.presentation);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>("");

  useEffect(() => {
    const serialized = JSON.stringify(presentation);
    if (serialized === lastSavedRef.current) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(async () => {
      try {
        const { updatePresentation } = await import("@/lib/api");
        await updatePresentation(presentation.id, presentation);
        lastSavedRef.current = serialized;
      } catch {
        // Backend unavailable — skip silently
      }
    }, 2000);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [presentation]);
}

function isEditingText(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    (el as HTMLElement).isContentEditable
  );
}
