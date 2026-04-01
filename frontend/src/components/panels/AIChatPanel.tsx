"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCurrentSlide, usePresentationStore } from "@/stores/presentationStore";
import { generateSlides } from "@/lib/api";
import type { Slide, SourceNode } from "@/types/slide";

// ── Types ────────────────────────────────────────────────────────────────────

type MessageRole = "user" | "assistant" | "system";

interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  /** When the AI generated slides, store them here for preview/apply */
  generatedSlides?: Slide[];
  sourceNodes?: SourceNode[];
  isGenerating?: boolean;
  slideCount?: number;
}

// ── Constants ────────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const SUGGESTIONS = [
  { text: "5 slaytlık sunum üret", icon: "✦", isGenerate: true },
  { text: "Başlık öner", icon: "◫", isGenerate: false },
  { text: "İçerik yapısı oluştur", icon: "◉", isGenerate: false },
  { text: "Tasarım önerileri ver", icon: "◨", isGenerate: false },
];

const STYLES = [
  { value: "profesyonel", label: "Profesyonel" },
  { value: "akademik", label: "Akademik" },
  { value: "yaratici", label: "Yaratici" },
  { value: "minimal", label: "Minimal" },
];

const PAGE_COUNTS = [3, 5, 7, 10, 15];

/**
 * Detects if a user message intends to generate slides.
 * Matches Turkish patterns like "sunum üret", "5 slayt oluştur", "X hakkında sunum yap" etc.
 */
function detectGenerateIntent(text: string): boolean {
  const lower = text.toLowerCase().trim();
  const generateVerbs = ["üret", "oluştur", "yap", "hazırla", "oluşturabilir misin", "yapabilir misin", "hazırlayabilir misin"];
  const presentationNouns = ["sunum", "slayt", "prezantasyon", "presentation", "slide"];
  // Check for generation verbs + presentation nouns
  const hasVerb = generateVerbs.some((v) => lower.includes(v));
  const hasNoun = presentationNouns.some((n) => lower.includes(n));
  if (hasVerb && hasNoun) return true;
  // Direct patterns
  if (/\d+\s*(slayt|slide)/i.test(lower) && hasVerb) return true;
  if (/sunum\s*(üret|oluştur|yap|hazırla)/i.test(lower)) return true;
  if (/(üret|oluştur|yap|hazırla)\s*(bana\s+)?(bir\s+)?(sunum|slayt)/i.test(lower)) return true;
  return false;
}

/**
 * Extracts slide count from message, e.g. "7 slayt" → 7
 */
function extractSlideCount(text: string, fallback: number): number {
  const m = text.match(/(\d+)\s*(slayt|slide)/i);
  if (m) return Math.min(20, Math.max(1, parseInt(m[1]!, 10)));
  return fallback;
}

// ── Markdown renderer (bold + headings) ─────────────────────────────────────

