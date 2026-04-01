"use client";

import { usePresentationStore } from "@/stores/presentationStore";
import SlidePreview from "@/components/canvas/SlidePreview";

export default function SlidePanel() {
  const slides = usePresentationStore((s) => s.presentation.slides);
  const idx = usePresentationStore((s) => s.currentSlideIndex);
  const setCurrent = usePresentationStore((s) => s.setCurrentSlide);
  const addSlide = usePresentationStore((s) => s.addSlide);
  const removeSlide = usePresentationStore((s) => s.removeSlide);
  const dupSlide = usePresentationStore((s) => s.duplicateSlide);
  const open = usePresentationStore((s) => s.sidebarOpen);

  if (!open) return null;

  return (
    <div className="glass" style={{
      width: 220,
      borderTop: "none", borderBottom: "none", borderLeft: "none",
      display: "flex", flexDirection: "column", height: "100%", flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>Slaytlar</span>
        <span style={{
          fontSize: 11, color: "rgba(255,255,255,0.25)",
          background: "rgba(255,255,255,0.04)",
          padding: "2px 8px", borderRadius: 4,
          fontVariantNumeric: "tabular-nums",
        }}>{slides.length}</span>
      </div>

      {/* Slide List */}
      <div style={{ flex: 1, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
        {slides.map((s, i) => (
          <div key={s.id} className="group" style={{ position: "relative" }}>
            <SlidePreview slide={s} index={i} isActive={i === idx} onClick={() => setCurrent(i)} />

            {/* Hover actions */}
            <div className="group-hover:opacity-100" style={{
              position: "absolute", top: 4, right: 4,
              opacity: 0, transition: "opacity 0.12s",
              display: "flex", gap: 2,
            }}>
              <MiniBtn tip="Kopyala" click={() => dupSlide(s.id)}>
                <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/></svg>
              </MiniBtn>
              {slides.length > 1 && (
                <MiniBtn tip="Sil" click={() => removeSlide(s.id)} danger>
                  <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
                </MiniBtn>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Slide */}
      <div style={{ padding: 10, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button
          onClick={() => addSlide()}
          style={{
            width: "100%", padding: "10px 0",
            fontSize: 12, fontWeight: 500,
            color: "rgba(255,255,255,0.35)",
            background: "transparent",
            border: "1px dashed rgba(255,255,255,0.08)",
            borderRadius: 8, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
            e.currentTarget.style.color = "rgba(255,255,255,0.55)";
            e.currentTarget.style.background = "rgba(255,255,255,0.02)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
            e.currentTarget.style.color = "rgba(255,255,255,0.35)";
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M8 3v10M3 8h10"/></svg>
          Yeni Slayt
        </button>
      </div>
    </div>
  );
}

function MiniBtn({ tip, click, children, danger }: { tip: string; click: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); click(); }}
      title={tip}
      style={{
        width: 20, height: 20,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        color: danger ? "rgba(244,63,94,0.7)" : "rgba(255,255,255,0.5)",
        border: "none", borderRadius: 4, cursor: "pointer",
        backdropFilter: "blur(4px)",
      }}
    >
      {children}
    </button>
  );
}
