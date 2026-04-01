"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePresentationStore } from "@/stores/presentationStore";
import { generateSlides } from "@/lib/api";

export default function GenerateDialog() {
  const isGenerating = usePresentationStore((s) => s.isGenerating);
  const setGenerating = usePresentationStore((s) => s.setGenerating);
  const setGeneratedSlides = usePresentationStore((s) => s.setGeneratedSlides);

  const [prompt, setPrompt] = useState("");
  const [slideCount, setSlideCount] = useState(5);
  const [style, setStyle] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isGenerating) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateSlides({ prompt: prompt.trim(), slideCount, style });
      setGeneratedSlides(result.slides, result.sourceNodes);
      setGenerating(false);
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Slayt uretilirken bir hata olustu. Backend calisiyor mu?");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.metaKey && !loading && prompt.trim()) handleGenerate();
  };

  const inputBase: React.CSSProperties = {
    width: "100%",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 10,
    padding: "0 12px",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    outline: "none",
    transition: "border-color 0.15s",
  };

  return (
    <AnimatePresence>
      <motion.div
        style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div
          onClick={() => !loading && setGenerating(false)}
          style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
        />

        {/* Dialog */}
        <motion.div
          style={{
            position: "relative",
            background: "rgba(17,17,17,0.85)",
            backdropFilter: "blur(24px) saturate(1.4)",
            WebkitBackdropFilter: "blur(24px) saturate(1.4)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            width: "100%",
            maxWidth: 440,
            margin: "0 16px",
            boxShadow: "0 24px 64px -16px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
          }}
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          onKeyDown={handleKeyDown}
        >
          {/* Header */}
          <div style={{ padding: "20px 20px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, rgba(236,72,153,0.15), rgba(139,92,246,0.15), rgba(59,130,246,0.15))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="14" height="14" viewBox="0 0 12 12" fill="url(#aiGrad)">
                  <defs><linearGradient id="aiGrad" x1="0" y1="0" x2="12" y2="12"><stop offset="0%" stopColor="#ec4899"/><stop offset="50%" stopColor="#8b5cf6"/><stop offset="100%" stopColor="#3b82f6"/></linearGradient></defs>
                  <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z" />
                </svg>
              </div>
              <div>
                <h2 style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.9)", margin: 0 }}>AI ile Slayt Uret</h2>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>Konu tanimlayin, AI kaynak destekli slaytlar uretsin.</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 6, fontWeight: 500 }}>Sunum konusu</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Orn: Yapay zekanin saglik sektorundeki kullanimi..."
                disabled={loading}
                autoFocus
                style={{
                  ...inputBase,
                  height: 96,
                  padding: "10px 12px",
                  resize: "none",
                  fontFamily: "inherit",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,130,246,0.4)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 6, fontWeight: 500 }}>Slayt sayisi</label>
                <select
                  value={slideCount}
                  onChange={(e) => setSlideCount(Number(e.target.value))}
                  disabled={loading}
                  style={{ ...inputBase, height: 36 }}
                >
                  {[3, 5, 7, 10, 15].map((n) => (
                    <option key={n} value={n} style={{ background: "#111111" }}>{n} slayt</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 6, fontWeight: 500 }}>Stil</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  disabled={loading}
                  style={{ ...inputBase, height: 36 }}
                >
                  <option value="professional" style={{ background: "#111111" }}>Profesyonel</option>
                  <option value="academic" style={{ background: "#111111" }}>Akademik</option>
                  <option value="creative" style={{ background: "#111111" }}>Yaratici</option>
                  <option value="minimal" style={{ background: "#111111" }}>Minimal</option>
                </select>
              </div>
            </div>

            {error && (
              <div style={{ padding: 10, background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.1)", borderRadius: 8, fontSize: 11, color: "rgba(251,113,133,0.7)" }}>
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ padding: "0 20px 20px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              onClick={() => setGenerating(false)}
              disabled={loading}
              style={{
                padding: "8px 16px",
                fontSize: 11,
                color: "rgba(255,255,255,0.3)",
                background: "transparent",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.3)"; }}
            >
              Iptal
            </button>
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              style={{
                padding: "8px 20px",
                background: loading || !prompt.trim() ? "rgba(139,92,246,0.3)" : "linear-gradient(135deg, #ec4899, #8b5cf6, #3b82f6)",
                color: "white",
                fontSize: 11,
                fontWeight: 600,
                borderRadius: 8,
                border: "none",
                cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
                transition: "all 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 6,
                boxShadow: loading || !prompt.trim() ? "none" : "0 2px 12px rgba(139,92,246,0.2), 0 2px 6px rgba(236,72,153,0.1)",
                opacity: loading || !prompt.trim() ? 0.5 : 1,
              }}
            >
              {loading ? (
                <>
                  <motion.div
                    style={{ width: 12, height: 12, border: "1.5px solid rgba(255,255,255,0.2)", borderTop: "1.5px solid white", borderRadius: "50%" }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                  Uretiliyor...
                </>
              ) : (
                <>
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                    <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z" />
                  </svg>
                  Uret
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