function renderContent(text: string) {
  const lines = text.split("\n");
  return lines.map((line, li) => {
    if (line.startsWith("## ")) {
      return <div key={li} style={{ fontWeight: 700, color: "#111827", fontSize: 13, marginTop: 6, marginBottom: 2 }}>{line.slice(3)}</div>;
    }
    if (line.startsWith("# ")) {
      return <div key={li} style={{ fontWeight: 700, color: "#111827", fontSize: 14, marginTop: 8, marginBottom: 2 }}>{line.slice(2)}</div>;
    }
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const rendered = parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} style={{ color: "#111827", fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
    return <div key={li} style={{ minHeight: line === "" ? 6 : undefined }}>{rendered}</div>;
  });
}

// ── Slide apply card ─────────────────────────────────────────────────────────

function SlideApplyCard({ msg, onApply }: { msg: Message; onApply: (slides: Slide[], nodes: SourceNode[]) => void }) {
  const [applied, setApplied] = useState(false);
  if (!msg.generatedSlides) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.04))",
        border: "1px solid rgba(99,102,241,0.15)",
        borderRadius: 10,
        padding: "10px 12px",
        marginTop: 6,
        display: "flex", flexDirection: "column", gap: 8,
      }}
    >
      {/* Slide thumbnails */}
      <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 2 }}>
        {msg.generatedSlides.slice(0, 5).map((sl, i) => {
          const bg = sl.background?.value ?? "#1a1a2e";
          const firstText = sl.elements.find((e) => e.type === "text");
          const label = (firstText?.content as { text?: string } | undefined)?.text?.slice(0, 18) ?? `Slayt ${i + 1}`;
          return (
            <div key={sl.id} style={{
              flexShrink: 0, width: 60, height: 34,
              background: bg, borderRadius: 5,
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: 4, overflow: "hidden",
            }}>
              <span style={{ fontSize: 7, color: "rgba(255,255,255,0.7)", textAlign: "center", lineHeight: 1.3, wordBreak: "break-word" }}>{label}</span>
            </div>
          );
        })}
        {msg.generatedSlides.length > 5 && (
          <div style={{ flexShrink: 0, width: 60, height: 34, background: "rgba(99,102,241,0.08)", borderRadius: 5, border: "1px solid rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 10, color: "#6366f1", fontWeight: 600 }}>+{msg.generatedSlides.length - 5}</span>
          </div>
        )}
      </div>

      {/* Apply button */}
      {!applied ? (
        <button
          onClick={() => {
            if (msg.generatedSlides && msg.sourceNodes !== undefined) {
              onApply(msg.generatedSlides, msg.sourceNodes);
              setApplied(true);
            }
          }}
          style={{
            padding: "7px 14px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none", borderRadius: 8,
            color: "white", fontSize: 11, fontWeight: 600,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            boxShadow: "0 2px 10px rgba(99,102,241,0.25)",
            transition: "opacity 0.15s",
            width: "100%",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
        >
          <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
          {msg.slideCount} slaytı sunuma uygula
        </button>
      ) : (
        <div style={{
          padding: "7px 14px",
          background: "rgba(16,185,129,0.08)",
          border: "1px solid rgba(16,185,129,0.2)",
          borderRadius: 8,
          color: "#10b981", fontSize: 11, fontWeight: 600,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 4l-8 8L2 8.5"/></svg>
          Slaytlar uygulandı!
        </div>
      )}
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AIChatPanel() {
  const slide = useCurrentSlide();
  const focusChatInput = usePresentationStore((s) => s.focusChatInput);
  const setFocusChatInput = usePresentationStore((s) => s.setFocusChatInput);
  const setAiChatOpen = usePresentationStore((s) => s.setAiChatOpen);
  const setGeneratedSlides = usePresentationStore((s) => s.setGeneratedSlides);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState("profesyonel");
  const [selectedPageCount, setSelectedPageCount] = useState(5);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Handle focusChatInput from store
  useEffect(() => {
    if (focusChatInput && inputRef.current) {
      inputRef.current.focus();
      setFocusChatInput(false);
    }
  }, [focusChatInput, setFocusChatInput]);

  const handleApplySlides = (slides: Slide[], nodes: SourceNode[]) => {
    setGeneratedSlides(slides, nodes);
  };

  // ── Generate slides path ──────────────────────────────────────────────────

  const runGenerate = async (text: string, count: number) => {
    const genMsgId = `a-${Date.now()}`;

    setMessages((prev) => [...prev, {
      id: genMsgId, role: "assistant",
      content: `**${count} slayt üretiliyor...**`,
      timestamp: Date.now(),
      isGenerating: true,
      slideCount: count,
    }]);

    try {
      const result = await generateSlides({
        prompt: text,
        slideCount: count,
        style: selectedStyle,
      });

      const successContent = `**${result.slides.length} slayt başarıyla üretildi!**\n\n_${selectedStyle.charAt(0).toUpperCase() + selectedStyle.slice(1)} tarzında, "${text.slice(0, 60)}${text.length > 60 ? "..." : ""}" konusunda._\n\nAşağıdaki "Sunuma Uygula" butonuna tıklayarak slaytları editörünüze ekleyin.`;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === genMsgId
            ? {
                ...m,
                content: successContent,
                generatedSlides: result.slides,
                sourceNodes: result.sourceNodes,
                isGenerating: false,
                slideCount: result.slides.length,
              }
            : m
        )
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Bilinmeyen hata";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === genMsgId
            ? { ...m, content: `**Slayt üretimi başarısız.**\n\n${errMsg}\n\nBackend çalışıyor mu? (\`localhost:8000\`)`, isGenerating: false }
            : m
        )
      );
    }
  };

  // ── Chat streaming path ───────────────────────────────────────────────────

  const runChat = async (text: string, aiMsgId: string) => {
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`${API_BASE}/api/stream/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          model: "gemini-2.0-flash",
          style: selectedStyle,
          slide_count: selectedPageCount,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`API hatası: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("event: done")) break;
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.error) {
                setMessages((prev) =>
                  prev.map((m) => m.id === aiMsgId ? { ...m, content: `Hata: ${data.error}` } : m)
                );
                setIsTyping(false);
                return;
              }
              if (data.text) {
                setMessages((prev) =>
                  prev.map((m) => m.id === aiMsgId ? { ...m, content: m.content + data.text } : m)
                );
              }
            } catch {
              // skip malformed
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        // User cancelled
      } else {
        setMessages((prev) =>
          prev.map((m) => m.id === aiMsgId ? { ...m, content: m.content || "Bağlantı hatası. Backend çalışıyor mu?" } : m)
        );
      }
    }
  };

  // ── Main send handler ─────────────────────────────────────────────────────

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const isGenerate = detectGenerateIntent(text.trim());

    if (isGenerate) {
      const count = extractSlideCount(text.trim(), selectedPageCount);
      await runGenerate(text.trim(), count);
    } else {
      const aiMsgId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: aiMsgId, role: "assistant", content: "", timestamp: Date.now() },
      ]);
      await runChat(text.trim(), aiMsgId);
    }

    setIsTyping(false);
    abortRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isTyping) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const slideInfo = slide ? `Slayt ${slide.order + 1} · ${slide.elements.length} element` : "";

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{
      height: "100%", display: "flex", flexDirection: "column",
      background: "white",
    }}>
      {/* ── Header ── */}
      <div style={{
        padding: "8px 14px",
        borderBottom: "1px solid #e2e6f0",
        display: "flex", alignItems: "center", gap: 8,
        flexShrink: 0,
        background: "#f8f9fc",
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: 7,
          background: "linear-gradient(135deg, #ec4899, #6366f1, #3b82f6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 2px 8px rgba(99,102,241,0.25)",
        }}>
          <svg width="10" height="10" viewBox="0 0 12 12" fill="white">
            <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z" />
          </svg>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#6b7280" }}>AI Asistan</span>

        {/* Mode badge */}
        <span style={{
          fontSize: 9, padding: "2px 7px", borderRadius: 20,
          background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)",
          color: "#6366f1", fontWeight: 600, letterSpacing: "0.03em",
        }}>
          AGENTIC
        </span>

        <div style={{ flex: 1 }} />

        {slideInfo && (
          <span style={{
            fontSize: 9, color: "#9ca3af",
            background: "#f0f1f5", padding: "3px 8px", borderRadius: 4,
            fontFamily: "monospace", letterSpacing: "0.02em",
          }}>
            {slideInfo}
          </span>
        )}

        {/* Stop button when streaming */}
        {isTyping && (
          <button
            onClick={() => { abortRef.current?.abort(); setIsTyping(false); }}
            style={{
              width: 22, height: 22, borderRadius: 6,
              background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.15)",
              color: "#f43f5e", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.12s",
            }}
            title="Durdur"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor"><rect width="8" height="8" rx="1.5"/></svg>
          </button>
        )}

        <button
          onClick={() => setAiChatOpen(false)}
          style={{
            width: 22, height: 22, borderRadius: 6,
            background: "transparent", border: "none",
            color: "#9ca3af", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.12s", marginLeft: 2,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#374151"; e.currentTarget.style.background = "#e2e6f0"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "#9ca3af"; e.currentTarget.style.background = "transparent"; }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
        </button>
      </div>

      {/* ── Messages ── */}
      <div ref={scrollRef} style={{
        flex: 1, overflowY: "auto", padding: "12px 14px 6px",
        display: "flex", flexDirection: "column", gap: 10,
      }}>
        {/* Empty state */}
        {messages.length === 0 && !isTyping && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            flex: 1, gap: 12,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 14,
              background: "linear-gradient(135deg, rgba(236,72,153,0.08), rgba(99,102,241,0.08), rgba(59,130,246,0.08))",
              border: "1px solid rgba(99,102,241,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="16" height="16" viewBox="0 0 12 12" fill="rgba(99,102,241,0.4)">
                <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z" />
              </svg>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 12, color: "#9ca3af", margin: 0, lineHeight: 1.5 }}>
                Sunumunuz hakkında sorular sorun<br />ya da slayt üretmemi isteyin.
              </p>
              <p style={{ fontSize: 10, color: "#d1d5db", marginTop: 4 }}>
                Örn: <em>"5 slaytlık yapay zeka sunumu üret"</em>
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", maxWidth: 320 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.text}
                  onClick={() => sendMessage(s.text)}
                  style={{
                    padding: "5px 12px", borderRadius: 8,
                    background: s.isGenerate ? "rgba(99,102,241,0.06)" : "white",
                    border: s.isGenerate ? "1px solid rgba(99,102,241,0.2)" : "1px solid #e2e6f0",
                    color: s.isGenerate ? "#6366f1" : "#6b7280",
                    fontSize: 11, fontWeight: 500,
                    cursor: "pointer", transition: "all 0.15s",
                    display: "flex", alignItems: "center", gap: 6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = s.isGenerate ? "rgba(99,102,241,0.1)" : "rgba(99,102,241,0.06)";
                    e.currentTarget.style.borderColor = "rgba(99,102,241,0.2)";
                    e.currentTarget.style.color = "#6366f1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = s.isGenerate ? "rgba(99,102,241,0.06)" : "white";
                    e.currentTarget.style.borderColor = s.isGenerate ? "rgba(99,102,241,0.2)" : "#e2e6f0";
                    e.currentTarget.style.color = s.isGenerate ? "#6366f1" : "#6b7280";
                  }}
                >
                  <span style={{ fontSize: 10, opacity: 0.7 }}>{s.icon}</span>
                  {s.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                display: "flex",
                gap: 8,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-start",
              }}
            >
              {/* Avatar */}
              {msg.role === "assistant" && (
                <div style={{
                  width: 22, height: 22, borderRadius: 7, flexShrink: 0, marginTop: 2,
                  background: msg.isGenerating
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : "linear-gradient(135deg, #ec4899, #6366f1, #3b82f6)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {msg.isGenerating ? (
                    <motion.div
                      style={{ width: 8, height: 8, borderRadius: "50%", border: "1.5px solid rgba(255,255,255,0.4)", borderTop: "1.5px solid white" }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    />
                  ) : (
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="white"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
                  )}
                </div>
              )}

              {/* Bubble */}
              <div style={{ maxWidth: "80%", display: "flex", flexDirection: "column", gap: 0 }}>
                <div style={{
                  padding: "8px 12px",
                  borderRadius: msg.role === "user" ? "12px 12px 3px 12px" : "12px 12px 12px 3px",
                  background: msg.role === "user"
                    ? "rgba(99,102,241,0.08)"
                    : "#f8f9fc",
                  border: msg.role === "user"
                    ? "1px solid rgba(99,102,241,0.15)"
                    : "1px solid #e2e6f0",
                  fontSize: 12,
                  color: msg.role === "user" ? "#111827" : "#374151",
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}>
                  {msg.role === "assistant" ? renderContent(msg.content) : msg.content}
                  {/* Cursor when streaming */}
                  {msg.role === "assistant" && !msg.isGenerating && isTyping && msg.content && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                      style={{ display: "inline-block", width: 2, height: 12, background: "#6366f1", marginLeft: 2, verticalAlign: "middle", borderRadius: 1 }}
                    />
                  )}
                </div>

                {/* Slide apply card (only for generation results) */}
                {msg.generatedSlides && (
                  <SlideApplyCard msg={msg} onApply={handleApplySlides} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing dots (for chat mode only) */}
        {isTyping && messages[messages.length - 1]?.content === "" && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ display: "flex", gap: 8, alignItems: "flex-start" }}
          >
            <div style={{
              width: 22, height: 22, borderRadius: 7, flexShrink: 0, marginTop: 2,
              background: "linear-gradient(135deg, #ec4899, #6366f1, #3b82f6)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="9" height="9" viewBox="0 0 12 12" fill="white"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
            </div>
            <div style={{
              padding: "10px 14px",
              borderRadius: "12px 12px 12px 3px",
              background: "#f8f9fc",
              border: "1px solid #e2e6f0",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  style={{ width: 4, height: 4, borderRadius: "50%", background: "#6366f1" }}
                  animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1.1, 0.8] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Input Area ── */}
      <div style={{ padding: "8px 12px 10px", flexShrink: 0 }}>
        <div
          style={{
            background: "#f8f9fc",
            border: "1px solid #e2e6f0",
            borderRadius: 14,
            transition: "border-color 0.2s, box-shadow 0.2s",
            overflow: "hidden",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.06), 0 4px 16px rgba(0,0,0,0.05)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "#e2e6f0";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          {/* Textarea row */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, padding: "10px 10px 6px 14px" }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={detectGenerateIntent(input)
                ? `${extractSlideCount(input, selectedPageCount)} slayt üretilecek...`
                : "Soru sor veya slayt üretmemi iste..."}
              disabled={isTyping}
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#111827", fontSize: 13,
                resize: "none", fontFamily: "inherit", lineHeight: 1.5,
                maxHeight: 80, minHeight: 22, padding: "2px 0",
              }}
              onInput={(e) => {
                const t = e.currentTarget;
                t.style.height = "22px";
                t.style.height = Math.min(t.scrollHeight, 80) + "px";
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isTyping}
              style={{
                width: 30, height: 30, borderRadius: 9, flexShrink: 0,
                background: !input.trim() || isTyping
                  ? "#e2e6f0"
                  : detectGenerateIntent(input)
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                    : "#6366f1",
                border: "none",
                cursor: input.trim() && !isTyping ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: input.trim() && !isTyping ? "white" : "#9ca3af",
                transition: "all 0.2s",
                boxShadow: input.trim() && !isTyping ? "0 2px 10px rgba(99,102,241,0.25)" : "none",
              }}
            >
              {detectGenerateIntent(input) && input.trim() ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
              )}
            </button>
          </div>

          {/* Bottom bar */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "4px 10px 8px 10px", gap: 6,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
              {/* Style pills */}
              {STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSelectedStyle(s.value)}
                  style={{
                    padding: "3px 10px", borderRadius: 20, fontFamily: "inherit",
                    border: selectedStyle === s.value ? "1px solid rgba(99,102,241,0.3)" : "1px solid #e2e6f0",
                    background: selectedStyle === s.value ? "rgba(99,102,241,0.08)" : "transparent",
                    color: selectedStyle === s.value ? "#6366f1" : "#9ca3af",
                    fontSize: 10, fontWeight: 500, cursor: "pointer", transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { if (selectedStyle !== s.value) { e.currentTarget.style.background = "#f0f1f5"; e.currentTarget.style.color = "#6b7280"; } }}
                  onMouseLeave={(e) => { if (selectedStyle !== s.value) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#9ca3af"; } }}
                >
                  {s.label}
                </button>
              ))}

              <div style={{ width: 1, height: 12, background: "#e2e6f0", margin: "0 2px" }} />

              {/* Page count pills */}
              {PAGE_COUNTS.map((n) => (
                <button
                  key={n}
                  onClick={() => setSelectedPageCount(n)}
                  style={{
                    padding: "3px 8px", borderRadius: 20, fontFamily: "inherit",
                    fontVariantNumeric: "tabular-nums",
                    border: selectedPageCount === n ? "1px solid rgba(59,130,246,0.3)" : "1px solid #e2e6f0",
                    background: selectedPageCount === n ? "rgba(59,130,246,0.08)" : "transparent",
                    color: selectedPageCount === n ? "#3b82f6" : "#9ca3af",
                    fontSize: 10, fontWeight: 500, cursor: "pointer", transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { if (selectedPageCount !== n) { e.currentTarget.style.background = "#f0f1f5"; e.currentTarget.style.color = "#6b7280"; } }}
                  onMouseLeave={(e) => { if (selectedPageCount !== n) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#9ca3af"; } }}
                >
                  {n}
                </button>
              ))}
            </div>

            {/* Intent hint */}
            <span style={{ fontSize: 9, color: detectGenerateIntent(input) ? "#6366f1" : "#9ca3af", whiteSpace: "nowrap", flexShrink: 0, transition: "color 0.2s" }}>
              {detectGenerateIntent(input) ? "✦ Üret" : "Enter ⏎"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
