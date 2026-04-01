"use client";

import { useState, useEffect, useRef, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Canvas from "@/components/canvas/Canvas";
import LeftSidebar from "@/components/panels/LeftSidebar";
import Toolbar from "@/components/toolbar/Toolbar";
import PropertyPanel from "@/components/panels/PropertyPanel";
import AIChatPanel from "@/components/panels/AIChatPanel";
import { useKeyboardShortcuts, useAutoSave } from "@/hooks/usePresentation";
import { usePresentationStore, useCurrentSlide } from "@/stores/presentationStore";
import { useSession } from "next-auth/react";
import { generateSlides } from "@/lib/api";
import type { Slide } from "@/types/slide";
import { v4 as uuidv4 } from "uuid";

type Phase = "create" | "generating" | "editor";

interface GenerateParams {
  topic: string;
  count: number;
  style: string;
  layout: string;
  language: string;
  type: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Main Export
// ────────────────────────────────────────────────────────────────────────────

export default function EditorPage() {
  return (
    <Suspense fallback={<EditorLoading />}>
      <EditorInner />
    </Suspense>
  );
}

function EditorLoading() {
  return (
    <div style={{
      height: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#f5f6fa", fontFamily: "var(--font-inter), Inter, system-ui, sans-serif",
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, fontWeight: 700, color: "white",
        }}>S</div>
        <div style={{ fontSize: 14, color: "#9ca3af" }}>Yükleniyor...</div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// EditorInner — Suspense-wrapped (uses useSearchParams)
// ────────────────────────────────────────────────────────────────────────────

function EditorInner() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");

  const [phase, setPhase] = useState<Phase>(() =>
    mode === "blank" ? "editor" : "create"
  );
  const [genParams, setGenParams] = useState<GenerateParams>({
    topic: mode === "paste" ? (searchParams.get("text") ?? "") : "",
    count: 8,
    style: "modern",
    layout: "wide",
    language: "tr",
    type: "sunum",
  });

  const handleGenerate = useCallback((params: GenerateParams) => {
    setGenParams(params);
    setPhase("generating");
  }, []);

  const handleDone = useCallback(() => {
    setPhase("editor");
  }, []);

  return (
    <AnimatePresence mode="wait">
      {phase === "create" && (
        <motion.div key="create" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3 }} style={{ height: "100vh" }}>
          <CreateScreen onGenerate={handleGenerate} initialParams={genParams} />
        </motion.div>
      )}
      {phase === "generating" && (
        <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} style={{ height: "100vh" }}>
          <GeneratingScreen params={genParams} onDone={handleDone} />
        </motion.div>
      )}
      {phase === "editor" && (
        <motion.div key="editor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ height: "100vh" }}>
          <EditorLayout />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// CreateScreen — Modern split-layout creation studio
// ────────────────────────────────────────────────────────────────────────────

const STYLE_OPTIONS = [
  { value: "modern", label: "Modern", desc: "Temiz çizgiler, gradient vurgular", icon: "M" },
  { value: "minimal", label: "Minimal", desc: "Az ama öz, beyaz alan", icon: "m" },
  { value: "bold", label: "Cesur", desc: "Büyük tipografi, güçlü kontrastlar", icon: "B" },
  { value: "elegant", label: "Zarif", desc: "Sofistike tonlar, ince detaylar", icon: "Z" },
  { value: "playful", label: "Canlı", desc: "Renkli, enerjik ve eğlenceli", icon: "C" },
  { value: "corporate", label: "Kurumsal", desc: "Profesyonel ve güvenilir", icon: "K" },
];

const SLIDE_COUNTS = [4, 6, 8, 10, 12, 15];

const LANGUAGE_OPTIONS = [
  { value: "tr", label: "TR", full: "Turkce" },
  { value: "en", label: "EN", full: "English" },
  { value: "de", label: "DE", full: "Deutsch" },
  { value: "fr", label: "FR", full: "Francais" },
  { value: "es", label: "ES", full: "Espanol" },
];

const QUICK_TEMPLATES = [
  { title: "Startup Pitch Deck", desc: "Yatirimci sunumu", prompt: "Startup pitch deck: problem, cozum, pazar, is modeli, ekip", icon: "rocket", color: "#f59e0b" },
  { title: "Proje Raporu", desc: "Durum guncelleme", prompt: "Proje ilerleme raporu: hedefler, tamamlanan isler, sonraki adimlar", icon: "chart", color: "#10b981" },
  { title: "Egitim Materyali", desc: "Ogretici sunum", prompt: "Egitim sunumu: ogrenme hedefleri, temel kavramlar, uygulamalar", icon: "book", color: "#6366f1" },
  { title: "Urun Lansmanı", desc: "Yeni urun tanitimi", prompt: "Urun lansman sunumu: ozellikler, fiyatlandirma, hedef kitle", icon: "spark", color: "#ec4899" },
  { title: "Satıs Sunumu", desc: "Musteri ikna", prompt: "Satis sunumu: deger onerisi, farkliliklar, basari hikayeleri, fiyatlandirma", icon: "target", color: "#8b5cf6" },
  { title: "Haftalık Toplantı", desc: "Team sync", prompt: "Haftalik takim toplantisi: bu hafta yapılanlar, engelller, gelecek hafta plani", icon: "users", color: "#0ea5e9" },
];

const EXAMPLE_PROMPTS_ALL = [
  "Yapay zeka ve gelecegi",
  "Surdurulebilir enerji cozumleri",
  "Girisimcilik ekosistemi 2025",
  "Dijital donusum stratejisi",
  "Iklim degisikligi ve cozumler",
  "Makine ogrenimi temelleri",
  "E-ticaret buyume stratejileri",
  "Saglikta teknoloji devrimleri",
  "Fintech ve blockchain",
  "Uzaktan calisma verimliligi",
  "Liderlik ve motivasyon",
  "Veri analitigi ve karar alma",
];

function CreateScreen({ onGenerate, initialParams }: {
  onGenerate: (p: GenerateParams) => void;
  initialParams: GenerateParams;
}) {
  const [topic, setTopic] = useState(initialParams.topic);
  const [count, setCount] = useState(initialParams.count);
  const [style, setStyle] = useState(initialParams.style);
  const [language, setLanguage] = useState(initialParams.language);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: session } = useSession();

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  function handleSubmit() {
    if (!topic.trim()) {
      textareaRef.current?.focus();
      return;
    }
    onGenerate({ topic: topic.trim(), count, style, layout: "wide", language, type: "sunum" });
  }

  const userName = session?.user?.name?.split(" ")[0] || "kullanici";

  return (
    <div style={{
      height: "100vh", display: "flex",
      fontFamily: "var(--font-inter), Inter, system-ui, sans-serif", overflow: "hidden",
    }}>
      <style>{`
        @keyframes cs-fade-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes cs-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .cs-anim { animation: cs-fade-in 0.5s ease forwards; }
        .cs-anim-d1 { animation: cs-fade-in 0.5s 0.05s ease both; }
        .cs-anim-d2 { animation: cs-fade-in 0.5s 0.1s ease both; }
        .cs-anim-d3 { animation: cs-fade-in 0.5s 0.15s ease both; }
        .cs-anim-d4 { animation: cs-fade-in 0.5s 0.2s ease both; }
        .cs-tpl:hover { transform: translateY(-2px) !important; box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important; border-color: #c7d2fe !important; }
        .cs-style-card:hover { border-color: #a5b4fc !important; background: #f5f3ff !important; }
        .cs-style-active { border-color: #6366f1 !important; background: #eef2ff !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.12) !important; }
        .cs-go:hover:not(:disabled) { box-shadow: 0 8px 32px rgba(99,102,241,0.45) !important; transform: translateY(-1px); }
        .cs-go:active:not(:disabled) { transform: translateY(0); }
        .cs-cnt:hover { border-color: #a5b4fc !important; }
        .cs-cnt-active { border-color: #6366f1 !important; background: #eef2ff !important; color: #6366f1 !important; font-weight: 700 !important; }
        .cs-lang:hover { background: #f5f3ff !important; color: #6366f1 !important; }
        .cs-lang-active { background: #6366f1 !important; color: white !important; }
        .cs-input-wrap:focus-within { border-color: #6366f1 !important; box-shadow: 0 0 0 4px rgba(99,102,241,0.06), 0 8px 32px rgba(0,0,0,0.08) !important; }
        .cs-example:hover { color: #6366f1 !important; background: rgba(99,102,241,0.04) !important; }
      `}</style>

      {/* ── Left Panel: Dark sidebar with templates ── */}
      <div style={{
        width: 320, flexShrink: 0, height: "100%",
        background: "linear-gradient(180deg, #0f0f1a 0%, #1a1a2e 100%)",
        display: "flex", flexDirection: "column",
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}>
        {/* Logo */}
        <div style={{ padding: "18px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <a href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div style={{
              width: 30, height: 30, borderRadius: 9,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 800, color: "white",
            }}>S</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>SunuProje</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>AI Sunum Studyosu</div>
            </div>
          </a>
        </div>

        {/* Quick templates */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 6px", marginBottom: 10 }}>
            Hizli Sablonlar
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {QUICK_TEMPLATES.map((tpl, i) => (
              <button
                key={i}
                className="cs-tpl"
                onClick={() => { setTopic(tpl.prompt); textareaRef.current?.focus(); }}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 14px", borderRadius: 12,
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer", textAlign: "left",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: `${tpl.color}15`, border: `1px solid ${tpl.color}25`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {tpl.icon === "rocket" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/></svg>}
                  {tpl.icon === "chart" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>}
                  {tpl.icon === "book" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>}
                  {tpl.icon === "spark" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>}
                  {tpl.icon === "target" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>}
                  {tpl.icon === "users" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={tpl.color} strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 2 }}>{tpl.title}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{tpl.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "16px 0" }} />

          {/* Quick ideas */}
          <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 6px", marginBottom: 10 }}>
            Ilham Al
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {shuffle(EXAMPLE_PROMPTS_ALL).slice(0, 5).map((ex, i) => (
              <button
                key={i}
                className="cs-example"
                onClick={() => { setTopic(ex); textareaRef.current?.focus(); }}
                style={{
                  padding: "8px 12px", borderRadius: 8, border: "none",
                  background: "transparent", cursor: "pointer", textAlign: "left",
                  fontSize: 12, color: "rgba(255,255,255,0.45)",
                  transition: "all 0.15s",
                  display: "flex", alignItems: "center", gap: 8,
                }}
              >
                <span style={{ fontSize: 8, opacity: 0.5 }}>&#9679;</span>
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom: keyboard shortcut hint */}
        <div style={{
          padding: "14px 20px", borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <kbd style={{
            padding: "2px 6px", borderRadius: 4, fontSize: 10, fontFamily: "monospace",
            background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>Cmd</kbd>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)" }}>+</span>
          <kbd style={{
            padding: "2px 6px", borderRadius: 4, fontSize: 10, fontFamily: "monospace",
            background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>Enter</kbd>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", marginLeft: 4 }}>olustur</span>
        </div>
      </div>

      {/* ── Right Panel: Main creation area ── */}
      <div style={{
        flex: 1, height: "100%", background: "#fafbfe",
        display: "flex", flexDirection: "column", overflow: "hidden",
      }}>
        {/* Top bar */}
        <div style={{
          height: 52, flexShrink: 0,
          borderBottom: "1px solid #e8eaf0",
          background: "rgba(255,255,255,0.8)", backdropFilter: "blur(12px)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 28px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#9ca3af" }}>Yeni Sunum</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Language selector */}
            <div style={{ display: "flex", gap: 2, padding: 2, background: "#f1f5f9", borderRadius: 8 }}>
              {LANGUAGE_OPTIONS.map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLanguage(l.value)}
                  className={language === l.value ? "cs-lang-active" : "cs-lang"}
                  style={{
                    padding: "4px 10px", borderRadius: 6, border: "none",
                    fontSize: 11, fontWeight: 600, cursor: "pointer",
                    background: language === l.value ? "#6366f1" : "transparent",
                    color: language === l.value ? "white" : "#9ca3af",
                    transition: "all 0.12s",
                  }}
                >{l.label}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Main content area - centered */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 40px" }}>
          <div style={{ width: "100%", maxWidth: 640 }}>
            {/* Greeting */}
            <div className="cs-anim" style={{ marginBottom: 36 }}>
              <h1 style={{
                fontSize: 36, fontWeight: 800, letterSpacing: -1,
                color: "#111827", marginBottom: 6, lineHeight: 1.15,
              }}>
                Merhaba{userName !== "kullanici" ? `, ${userName}` : ""}
                <span style={{ display: "inline-block", marginLeft: 4, animation: "cs-float 3s ease-in-out infinite" }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ verticalAlign: "middle" }}>
                    <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" fill="url(#cs-star)" />
                    <defs><linearGradient id="cs-star" x1="3" y1="2" x2="22" y2="22"><stop stopColor="#6366f1"/><stop offset="1" stopColor="#a78bfa"/></linearGradient></defs>
                  </svg>
                </span>
              </h1>
              <p style={{ fontSize: 16, color: "#6b7280", lineHeight: 1.5, fontWeight: 400 }}>
                AI destekli sunumunuzu olusturalim. Konunuzu asagiya yazin.
              </p>
            </div>

            {/* Main input */}
            <div className="cs-anim-d1 cs-input-wrap" style={{
              background: "white", borderRadius: 16,
              border: "1.5px solid #e2e6f0",
              boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
              transition: "all 0.2s ease",
              marginBottom: 20,
            }}>
              <textarea
                ref={textareaRef}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(); }}
                placeholder="Sunumunuzun konusunu yazin... &#10;&#10;Ornegin: 'Yapay zekanin is dunyasina etkileri hakkinda bir sunum hazirlayalim. Hedef kitle yoneticiler olsun.'"
                rows={4}
                style={{
                  width: "100%", border: "none", outline: "none", resize: "none",
                  padding: "20px 22px 12px", fontSize: 15, color: "#111827",
                  background: "transparent", fontFamily: "inherit",
                  lineHeight: 1.65,
                }}
              />

              {/* Bottom bar inside input */}
              <div style={{
                padding: "10px 16px", borderTop: "1px solid #f1f5f9",
                display: "flex", alignItems: "center", justifyContent: "space-between",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {/* Slide count pills */}
                  {SLIDE_COUNTS.map((n) => (
                    <button
                      key={n}
                      onClick={() => setCount(n)}
                      className={count === n ? "cs-cnt-active" : ""}
                      style={{
                        padding: "4px 10px", borderRadius: 7,
                        border: count === n ? "1.5px solid #6366f1" : "1px solid #e5e7eb",
                        background: count === n ? "#eef2ff" : "transparent",
                        fontSize: 11, fontWeight: count === n ? 700 : 500,
                        color: count === n ? "#6366f1" : "#9ca3af",
                        cursor: "pointer", transition: "all 0.12s",
                      }}
                    >{n}</button>
                  ))}
                  <span style={{ fontSize: 10, color: "#d1d5db", marginLeft: 2 }}>slayt</span>
                </div>

                {/* Generate button */}
                <button
                  className="cs-go"
                  onClick={handleSubmit}
                  disabled={!topic.trim()}
                  style={{
                    padding: "8px 24px", borderRadius: 10,
                    background: topic.trim() ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "#e5e7eb",
                    color: topic.trim() ? "white" : "#9ca3af",
                    fontSize: 13, fontWeight: 700, border: "none",
                    cursor: topic.trim() ? "pointer" : "not-allowed",
                    boxShadow: topic.trim() ? "0 4px 16px rgba(99,102,241,0.3)" : "none",
                    display: "flex", alignItems: "center", gap: 8,
                    transition: "all 0.2s",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
                  Olustur
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
                </button>
              </div>
            </div>

            {/* Advanced settings toggle */}
            <div className="cs-anim-d2">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "6px 0", border: "none", background: "transparent",
                  fontSize: 12, color: "#9ca3af", cursor: "pointer",
                  transition: "color 0.15s", fontWeight: 500, marginBottom: 16,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#6366f1"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "#9ca3af"; }}
              >
                <svg
                  width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                  style={{ transition: "transform 0.2s", transform: showAdvanced ? "rotate(90deg)" : "rotate(0)" }}
                ><path d="M4 2l4 4-4 4"/></svg>
                Tasarim Ayarlari
              </button>

              {/* Style grid */}
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div style={{
                      display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8,
                      marginBottom: 20,
                    }}>
                      {STYLE_OPTIONS.map((s) => (
                        <button
                          key={s.value}
                          onClick={() => setStyle(s.value)}
                          className={`cs-style-card ${style === s.value ? "cs-style-active" : ""}`}
                          style={{
                            padding: "14px 12px", borderRadius: 12,
                            border: style === s.value ? "1.5px solid #6366f1" : "1.5px solid #e5e7eb",
                            background: style === s.value ? "#eef2ff" : "white",
                            cursor: "pointer", textAlign: "left",
                            transition: "all 0.15s",
                          }}
                        >
                          <div style={{
                            width: 28, height: 28, borderRadius: 8, marginBottom: 8,
                            background: style === s.value ? "rgba(99,102,241,0.12)" : "#f8f9fc",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 13, fontWeight: 800,
                            color: style === s.value ? "#6366f1" : "#9ca3af",
                          }}>{s.icon}</div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: style === s.value ? "#4338ca" : "#374151", marginBottom: 2 }}>{s.label}</div>
                          <div style={{ fontSize: 10, color: style === s.value ? "#6366f1" : "#9ca3af", lineHeight: 1.4 }}>{s.desc}</div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Info cards */}
            <div className="cs-anim-d3" style={{
              display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10,
              marginTop: 8,
            }}>
              {[
                { num: "10sn", label: "Ortalama olusturma", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> },
                { num: "AI", label: "Akilli icerik", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg> },
                { num: "100%", label: "Duzenlenebilir", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> },
              ].map((card, i) => (
                <div key={i} style={{
                  padding: "16px 14px", borderRadius: 12,
                  background: "white", border: "1px solid #eef0f6",
                  textAlign: "center",
                }}>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>{card.icon}</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginBottom: 2 }}>{card.num}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500 }}>{card.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// GeneratingScreen — live streaming animation
// ────────────────────────────────────────────────────────────────────────────

function GeneratingScreen({ params, onDone }: { params: GenerateParams; onDone: () => void }) {
  const setGeneratedSlides = usePresentationStore((s) => s.setGeneratedSlides);
  const updateTitle = usePresentationStore((s) => s.updateTitle);

  const [status, setStatus] = useState<"loading" | "streaming" | "done">("loading");
  const [streamedSlides, setStreamedSlides] = useState<Slide[]>([]);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Konu analiz ediliyor...");
  const [error, setError] = useState<string | null>(null);
  const doneRef = useRef(false);

  const STATUS_MESSAGES = [
    "Konu analiz ediliyor...",
    "İçerik yapısı oluşturuluyor...",
    "Slayt düzeni hazırlanıyor...",
    "Metinler yazılıyor...",
    "Görseller ayarlanıyor...",
    "Son rötuşlar yapılıyor...",
  ];

  useEffect(() => {
    if (doneRef.current) return;
    doneRef.current = true;

    let msgIdx = 0;
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % STATUS_MESSAGES.length;
      setStatusText(STATUS_MESSAGES[msgIdx]);
    }, 1400);

    // Fake progress animation during loading
    let prog = 0;
    const progressInterval = setInterval(() => {
      prog = Math.min(prog + Math.random() * 4, 85);
      setProgress(prog);
    }, 200);

    async function run() {
      let slides: Slide[] = [];
      try {
        const result = await generateSlides({
          prompt: params.topic,
          slideCount: params.count,
          style: params.style,
        });
        slides = result.slides;
        updateTitle(params.topic);
        setGeneratedSlides(result.slides, result.sourceNodes);
      } catch {
        // Backend unavailable — generate mock slides for demo
        slides = generateMockSlides(params.topic, params.count);
        updateTitle(params.topic);
        setGeneratedSlides(slides, []);
      }

      clearInterval(msgInterval);
      clearInterval(progressInterval);
      setProgress(100);
      setStatusText("Oluşturuldu!");

      // Short pause then start streaming
      await delay(400);
      setStatus("streaming");
      setStreamedSlides([]);

      // Reveal slides one by one
      for (let i = 0; i < slides.length; i++) {
        await delay(i === 0 ? 100 : 600);
        setStreamedSlides((prev) => [...prev, slides[i]]);
      }

      // All done
      await delay(1000);
      setStatus("done");
    }

    run().catch(() => setError("Bir hata oluştu."));

    return () => {
      clearInterval(msgInterval);
      clearInterval(progressInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f6fa" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#dc2626", marginBottom: 16 }}>{error}</p>
          <button onClick={onDone} style={{ padding: "10px 24px", borderRadius: 10, background: "#6366f1", color: "white", border: "none", cursor: "pointer" }}>
            Editöre Git
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      height: "100vh", background: "#f5f6fa", display: "flex", flexDirection: "column",
      fontFamily: "var(--font-inter), Inter, system-ui, sans-serif", overflow: "hidden",
    }}>
      <style>{`
        @keyframes pulse-ring { 0%,100% { opacity: 0.6; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }
        @keyframes slide-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes text-blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>

      {/* Top bar */}
      <div style={{
        height: 52, borderBottom: "1px solid #e2e6f0",
        background: "rgba(255,255,255,0.9)", backdropFilter: "blur(12px)",
        display: "flex", alignItems: "center", padding: "0 24px", gap: 16,
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 700, color: "white",
          }}>S</div>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>SunuProje</span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Progress bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 140, height: 4, background: "#e2e6f0", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2,
              background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
              width: `${progress}%`, transition: "width 0.3s ease",
            }} />
          </div>
          <span style={{ fontSize: 11, color: "#9ca3af", fontVariantNumeric: "tabular-nums" }}>{Math.round(progress)}%</span>
        </div>

        {status === "done" && (
          <button
            onClick={onDone}
            style={{
              padding: "6px 18px", borderRadius: 8,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "white", fontSize: 13, fontWeight: 600, border: "none",
              cursor: "pointer", boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
            }}
          >
            Düzenlemeye Başla →
          </button>
        )}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "32px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>

          {/* Status header */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            {status === "loading" && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.12))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: "pulse-ring 2s ease-in-out infinite",
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#6366f1"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
                </div>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginBottom: 6 }}>
                    AI Sunum Oluşturuyor
                  </h2>
                  <p style={{ fontSize: 14, color: "#9ca3af" }}>
                    {statusText}
                    <span style={{ display: "inline-block", animation: "text-blink 1s step-end infinite" }}>|</span>
                  </p>
                </div>

                {/* Skeleton cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, width: "100%", marginTop: 8 }}>
                  {Array.from({ length: params.count }).map((_, i) => (
                    <SkeletonCard key={i} delay={i * 80} />
                  ))}
                </div>
              </div>
            )}

            {(status === "streaming" || status === "done") && (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 20 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: "50%",
                    background: "rgba(5,150,105,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="#059669"><path d="M1 6l3.5 3.5L11 2.5"/></svg>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#059669" }}>
                    {status === "done" ? `${streamedSlides.length} slayt oluşturuldu` : `Slaytlar oluşturuluyor... (${streamedSlides.length}/${params.count})`}
                  </span>
                </div>

                {/* Slide grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                  {streamedSlides.map((slide, i) => (
                    <SlidePreviewCard key={slide.id} slide={slide} index={i} />
                  ))}
                  {/* Remaining skeleton slots */}
                  {status === "streaming" && Array.from({ length: Math.max(0, params.count - streamedSlides.length) }).map((_, i) => (
                    <SkeletonCard key={`skel-${i}`} delay={0} faint />
                  ))}
                </div>

                {status === "done" && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    style={{ marginTop: 32, textAlign: "center" }}
                  >
                    <button
                      onClick={onDone}
                      style={{
                        padding: "14px 40px", borderRadius: 13,
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        color: "white", fontSize: 16, fontWeight: 700, border: "none",
                        cursor: "pointer", boxShadow: "0 6px 24px rgba(99,102,241,0.35)",
                        display: "inline-flex", alignItems: "center", gap: 10,
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 10px 32px rgba(99,102,241,0.45)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 6px 24px rgba(99,102,241,0.35)"; e.currentTarget.style.transform = "translateY(0)"; }}
                    >
                      Sunumu Düzenle
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 9h12M9 3l6 6-6 6"/></svg>
                    </button>
                    <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 12 }}>
                      Tüm slaytları düzenleyebilir, ekleyebilir veya kaldırabilirsiniz
                    </p>
                  </motion.div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// SkeletonCard
// ────────────────────────────────────────────────────────────────────────────

function SkeletonCard({ delay, faint }: { delay: number; faint?: boolean }) {
  return (
    <div style={{
      aspectRatio: "16/9", borderRadius: 10,
      background: faint ? "#f8f9fc" : "#eef0f6",
      border: "1px solid #e2e6f0",
      padding: 14, overflow: "hidden",
      opacity: faint ? 0.4 : 1,
      animation: `skeleton-shimmer 1.6s ease-in-out ${delay}ms infinite`,
    }}>
      <style>{`@keyframes skeleton-shimmer { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }`}</style>
      <div style={{ height: 10, width: "60%", background: "#dde0e8", borderRadius: 4, marginBottom: 8 }} />
      <div style={{ height: 7, width: "90%", background: "#e8eaf0", borderRadius: 4, marginBottom: 5 }} />
      <div style={{ height: 7, width: "75%", background: "#e8eaf0", borderRadius: 4, marginBottom: 5 }} />
      <div style={{ height: 7, width: "80%", background: "#e8eaf0", borderRadius: 4 }} />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// SlidePreviewCard — streams text char-by-char, Gamma style
// ────────────────────────────────────────────────────────────────────────────

function SlidePreviewCard({ slide, index }: { slide: Slide; index: number }) {
  const allText = extractTextFromSlide(slide);
  const [shownChars, setShownChars] = useState(0);
  const displayedText = allText.slice(0, shownChars);

  useEffect(() => {
    if (!allText) return;
    let i = 0;
    const interval = setInterval(() => {
      i += Math.ceil(Math.random() * 3 + 1);
      if (i >= allText.length) {
        setShownChars(allText.length);
        clearInterval(interval);
        return;
      }
      setShownChars(i);
    }, 18);
    return () => clearInterval(interval);
  }, [allText]);

  const bgColor = slide.background?.type === "solid" ? (slide.background.value ?? "#1a1a2e") : "#1a1a2e";
  const isDark = isDarkColor(bgColor);
  const textColor = isDark ? "rgba(255,255,255,0.9)" : "#111827";
  const subColor = isDark ? "rgba(255,255,255,0.55)" : "#6b7280";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{
        aspectRatio: "16/9", borderRadius: 10,
        background: bgColor,
        border: "1px solid rgba(0,0,0,0.08)",
        padding: 14, overflow: "hidden",
        boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
        position: "relative",
        cursor: "default",
      }}
    >
      {/* Slide number */}
      <div style={{
        position: "absolute", top: 8, right: 8,
        fontSize: 9, color: isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)",
        fontVariantNumeric: "tabular-nums",
      }}>
        {index + 1}
      </div>

      {/* Streaming text */}
      <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
        {allText ? (
          <>
            <div style={{ fontSize: 9, fontWeight: 700, color: textColor, lineHeight: 1.3 }}>
              {displayedText.slice(0, 40)}
              {shownChars < 40 && shownChars > 0 && (
                <span style={{ opacity: 0.8, animation: "text-blink 0.6s step-end infinite" }}>|</span>
              )}
            </div>
            {shownChars > 40 && (
              <div style={{ fontSize: 7, color: subColor, lineHeight: 1.5 }}>
                {displayedText.slice(40, 140)}
                {shownChars < allText.length && shownChars > 40 && (
                  <span style={{ opacity: 0.8, animation: "text-blink 0.6s step-end infinite" }}>|</span>
                )}
              </div>
            )}
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <div style={{ height: 8, width: "60%", background: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)", borderRadius: 3 }} />
            <div style={{ height: 5, width: "85%", background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", borderRadius: 3 }} />
            <div style={{ height: 5, width: "70%", background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", borderRadius: 3 }} />
          </div>
        )}
      </div>

      {/* Gradient overlay bottom */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "30%",
        background: `linear-gradient(to top, ${bgColor}, transparent)`,
        borderRadius: "0 0 10px 10px",
      }} />
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// EditorLayout — full editor UI
// ────────────────────────────────────────────────────────────────────────────

function EditorLayout() {
  useKeyboardShortcuts();
  useAutoSave();
  const showSettings = usePresentationStore((s) => s.showEditorSettings);
  const setShowSettings = usePresentationStore((s) => s.setShowEditorSettings);
  const aiChatOpen = usePresentationStore((s) => s.aiChatOpen);
  const setAiChatOpen = usePresentationStore((s) => s.setAiChatOpen);
  const zoom = usePresentationStore((s) => s.zoom);
  const setZoom = usePresentationStore((s) => s.setZoom);
  const slide = useCurrentSlide();
  const currentIdx = usePresentationStore((s) => s.currentSlideIndex);
  const totalSlides = usePresentationStore((s) => s.presentation.slides.length);

  const slideInfo = slide ? `Slayt ${currentIdx + 1} / ${totalSlides}` : "";
  const elementCount = slide ? slide.elements.length : 0;

  return (
    <div style={{
      height: "100vh", display: "flex", flexDirection: "column",
      background: "#f0f1f5", overflow: "hidden",
      fontFamily: "var(--font-inter), Inter, system-ui, -apple-system, sans-serif",
      position: "relative",
    }}>
      {/* Toolbar */}
      <div style={{ position: "relative", zIndex: 10 }}>
        <Toolbar />
      </div>

      {/* Main Area */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative", zIndex: 1 }}>
        {/* Left: Icon rail + panels (slides/tools) */}
        <LeftSidebar />

        {/* Center: Canvas + Status bar */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
          <div style={{ flex: 1, overflow: "hidden" }}>
            <Canvas />
          </div>

          {/* Bottom Status Bar */}
          <div style={{
            height: 34, flexShrink: 0,
            background: "white",
            borderTop: "1px solid #e5e7eb",
            display: "flex", alignItems: "center",
            padding: "0 14px", gap: 6,
            userSelect: "none",
          }}>
            <span style={{ fontSize: 11, color: "#374151", fontWeight: 500 }}>{slideInfo}</span>
            <span style={{ fontSize: 10, color: "#d1d5db" }}>·</span>
            <span style={{ fontSize: 11, color: "#9ca3af" }}>{elementCount} element</span>

            <div style={{ flex: 1 }} />

            {/* Zoom controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
              <StatusBtn onClick={() => setZoom(Math.max(0.25, Math.round((zoom - 0.1) * 10) / 10))}>
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 8h8"/></svg>
              </StatusBtn>
              <button
                onClick={() => setZoom(1)}
                style={{
                  fontSize: 11, color: "#374151", width: 42, textAlign: "center",
                  fontFamily: "monospace", fontVariantNumeric: "tabular-nums",
                  background: "transparent", border: "none", cursor: "pointer", padding: "3px 0",
                  borderRadius: 6, transition: "all 0.12s", fontWeight: 500,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                {Math.round(zoom * 100)}%
              </button>
              <StatusBtn onClick={() => setZoom(Math.min(2, Math.round((zoom + 0.1) * 10) / 10))}>
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 4v8M4 8h8"/></svg>
              </StatusBtn>
            </div>

            <div style={{ width: 1, height: 16, background: "#e5e7eb", margin: "0 6px" }} />

            {/* AI toggle */}
            <button
              onClick={() => setAiChatOpen(!aiChatOpen)}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "4px 12px", borderRadius: 6,
                background: aiChatOpen ? "linear-gradient(135deg, #6366f1, #7c3aed)" : "transparent",
                border: aiChatOpen ? "none" : "1px solid #e5e7eb",
                color: aiChatOpen ? "white" : "#6b7280",
                fontSize: 11, fontWeight: 600, cursor: "pointer",
                transition: "all 0.15s",
                boxShadow: aiChatOpen ? "0 2px 8px rgba(99,102,241,0.25)" : "none",
              }}
              onMouseEnter={(e) => { if (!aiChatOpen) { e.currentTarget.style.color = "#111827"; e.currentTarget.style.background = "#f3f4f6"; } }}
              onMouseLeave={(e) => { if (!aiChatOpen) { e.currentTarget.style.color = "#6b7280"; e.currentTarget.style.background = "transparent"; } }}
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
              AI
            </button>
          </div>
        </div>

        {/* Right: PropertyPanel (fixed sidebar) */}
        <PropertyPanel />

        {/* Right: AI Chat Panel (collapsible) */}
        <AnimatePresence initial={false}>
          {aiChatOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              style={{
                overflow: "hidden", flexShrink: 0,
                borderLeft: "1px solid #e5e7eb",
                background: "white",
                display: "flex", flexDirection: "column",
              }}
            >
              <div style={{ width: 360, height: "100%", display: "flex", flexDirection: "column" }}>
                <AIChatPanel />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Settings overlay */}
      <AnimatePresence>
        {showSettings && <EditorSettingsPanel onClose={() => setShowSettings(false)} />}
      </AnimatePresence>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function delay(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

function extractTextFromSlide(slide: Slide): string {
  const parts: string[] = [];
  for (const el of slide.elements) {
    if (el.type === "text") {
      const c = el.content as { text?: string };
      if (c.text) parts.push(c.text);
    }
  }
  return parts.join(" ");
}

function isDarkColor(color: string): boolean {
  if (!color.startsWith("#")) return true;
  const hex = color.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

const SLIDE_TITLES = [
  "Giriş ve Genel Bakış",
  "Mevcut Durum Analizi",
  "Temel Sorunlar",
  "Çözüm Yaklaşımı",
  "Uygulama Adımları",
  "Veri ve Kanıtlar",
  "Başarı Hikayeleri",
  "Yol Haritası",
  "Beklenen Sonuçlar",
  "Risk Analizi",
  "Maliyet ve Fayda",
  "Ekip ve Kaynaklar",
  "Sonuç",
  "Öneriler",
  "Soru & Cevap",
];

const SLIDE_CONTENTS = [
  "Bu sunum, konuyu derinlemesine ele alarak temel kavramları ve uygulamaları açıklamaktadır.",
  "Mevcut durum incelendiğinde, sektörde önemli fırsatlar ve gelişim alanları dikkat çekmektedir.",
  "Karşılaşılan başlıca zorluklar belirlenmiş olup çözüm için sistematik bir yaklaşım benimsenmiştir.",
  "Kapsamlı araştırma ve analizler sonucunda etkili bir çözüm stratejisi geliştirilmiştir.",
  "Uygulama süreci aşamalı olarak planlanmış ve her adım için kaynaklar belirlenmiştir.",
  "Veriler, önerilen yaklaşımın etkinliğini ve potansiyel etkisini güçlü biçimde desteklemektedir.",
];

const BG_COLORS = ["#1a1a2e", "#0f172a", "#111827", "#1e1b4b", "#0c1445", "#1a202c"];

function generateMockSlides(topic: string, count: number): Slide[] {
  return Array.from({ length: count }, (_, i) => ({
    id: uuidv4(),
    order: i,
    notes: "",
    importanceScore: 1,
    background: { type: "solid" as const, value: BG_COLORS[i % BG_COLORS.length] },
    elements: [
      {
        id: uuidv4(),
        type: "text" as const,
        position: { x: 60, y: 80 },
        size: { width: 840, height: 80 },
        rotation: 0,
        opacity: 1,
        zIndex: 1,
        locked: false,
        sourceNodeIds: [],
        confidenceLevel: "high" as const,
        content: {
          text: i === 0 ? topic : (SLIDE_TITLES[i % SLIDE_TITLES.length] ?? `Bölüm ${i + 1}`),
          fontSize: i === 0 ? 36 : 28,
          fontFamily: "system-ui, sans-serif",
          fontWeight: "bold" as const,
          fontStyle: "normal" as const,
          textAlign: "left" as const,
          color: "#ffffff",
          lineHeight: 1.3,
        },
      },
      {
        id: uuidv4(),
        type: "text" as const,
        position: { x: 60, y: 180 },
        size: { width: 840, height: 200 },
        rotation: 0,
        opacity: 1,
        zIndex: 2,
        locked: false,
        sourceNodeIds: [],
        confidenceLevel: "medium" as const,
        content: {
          text: SLIDE_CONTENTS[i % SLIDE_CONTENTS.length] ?? "",
          fontSize: 18,
          fontFamily: "system-ui, sans-serif",
          fontWeight: "normal" as const,
          fontStyle: "normal" as const,
          textAlign: "left" as const,
          color: "rgba(255,255,255,0.7)",
          lineHeight: 1.6,
        },
      },
    ],
  }));
}

// ────────────────────────────────────────────────────────────────────────────
// StatusBtn
// ────────────────────────────────────────────────────────────────────────────

function StatusBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center",
        background: "transparent", border: "none", borderRadius: 4, cursor: "pointer",
        color: "#9ca3af", transition: "all 0.12s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = "#374151"; e.currentTarget.style.background = "#f0f1f5"; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = "#9ca3af"; e.currentTarget.style.background = "transparent"; }}
    >
      {children}
    </button>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// EditorSettingsPanel
// ────────────────────────────────────────────────────────────────────────────

function EditorSettingsPanel({ onClose }: { onClose: () => void }) {
  const { data: session } = useSession();
  const userName = session?.user?.name ?? "Kullanıcı";
  const userEmail = session?.user?.email ?? "";
  const [activeSection, setActiveSection] = useState<"profil" | "gorunum" | "bildirim" | "hakkinda">("profil");

  const sections = [
    { key: "profil" as const, label: "Profil", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
    { key: "gorunum" as const, label: "Görünüm", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg> },
    { key: "bildirim" as const, label: "Bildirimler", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
    { key: "hakkinda" as const, label: "Hakkında", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg> },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 620, maxHeight: "80vh",
          background: "white",
          border: "1px solid #e2e6f0", borderRadius: 18,
          boxShadow: "0 16px 48px rgba(0,0,0,0.12)",
          display: "flex", overflow: "hidden",
        }}
      >
        {/* Sidebar */}
        <div style={{
          width: 180, padding: "20px 8px", borderRight: "1px solid #e2e6f0",
          display: "flex", flexDirection: "column", gap: 2, flexShrink: 0,
          background: "#f8f9fc",
        }}>
          <div style={{ padding: "0 12px 16px", fontSize: 14, fontWeight: 600, color: "#111827" }}>Ayarlar</div>
          {sections.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 12px", borderRadius: 8, border: "none",
                background: activeSection === s.key ? "white" : "transparent",
                color: activeSection === s.key ? "#111827" : "#6b7280",
                fontSize: 13, fontWeight: 500, cursor: "pointer",
                textAlign: "left", width: "100%",
                transition: "all 0.12s",
                boxShadow: activeSection === s.key ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              }}
              onMouseEnter={(e) => { if (activeSection !== s.key) e.currentTarget.style.background = "#f0f1f5"; }}
              onMouseLeave={(e) => { if (activeSection !== s.key) e.currentTarget.style.background = "transparent"; }}
            >
              {s.icon}
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <button
              onClick={onClose}
              style={{
                width: 28, height: 28, borderRadius: 7, border: "none",
                background: "#f0f1f5", color: "#9ca3af",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#e2e6f0"; e.currentTarget.style.color = "#374151"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#f0f1f5"; e.currentTarget.style.color = "#9ca3af"; }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
            </button>
          </div>

          {activeSection === "profil" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#111827", margin: 0 }}>Profil</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, fontWeight: 700, color: "white",
                }}>
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>{userName}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{userEmail}</div>
                </div>
              </div>
              <SettingsField label="Ad Soyad" value={userName} />
              <SettingsField label="E-posta" value={userEmail} />
              <SettingsField label="Plan" value="Ücretsiz" badge />
            </div>
          )}

          {activeSection === "gorunum" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#111827", margin: 0 }}>Görünüm</h3>
              <SettingsToggle label="Açık Tema" desc="Açık mod kullan" defaultOn />
              <SettingsToggle label="Azaltılmış Hareket" desc="Animasyonları minimuma indir" />
              <SettingsToggle label="Kompakt Görüntü" desc="Daha yoğun bir düzende göster" />
            </div>
          )}

          {activeSection === "bildirim" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#111827", margin: 0 }}>Bildirimler</h3>
              <SettingsToggle label="E-posta Bildirimleri" desc="Önemli güncellemeler için e-posta al" defaultOn />
              <SettingsToggle label="Tarayıcı Bildirimleri" desc="Masaüstü bildirimlerini etkinleştir" />
              <SettingsToggle label="Pazarlama E-postaları" desc="Yenilikler ve kampanyalardan haberdar ol" />
            </div>
          )}

          {activeSection === "hakkinda" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#111827", margin: 0 }}>Hakkında</h3>
              <div style={{ padding: 16, background: "#f8f9fc", borderRadius: 12, border: "1px solid #e2e6f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9,
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, color: "white",
                  }}>S</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>SunuProje</div>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>Sürüm 1.0.0</div>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>
                  AI destekli sunum oluşturma platformu. Kaynaklarınızı yükleyin, yapay zeka ile profesyonel sunumlar hazırlayın.
                </p>
              </div>
              <div style={{ fontSize: 11, color: "#9ca3af", textAlign: "center" }}>
                © 2026 SunuProje. Tüm hakları saklıdır.
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function SettingsField({ label, value, badge }: { label: string; value: string; badge?: boolean }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, color: "#6b7280", fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</label>
      {badge ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, color: "#374151" }}>{value}</span>
          <span style={{
            padding: "2px 8px", borderRadius: 5, fontSize: 10, fontWeight: 600,
            background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)",
            color: "#6366f1",
          }}>Ücretsiz</span>
        </div>
      ) : (
        <div style={{
          padding: "8px 12px", borderRadius: 8,
          background: "#f8f9fc", border: "1px solid #e2e6f0",
          fontSize: 14, color: "#374151",
        }}>{value}</div>
      )}
    </div>
  );
}

function SettingsToggle({ label, desc, defaultOn }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn ?? false);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, color: "#374151" }}>{label}</div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{desc}</div>
      </div>
      <button
        onClick={() => setOn(!on)}
        style={{
          width: 40, height: 22, borderRadius: 11, border: "none",
          background: on ? "#6366f1" : "#e2e6f0",
          cursor: "pointer", position: "relative", flexShrink: 0,
          transition: "background 0.2s",
        }}
      >
        <div style={{
          width: 16, height: 16, borderRadius: "50%",
          background: "white",
          position: "absolute", top: 3,
          left: on ? 21 : 3,
          transition: "all 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
        }} />
      </button>
    </div>
  );
}
