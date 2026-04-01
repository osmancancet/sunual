"use client";

import { useState } from "react";
import { usePresentationStore, useCurrentSlide } from "@/stores/presentationStore";
import SlidePreview from "@/components/canvas/SlidePreview";
import { AnimatePresence, motion } from "framer-motion";
import type {
  TextContent,
  ImageContent,
  CodeContent,
  ChartContent,
  ShapeContent,
} from "@/types/slide";

// ── Element Defaults ──────────────────────────────────
const D_HEADING: TextContent = { text: "Başlık", fontSize: 48, fontFamily: "system-ui, sans-serif", fontWeight: "bold", fontStyle: "normal", textAlign: "center", color: "#ffffff", lineHeight: 1.2 };
const D_BODY: TextContent = { text: "Metin içeriği yazın", fontSize: 22, fontFamily: "system-ui, sans-serif", fontWeight: "normal", fontStyle: "normal", textAlign: "left", color: "#ffffff", lineHeight: 1.6 };
const D_QUOTE: TextContent = { text: "\"Alıntı metni\"", fontSize: 26, fontFamily: "Georgia, serif", fontWeight: "normal", fontStyle: "italic", textAlign: "center", color: "#c4b5fd", lineHeight: 1.5 };
const D_CODE: CodeContent = { code: "function hello() {\n  console.log('Merhaba!');\n}", language: "javascript", theme: "dark", runnable: true };
const D_IMAGE: ImageContent = { src: "", alt: "", objectFit: "cover", borderRadius: 8 };
const D_CHART: ChartContent = { chartType: "bar", data: {}, options: {} };
const D_RECT: ShapeContent = { shape: "rectangle", fill: "rgba(139,92,246,0.25)", stroke: "#8b5cf6", strokeWidth: 2 };
const D_CIRCLE: ShapeContent = { shape: "circle", fill: "rgba(59,130,246,0.25)", stroke: "#3b82f6", strokeWidth: 2 };

type PanelTab = "slides" | "text" | "media" | "shapes" | "code" | null;

// ── Icon components ──
const ICONS = {
  slides: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  text: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>,
  media: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>,
  shapes: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="9"/></svg>,
  code: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
};

const TABS: { key: PanelTab; label: string; icon: React.ReactNode }[] = [
  { key: "slides", label: "Slaytlar", icon: ICONS.slides },
  { key: "text", label: "Metin", icon: ICONS.text },
  { key: "media", label: "Medya", icon: ICONS.media },
  { key: "shapes", label: "Şekil", icon: ICONS.shapes },
  { key: "code", label: "Kod", icon: ICONS.code },
];

