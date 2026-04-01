"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import ElementRenderer from "@/components/elements/ElementRenderer";
import { usePresentationStore, useCurrentSlide } from "@/stores/presentationStore";
import type { ElementContent } from "@/types/slide";

const W = 960;
const H = 540;
const PAD = 40;

export default function Canvas() {
  const ref = useRef<HTMLDivElement>(null);
  const slide = useCurrentSlide();
  const sel = usePresentationStore((s) => s.selectedElementId);
  const select = usePresentationStore((s) => s.selectElement);
  const move = usePresentationStore((s) => s.moveElement);
  const upContent = usePresentationStore((s) => s.updateElementContent);
  const add = usePresentationStore((s) => s.addElement);
  const focusChat = usePresentationStore((s) => s.setFocusChatInput);
  const aiChatOpen = usePresentationStore((s) => s.aiChatOpen);
  const setAiChatOpen = usePresentationStore((s) => s.setAiChatOpen);
  const zoom = usePresentationStore((s) => s.zoom);
  const [autoScale, setAutoScale] = useState(0.7);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calc = () => {
      const cw = el.clientWidth - PAD * 2;
      const ch = el.clientHeight - PAD * 2;
      if (cw <= 0 || ch <= 0) return;
      setAutoScale(Math.min(cw / W, ch / H));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!slide) return null;

  const handleMove = (id: string, pos: { x: number; y: number }) => move(slide.id, id, pos);
  const handleContent = (id: string, c: Partial<ElementContent>) => upContent(slide.id, id, c);
  const quickAdd = (type: string, content: unknown, w: number, h: number) => {
    add(slide.id, type as never, content as never, { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2) }, { width: w, height: h });
  };

  const effectiveScale = autoScale * zoom;
  const scaledW = W * effectiveScale;
  const scaledH = H * effectiveScale;

  return (
    <div
      ref={ref}
      onClick={() => select(null)}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f0f1f5",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Subtle dot grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.35,
        backgroundImage: "radial-gradient(#c9cdd5 0.8px, transparent 0.8px)",
        backgroundSize: "24px 24px",
      }} />

      {/* Slide */}
      <motion.div
        style={{
          position: "relative",
          width: scaledW,
          height: scaledH,
          backgroundColor: slide.background.type === "solid" ? slide.background.value : "#151520",
          backgroundImage: slide.background.type === "gradient" ? slide.background.value : slide.background.type === "image" ? `url(${slide.background.value})` : undefined,
          backgroundSize: "cover",
          borderRadius: Math.max(4, 8 * effectiveScale),
          boxShadow: "0 0 0 1px rgba(0,0,0,0.05), 0 20px 60px -12px rgba(0,0,0,0.2), 0 8px 24px -8px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
        animate={{ width: scaledW, height: scaledH }}
        transition={{ duration: 0.12, ease: "easeOut" }}
      >
        {/* Inner container at native 960x540, scaled down */}
        <div style={{
          width: W,
          height: H,
          transform: `scale(${effectiveScale})`,
          transformOrigin: "top left",
          position: "absolute",
          top: 0,
          left: 0,
        }}>
          {slide.elements.map((el) => (
            <ElementRenderer key={el.id} element={el} isSelected={sel === el.id} onSelect={select} onMove={handleMove} onContentChange={handleContent} scale={effectiveScale} />
          ))}

          {/* Empty state */}
          {slide.elements.length === 0 && (
            <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{
                  width: 56, height: 56, margin: "0 auto 16px", borderRadius: 16,
                  background: "rgba(255,255,255,0.04)", border: "1.5px solid rgba(255,255,255,0.08)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} strokeLinecap="round">
                    <path d="M12 6v12m6-6H6" />
                  </svg>
                </div>
                <p style={{ fontSize: 15, color: "rgba(255,255,255,0.25)", fontWeight: 500 }}>İçerik Ekleyin</p>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.12)", marginTop: 6 }}>Sol panelden veya aşağıdaki seçeneklerden başlayın</p>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                {([
                  { l: "Başlık", t: "text", c: { text: "Başlık", fontSize: 48, fontFamily: "system-ui, sans-serif", fontWeight: "bold" as const, fontStyle: "normal" as const, textAlign: "center" as const, color: "#ffffff", lineHeight: 1.2 }, w: 600, h: 80 },
                  { l: "Metin", t: "text", c: { text: "Yeni metin", fontSize: 22, fontFamily: "system-ui, sans-serif", fontWeight: "normal" as const, fontStyle: "normal" as const, textAlign: "left" as const, color: "#ffffff", lineHeight: 1.6 }, w: 400, h: 140 },
                  { l: "Görsel", t: "image", c: { src: "", alt: "", objectFit: "cover" as const, borderRadius: 8 }, w: 380, h: 260 },
                  { l: "Kod", t: "code", c: { code: "// Yazın...", language: "javascript", theme: "dark" as const, runnable: true }, w: 480, h: 240 },
                ]).map((item) => (
                  <button
                    key={item.l}
                    onClick={() => quickAdd(item.t, item.c, item.w, item.h)}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      padding: "14px 20px", borderRadius: 12,
                      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.3)", cursor: "pointer",
                      fontSize: 11, fontWeight: 500, minWidth: 76,
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "rgba(255,255,255,0.3)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                  >
                    {item.l}
                  </button>
                ))}
                <button
                  onClick={() => { if (!aiChatOpen) setAiChatOpen(true); focusChat(true); }}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                    padding: "14px 20px", borderRadius: 12,
                    background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)",
                    color: "#c4b5fd", cursor: "pointer",
                    fontSize: 11, fontWeight: 500, minWidth: 76,
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.12)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.08)"; }}
                >
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z" /></svg>
                  AI Üret
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