export default function LeftSidebar() {
  const open = usePresentationStore((s) => s.sidebarOpen);
  const [activeTab, setActiveTab] = useState<PanelTab>("slides");

  if (!open) return null;

  return (
    <div style={{ display: "flex", height: "100%", flexShrink: 0 }}>
      {/* ── Icon Rail (52px) ── */}
      <div style={{
        width: 52, background: "#fafbfc", borderRight: "1px solid #e5e7eb",
        display: "flex", flexDirection: "column", alignItems: "center",
        paddingTop: 8, gap: 2, flexShrink: 0,
      }}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(activeTab === tab.key ? null : tab.key)}
            title={tab.label}
            style={{
              width: 40, height: 40, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: activeTab === tab.key ? "rgba(99,102,241,0.1)" : "transparent",
              color: activeTab === tab.key ? "#6366f1" : "#6b7280",
              border: "none", cursor: "pointer",
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => { if (activeTab !== tab.key) { e.currentTarget.style.background = "#f3f4f6"; e.currentTarget.style.color = "#374151"; } }}
            onMouseLeave={(e) => { if (activeTab !== tab.key) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6b7280"; } }}
          >
            {tab.icon}
          </button>
        ))}
      </div>

      {/* ── Expandable Panel ── */}
      <AnimatePresence initial={false}>
        {activeTab && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
            style={{
              overflow: "hidden", flexShrink: 0,
              borderRight: "1px solid #e5e7eb",
              background: "white",
              display: "flex", flexDirection: "column",
            }}
          >
            <div style={{ width: 240, height: "100%", display: "flex", flexDirection: "column" }}>
              {activeTab === "slides" && <SlidesPanel />}
              {activeTab === "text" && <TextPanel />}
              {activeTab === "media" && <MediaPanel />}
              {activeTab === "shapes" && <ShapesPanel />}
              {activeTab === "code" && <CodePanel />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Slides Panel ──────────────────────────────────

function SlidesPanel() {
  const slides = usePresentationStore((s) => s.presentation.slides);
  const idx = usePresentationStore((s) => s.currentSlideIndex);
  const setCurrent = usePresentationStore((s) => s.setCurrentSlide);
  const addSlide = usePresentationStore((s) => s.addSlide);
  const removeSlide = usePresentationStore((s) => s.removeSlide);
  const dupSlide = usePresentationStore((s) => s.duplicateSlide);

  return (
    <>
      <PanelHeader title="Slaytlar" count={slides.length} />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
        {slides.map((s, i) => (
          <div key={s.id} style={{ position: "relative" }}>
            <SlidePreview slide={s} index={i} isActive={i === idx} onClick={() => setCurrent(i)} />
            {/* Hover actions */}
            <div style={{
              position: "absolute", top: 4, right: 4,
              display: "flex", gap: 2, opacity: 0,
              transition: "opacity 0.12s",
            }}
              className="slide-actions"
            >
              <MiniBtn tip="Kopyala" onClick={() => dupSlide(s.id)}>
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/></svg>
              </MiniBtn>
              {slides.length > 1 && (
                <MiniBtn tip="Sil" onClick={() => removeSlide(s.id)} danger>
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
                </MiniBtn>
              )}
            </div>
          </div>
        ))}
      </div>
      {/* Add slide */}
      <div style={{ padding: "8px 10px", borderTop: "1px solid #f3f4f6" }}>
        <button
          onClick={() => addSlide()}
          style={{
            width: "100%", padding: "9px 0", fontSize: 12, fontWeight: 500,
            color: "#6b7280", background: "transparent",
            border: "1.5px dashed #e5e7eb", borderRadius: 8, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.color = "#6366f1"; e.currentTarget.style.background = "rgba(99,102,241,0.04)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; e.currentTarget.style.background = "transparent"; }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M8 3v10M3 8h10"/></svg>
          Yeni Slayt
        </button>
      </div>
      <style>{`.slide-actions { opacity: 0; } div:hover > .slide-actions { opacity: 1; }`}</style>
    </>
  );
}

// ── Text Panel ──────────────────────────────────

function TextPanel() {
  const slide = useCurrentSlide();
  const addElement = usePresentationStore((s) => s.addElement);

  const addText = (content: TextContent, w: number, h: number) => {
    if (!slide) return;
    addElement(slide.id, "text", content, { x: Math.round((960 - w) / 2), y: Math.round((540 - h) / 2) }, { width: w, height: h });
  };

  const items = [
    { label: "Başlık", desc: "Büyük başlık metni", content: D_HEADING, w: 700, h: 80, preview: "Aa" },
    { label: "Gövde Metin", desc: "Paragraf metni", content: D_BODY, w: 500, h: 160, preview: "Aa" },
    { label: "Alıntı", desc: "İtalik alıntı metni", content: D_QUOTE, w: 600, h: 100, preview: "\"\"" },
  ];

  return (
    <>
      <PanelHeader title="Metin" />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map((item) => (
          <InsertCard
            key={item.label}
            label={item.label}
            desc={item.desc}
            preview={item.preview}
            onClick={() => addText(item.content, item.w, item.h)}
          />
        ))}
      </div>
    </>
  );
}

// ── Media Panel ──────────────────────────────────

function MediaPanel() {
  const slide = useCurrentSlide();
  const addElement = usePresentationStore((s) => s.addElement);

  return (
    <>
      <PanelHeader title="Medya" />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
        <InsertCard
          label="Görsel"
          desc="URL ile görsel ekle"
          preview="🖼"
          onClick={() => slide && addElement(slide.id, "image", D_IMAGE, { x: 290, y: 140 }, { width: 380, height: 260 })}
        />
        <InsertCard
          label="Grafik"
          desc="Veri grafiği ekle"
          preview="📊"
          onClick={() => slide && addElement(slide.id, "chart", D_CHART, { x: 230, y: 120 }, { width: 500, height: 300 })}
        />
        <InsertCard
          label="LaTeX Formül"
          desc="Matematiksel ifade"
          preview="∑"
          onClick={() => slide && addElement(slide.id, "latex", { expression: "E = mc^2", displayMode: true }, { x: 280, y: 220 }, { width: 400, height: 100 })}
        />
      </div>
    </>
  );
}

// ── Shapes Panel ──────────────────────────────────

function ShapesPanel() {
  const slide = useCurrentSlide();
  const addElement = usePresentationStore((s) => s.addElement);

  const shapes = [
    { label: "Dikdörtgen", content: D_RECT, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/></svg> },
    { label: "Daire", content: D_CIRCLE, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/></svg> },
    { label: "Çizgi", content: { shape: "line" as const, fill: "transparent", stroke: "#ffffff", strokeWidth: 2 } as ShapeContent, icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"><line x1="4" y1="20" x2="20" y2="4"/></svg> },
  ];

  return (
    <>
      <PanelHeader title="Şekiller" />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
          {shapes.map((s) => (
            <button
              key={s.label}
              onClick={() => slide && addElement(slide.id, "shape", s.content, { x: 330, y: 170 }, { width: 300, height: 200 })}
              title={s.label}
              style={{
                aspectRatio: "1", borderRadius: 10, border: "1.5px solid #f3f4f6",
                background: "white", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.background = "rgba(99,102,241,0.04)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#f3f4f6"; e.currentTarget.style.background = "white"; }}
            >
              {s.icon}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// ── Code Panel ──────────────────────────────────

const CODE_LANGS = [
  { label: "JavaScript", lang: "javascript", icon: "JS", color: "#f7df1e" },
  { label: "TypeScript", lang: "typescript", icon: "TS", color: "#3178c6" },
  { label: "Python", lang: "python", icon: "PY", color: "#3776ab" },
  { label: "HTML", lang: "html", icon: "</>", color: "#e34f26" },
  { label: "CSS", lang: "css", icon: "CSS", color: "#1572b6" },
  { label: "SQL", lang: "sql", icon: "SQL", color: "#336791" },
  { label: "Rust", lang: "rust", icon: "RS", color: "#ce422b" },
  { label: "Go", lang: "go", icon: "GO", color: "#00add8" },
];

function CodePanel() {
  const slide = useCurrentSlide();
  const addElement = usePresentationStore((s) => s.addElement);

  return (
    <>
      <PanelHeader title="Kod Bloğu" />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {CODE_LANGS.map((c) => (
            <button
              key={c.lang}
              onClick={() => {
                if (!slide) return;
                const content: CodeContent = { ...D_CODE, language: c.lang };
                addElement(slide.id, "code", content, { x: 240, y: 150 }, { width: 480, height: 240 });
              }}
              style={{
                padding: "10px 8px", borderRadius: 8,
                border: "1.5px solid #f3f4f6", background: "white",
                cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.background = `${c.color}08`; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#f3f4f6"; e.currentTarget.style.background = "white"; }}
            >
              <span style={{
                width: 28, height: 28, borderRadius: 6,
                background: `${c.color}15`, color: c.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 9, fontWeight: 800, fontFamily: "monospace",
              }}>{c.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// ── Shared sub-components ──────────────────────────────

function PanelHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div style={{
      padding: "12px 14px", borderBottom: "1px solid #f3f4f6",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexShrink: 0,
    }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{title}</span>
      {count !== undefined && (
        <span style={{
          fontSize: 10, color: "#6366f1", fontWeight: 600,
          background: "rgba(99,102,241,0.08)", padding: "2px 8px", borderRadius: 10,
        }}>{count}</span>
      )}
    </div>
  );
}

function InsertCard({ label, desc, preview, onClick }: {
  label: string; desc: string; preview: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", padding: "10px 12px", borderRadius: 10,
        border: "1.5px solid #f3f4f6", background: "white",
        cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
        textAlign: "left", transition: "all 0.15s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.background = "rgba(99,102,241,0.03)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#f3f4f6"; e.currentTarget.style.background = "white"; }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: "#f8f9fc", border: "1px solid #e5e7eb",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, color: "#6b7280", flexShrink: 0,
      }}>{preview}</div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{label}</div>
        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{desc}</div>
      </div>
    </button>
  );
}

function MiniBtn({ tip, onClick, children, danger }: { tip: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title={tip}
      style={{
        width: 22, height: 22,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(255,255,255,0.9)", backdropFilter: "blur(4px)",
        color: danger ? "#ef4444" : "#6b7280",
        border: "1px solid #e5e7eb", borderRadius: 6, cursor: "pointer",
        transition: "all 0.12s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = danger ? "rgba(239,68,68,0.1)" : "#f3f4f6"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.9)"; }}
    >
      {children}
    </button>
  );
}
