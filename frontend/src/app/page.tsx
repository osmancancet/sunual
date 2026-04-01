"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";

/* ─── Constants ─────────────────────────────────────────────────────── */

const DISPLAY_FONT = "'Space Grotesk', system-ui, sans-serif";
const BODY_FONT    = "'Inter', system-ui, sans-serif";

const C = {
  bg:       "#080a12",
  bg2:      "#0e1018",
  surface:  "#141620",
  surface2: "#1c1f2e",
  primary:  "#4666FF",
  accent:   "#a78bfa",
  text:     "#e8ebf4",
  text2:    "#8892a4",
  text3:    "#4a5268",
  border:   "rgba(255,255,255,0.07)",
  border2:  "rgba(255,255,255,0.12)",
  success:  "#10d9a0",
} as const;

const TICKER_ITEMS = [
  { icon: "⚡", label: "AI Slayt Üretimi" },
  { icon: "◈", label: "RAG Kaynak Doğrulama" },
  { icon: "⬡", label: "LangGraph Pipeline" },
  { icon: "◎", label: "LaTeX & Kod Desteği" },
  { icon: "⚡", label: "Vektör Araması" },
  { icon: "◈", label: "Gerçek Zamanlı Düzenleme" },
  { icon: "⬡", label: "Anti-Hallüsinasyon" },
  { icon: "◎", label: "Framer Motion UI" },
  { icon: "⚡", label: "Sürükle & Bırak Canvas" },
  { icon: "◈", label: "Kaynak Doğrulama" },
];

const FEATURES = [
  {
    num: "01",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
        <path d="M5 3L3 6M19 3l2 3M12 22v-2M3 12H1M23 12h-2" strokeOpacity="0.4"/>
      </svg>
    ),
    title: "AI ile Anında Üretim",
    desc: "Bir cümle yazın, profesyonel sunum hazır olsun. LangGraph pipeline araştırır, organize eder ve slaytları oluşturur.",
    color: "#4666FF",
    glow: "rgba(70,102,255,0.15)",
  },
  {
    num: "02",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M9 12l2 2 4-4" />
        <path d="M12 2.944A11.955 11.955 0 013 9c0 5.591 3.824 10.29 9 11.622C17.176 19.29 21 14.591 21 9a11.955 11.955 0 00-9-6.056z" />
      </svg>
    ),
    title: "Sıfır Hallüsinasyon",
    desc: "Kaynağı doğrulanmayan her bilgi 'Düşük Güven' etiketiyle işaretlenir. Her iddia arkasında bir kaynak düğümü bulunur.",
    color: "#10d9a0",
    glow: "rgba(16,217,160,0.12)",
  },
  {
    num: "03",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <rect x="3" y="3" width="18" height="18" rx="2.5" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
    title: "Güçlü Agentic Editör",
    desc: "Sürükle-bırak canvas, LaTeX formüller, canlı kod blokları ve AI asistanı — tek bir komuta merkezinde.",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.12)",
  },
];

const PIPELINE = [
  { id: "01", label: "Kullanıcı Komutu", desc: "Konu + parametreler", color: "#4666FF" },
  { id: "02", label: "RAG Retriever", desc: "Web + vektör araması", color: "#8b5cf6" },
  { id: "03", label: "AI Generator", desc: "GPT-4o / Gemini", color: "#a78bfa" },
  { id: "04", label: "Validator", desc: "Kaynak doğrulama", color: "#10d9a0" },
  { id: "05", label: "Formatter", desc: "JSON → Slayt", color: "#4666FF" },
];

const STATS = [
  { value: 10, suffix: "K+", label: "Oluşturulan Sunum", sub: "Bu ay" },
  { value: 3,  suffix: "sn", label: "Üretim Süresi",    sub: "Ortalama" },
  { value: 99, suffix: "%",  label: "Doğruluk Oranı",   sub: "Kaynak bazlı" },
];

const STEPS = [
  {
    n: "01",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    ),
    title: "Konu Tanımlayın",
    desc: "AI sohbet paneline sunum konunuzu yazın veya detayları belirtin.",
  },
  {
    n: "02",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/>
      </svg>
    ),
    title: "AI Üretsin",
    desc: "LangGraph devreye girer: araştırma, içerik üretimi ve doğrulama.",
  },
  {
    n: "03",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <path d="M3 9h18M9 21V9"/>
      </svg>
    ),
    title: "Düzenleyin & Sunun",
    desc: "Editörde özelleştirin ve profesyonel sunumunuzu hazırlayın.",
  },
];

/* ─── Counter ────────────────────────────────────────────────────────── */

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const dur = 1600;
    const tick = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.floor(ease * value));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);

  return <span ref={ref}>{display}{suffix}</span>;
}

/* ─── FadeUp ─────────────────────────────────────────────────────────── */

function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Ticker ─────────────────────────────────────────────────────────── */

function Ticker({ reverse = false }: { reverse?: boolean }) {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div style={{ overflow: "hidden", width: "100%" }}>
      <div style={{
        display: "flex",
        gap: 0,
        animation: `ticker${reverse ? "Rev" : ""} 30s linear infinite`,
        width: "max-content",
      }}>
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "0 28px",
              whiteSpace: "nowrap",
              fontSize: 12,
              fontWeight: 500,
              color: C.text2,
              borderRight: `1px solid ${C.border}`,
            }}
          >
            <span style={{ color: C.primary, fontSize: 10 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Hero Mockup ────────────────────────────────────────────────────── */

function HeroMockup() {
  const [typedText, setTypedText] = useState("");
  const fullText = "Yapay zekanın sağlık sektöründeki uygulamaları üzerine 10 slaytlık sunum oluştur...";

  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(t);
      }
    }, 38);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{
        marginTop: 56,
        borderRadius: 16,
        overflow: "hidden",
        border: `1px solid ${C.border2}`,
        background: "#0c0e17",
        boxShadow: "0 0 80px rgba(70,102,255,0.12), 0 32px 80px rgba(0,0,0,0.6)",
      }}
    >
      {/* Window chrome */}
      <div style={{
        height: 40,
        background: C.surface,
        borderBottom: `1px solid ${C.border}`,
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        gap: 7,
      }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(255,68,102,0.7)" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(255,169,77,0.6)" }} />
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(16,217,160,0.5)" }} />
        <div style={{ flex: 1 }} />
        <div style={{
          padding: "3px 14px",
          borderRadius: 6,
          background: C.bg2,
          border: `1px solid ${C.border}`,
          fontSize: 11,
          color: C.text3,
          fontFamily: "monospace",
          letterSpacing: 0.3,
        }}>
          sunuproje.com/editor
        </div>
        <div style={{ flex: 1 }} />
      </div>

      {/* Editor body */}
      <div style={{ display: "flex", height: 330 }}>

        {/* Icon rail */}
        <div style={{
          width: 48,
          background: C.bg2,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          padding: "12px 0",
        }}>
          {[
            { active: true },
            { active: false },
            { active: false },
            { active: false },
            { active: false },
          ].map((item, i) => (
            <div key={i} style={{
              width: 28, height: 28, borderRadius: 8,
              background: item.active ? "rgba(70,102,255,0.15)" : "rgba(255,255,255,0.04)",
              border: item.active ? "1px solid rgba(70,102,255,0.3)" : "1px solid transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {i === 0 && (
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.primary }} />
              )}
              {i !== 0 && (
                <div style={{ width: 14, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.1)" }} />
              )}
            </div>
          ))}
        </div>

        {/* Slide panel */}
        <div style={{
          width: 96,
          background: C.bg2,
          borderRight: `1px solid ${C.border}`,
          padding: 8,
          display: "flex",
          flexDirection: "column",
          gap: 5,
        }}>
          {[true, false, false, false].map((active, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.65 + i * 0.1 }}
              style={{
                aspectRatio: "16/9",
                borderRadius: 4,
                background: active ? "rgba(70,102,255,0.1)" : C.surface,
                border: active ? `1.5px solid ${C.primary}` : `1px solid ${C.border}`,
                overflow: "hidden",
                position: "relative",
              }}
            >
              {active && (
                <>
                  <div style={{ position: "absolute", top: "22%", left: "10%", right: "10%", height: 4, borderRadius: 2, background: "rgba(70,102,255,0.5)" }} />
                  <div style={{ position: "absolute", top: "46%", left: "10%", right: "20%", height: 2, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
                  <div style={{ position: "absolute", top: "60%", left: "10%", right: "30%", height: 2, borderRadius: 2, background: "rgba(255,255,255,0.1)" }} />
                </>
              )}
            </motion.div>
          ))}
        </div>

        {/* Main canvas */}
        <div style={{
          flex: 1,
          background: "#0a0c14",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.75, duration: 0.5 }}
            style={{
              width: "100%",
              aspectRatio: "16/9",
              borderRadius: 8,
              background: "#12142a",
              border: `1px solid rgba(70,102,255,0.2)`,
              boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Slide gradient bg */}
            <div style={{
              position: "absolute", inset: 0,
              background: "radial-gradient(ellipse at 80% 20%, rgba(70,102,255,0.12) 0%, transparent 60%)",
            }} />

            {/* Slide content */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              style={{
                position: "absolute",
                top: "12%", left: "8%", right: "8%",
                height: 10, borderRadius: 3,
                background: "linear-gradient(90deg, rgba(70,102,255,0.5), rgba(167,139,250,0.3))",
              }}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.05 }}
            >
              <div style={{ position: "absolute", top: "32%", left: "8%", width: "50%", height: 5, borderRadius: 2, background: "rgba(255,255,255,0.12)" }} />
              <div style={{ position: "absolute", top: "43%", left: "8%", width: "40%", height: 5, borderRadius: 2, background: "rgba(255,255,255,0.08)" }} />
              <div style={{ position: "absolute", top: "54%", left: "8%", width: "34%", height: 5, borderRadius: 2, background: "rgba(255,255,255,0.06)" }} />
            </motion.div>

            {/* Chart block */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.15 }}
              style={{
                position: "absolute",
                top: "20%", right: "6%",
                width: "32%", bottom: "10%",
                borderRadius: 8,
                background: "rgba(70,102,255,0.08)",
                border: "1px solid rgba(70,102,255,0.2)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "0 8px 6px",
                gap: 3,
              }}
            >
              {[65, 45, 80, 35, 70].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: h * 0.4 }}
                  transition={{ delay: 1.3 + i * 0.08, duration: 0.4 }}
                  style={{
                    width: "100%",
                    borderRadius: 2,
                    background: `rgba(70,102,255,${0.3 + i * 0.08})`,
                    alignSelf: "flex-end",
                  }}
                />
              ))}
            </motion.div>

            {/* AI verified badge */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 }}
              style={{
                position: "absolute",
                bottom: "8%", left: "8%",
                display: "flex", alignItems: "center", gap: 5,
                padding: "3px 9px",
                borderRadius: 5,
                background: "rgba(16,217,160,0.08)",
                border: "1px solid rgba(16,217,160,0.2)",
                fontSize: 9, color: C.success, fontWeight: 600,
              }}
            >
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.success }} />
              AI Doğrulandı · 3 Kaynak
            </motion.div>
          </motion.div>
        </div>

        {/* Right — AI Chat */}
        <div style={{
          width: 148,
          background: C.surface,
          borderLeft: `1px solid ${C.border}`,
          padding: "10px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "5px 8px",
            borderRadius: 8,
            background: "rgba(70,102,255,0.1)",
            border: "1px solid rgba(70,102,255,0.2)",
            marginBottom: 4,
          }}>
            <svg width="8" height="8" viewBox="0 0 24 24" fill={C.primary}><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
            <span style={{ fontSize: 9, color: C.primary, fontWeight: 600 }}>AI Asistan</span>
          </div>

          {/* User message */}
          <div style={{
            padding: "6px 8px",
            background: "rgba(70,102,255,0.08)",
            border: `1px solid rgba(70,102,255,0.15)`,
            borderRadius: "8px 8px 8px 2px",
            fontSize: 8.5, color: C.text, lineHeight: 1.5,
          }}>
            Sağlık sektörü sunumu oluştur
          </div>

          {/* AI reply streaming */}
          <div style={{
            padding: "6px 8px",
            background: C.bg2,
            border: `1px solid ${C.border}`,
            borderRadius: "8px 8px 2px 8px",
            fontSize: 8.5, color: C.text2, lineHeight: 1.5,
          }}>
            <span style={{ color: C.primary, fontWeight: 600 }}>AI: </span>
            {typedText}
            <span style={{
              display: "inline-block", width: 1, height: 9,
              background: C.primary, marginLeft: 1,
              animation: "blink 1s infinite", verticalAlign: "middle",
            }} />
          </div>

          {/* Sources */}
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 8, color: C.text3, fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>
              Kaynaklar
            </div>
            {["Web Araştırması", "Doküman", "Analiz"].map((s, i) => (
              <motion.div
                key={s}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.6 + i * 0.12 }}
                style={{
                  display: "flex", alignItems: "center", gap: 5,
                  padding: "4px 6px",
                  borderRadius: 5,
                  background: C.bg2,
                  border: `1px solid ${C.border}`,
                  marginBottom: 3,
                  fontSize: 8, color: C.text2,
                }}
              >
                <div style={{ width: 4, height: 4, borderRadius: "50%", background: C.success }} />
                {s}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const bodyFont = BODY_FONT;
  const displayFont = DISPLAY_FONT;

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      color: C.text,
      fontFamily: bodyFont,
      overflowX: "hidden",
    }}>
      <style>{`
        @keyframes ticker    { from { transform: translateX(0); }    to { transform: translateX(-50%); } }
        @keyframes tickerRev { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes blink     { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
        @keyframes floatY    { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-18px); } }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.35); opacity: 0; }
        }
        @keyframes pipeline-flow {
          0% { background-position: 0% 0%; }
          100% { background-position: 200% 0%; }
        }
        .nav-link:hover { color: ${C.text} !important; }
        .cta-btn:hover  { box-shadow: 0 0 32px rgba(70,102,255,0.45) !important; transform: translateY(-1px); }
        .cta-btn { transition: all 0.2s ease; }
        .feature-card:hover {
          border-color: var(--fhover-border) !important;
          box-shadow: 0 0 40px var(--fhover-glow) !important;
          transform: translateY(-2px);
        }
        .feature-card { transition: all 0.22s ease; }
        .step-card:hover { border-color: rgba(70,102,255,0.25) !important; }
        .step-card { transition: border-color 0.2s; }
        .pipeline-node:hover { transform: scale(1.04); }
        .pipeline-node { transition: transform 0.2s; }
        .ghost-btn:hover { background: rgba(255,255,255,0.06) !important; border-color: rgba(255,255,255,0.15) !important; }
        .ghost-btn { transition: all 0.2s ease; }
      `}</style>

      {/* ── Navbar ───────────────────────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          position: "sticky", top: 0, zIndex: 50,
          height: 58,
          background: "rgba(8,10,18,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", padding: "0 40px",
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10,
              background: C.primary,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 700, color: "white",
              fontFamily: displayFont,
              boxShadow: "0 0 16px rgba(70,102,255,0.35)",
            }}>S</div>
            <div style={{
              position: "absolute", inset: -3,
              borderRadius: 13, border: "1px solid rgba(70,102,255,0.25)",
              animation: "none",
            }} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: -0.3, fontFamily: displayFont }}>
            SunuProje
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 2, marginLeft: 32 }}>
          {["Özellikler", "Pipeline", "Fiyatlar"].map((item) => (
            <span
              key={item}
              className="nav-link"
              style={{ fontSize: 13, fontWeight: 500, color: C.text2, padding: "6px 12px", borderRadius: 7, cursor: "pointer", transition: "color 0.15s" }}
            >
              {item}
            </span>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        {/* Status pill */}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "4px 12px", borderRadius: 20,
          background: "rgba(16,217,160,0.06)",
          border: "1px solid rgba(16,217,160,0.15)",
          fontSize: 11, color: C.success, fontWeight: 500,
          marginRight: 20,
        }}>
          <div style={{ position: "relative", display: "flex" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.success }} />
            <div style={{
              position: "absolute", width: 6, height: 6, borderRadius: "50%",
              background: "rgba(16,217,160,0.4)",
              animation: "pulse-ring 2s ease-out infinite",
            }} />
          </div>
          AI Aktif
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link href="/login" className="nav-link" style={{
            fontSize: 13, fontWeight: 500, color: C.text2, textDecoration: "none",
            padding: "7px 16px", borderRadius: 8, transition: "color 0.15s",
          }}>
            Giriş Yap
          </Link>
          <Link href="/register" className="cta-btn" style={{
            fontSize: 13, fontWeight: 600, color: "white", textDecoration: "none",
            padding: "8px 18px", borderRadius: 9,
            background: C.primary,
            boxShadow: "0 0 20px rgba(70,102,255,0.3)",
          }}>
            Ücretsiz Başla →
          </Link>
        </div>
      </motion.nav>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section style={{ position: "relative", overflow: "hidden" }}>
        {/* Dot grid background */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: `radial-gradient(rgba(70,102,255,0.07) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)",
        }} />

        {/* Gradient orbs */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <div style={{
            position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)",
            width: 900, height: 600,
            background: "radial-gradient(ellipse, rgba(70,102,255,0.1) 0%, transparent 65%)",
            filter: "blur(60px)",
            animation: "floatY 10s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", top: 100, right: "5%",
            width: 320, height: 320,
            background: "radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)",
            filter: "blur(50px)",
            animation: "floatY 7s ease-in-out infinite 2s",
          }} />
          <div style={{
            position: "absolute", top: 80, left: "3%",
            width: 260, height: 260,
            background: "radial-gradient(circle, rgba(16,217,160,0.05) 0%, transparent 70%)",
            filter: "blur(40px)",
            animation: "floatY 9s ease-in-out infinite 4s",
          }} />
        </div>

        <div style={{ maxWidth: 960, margin: "0 auto", padding: "96px 32px 72px", textAlign: "center", position: "relative" }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 28 }}
          >
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "5px 14px 5px 10px", borderRadius: 20,
              background: "rgba(70,102,255,0.08)",
              border: `1px solid rgba(70,102,255,0.2)`,
              fontSize: 12, fontWeight: 600, color: C.primary,
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill={C.primary}><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
              Agentic Canvas — Yapay Zeka Destekli Sunum OS
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontSize: "clamp(46px, 7.5vw, 72px)",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: -2.5,
              color: C.text,
              margin: "0 0 6px",
              fontFamily: displayFont,
            }}
          >
            Sunumlarınızı
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontSize: "clamp(46px, 7.5vw, 72px)",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: -2.5,
              background: "linear-gradient(135deg, #4666FF 0%, #8b5cf6 50%, #a78bfa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: "0 0 30px",
              fontFamily: displayFont,
            }}
          >
            Yeniden Tanımlayın
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.5 }}
            style={{
              fontSize: 17, color: C.text2, lineHeight: 1.72,
              maxWidth: 520, margin: "0 auto 40px", fontWeight: 400,
            }}
          >
            Komut verin, AI kaynak destekli, doğrulanmış sunumunuzu{" "}
            <span style={{ color: C.text, fontWeight: 500 }}>saniyeler içinde</span> hazırlasın.
            LangGraph + RAG + Anti-hallüsinasyon.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36, duration: 0.5 }}
            style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}
          >
            <Link href="/register" className="cta-btn" style={{
              padding: "14px 30px", borderRadius: 12, fontSize: 14, fontWeight: 600,
              color: "white", textDecoration: "none",
              background: C.primary,
              boxShadow: "0 4px 24px rgba(70,102,255,0.35)",
              display: "inline-flex", alignItems: "center", gap: 8,
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
              Ücretsiz Başlayın
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </Link>
            <Link href="/login" className="ghost-btn" style={{
              padding: "14px 24px", borderRadius: 12, fontSize: 14, fontWeight: 500,
              color: C.text2, textDecoration: "none",
              background: "rgba(255,255,255,0.03)",
              border: `1px solid ${C.border2}`,
              display: "inline-flex", alignItems: "center", gap: 6,
            }}>
              Giriş Yap
            </Link>
          </motion.div>

          {/* Trust line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            style={{
              marginTop: 28, fontSize: 12, color: C.text3,
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: 20, flexWrap: "wrap",
            }}
          >
            {["Kredi kartı gerekmez", "Sıfır kurulum", "Anında erişim"].map((t) => (
              <span key={t} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.success} strokeWidth="2" strokeLinecap="round">
                  <polyline points="2,6 5,9 10,3" />
                </svg>
                {t}
              </span>
            ))}
          </motion.div>

          <HeroMockup />
        </div>
      </section>

      {/* ── Ticker ───────────────────────────────────────────────── */}
      <div style={{
        borderTop: `1px solid ${C.border}`,
        borderBottom: `1px solid ${C.border}`,
        background: C.bg2,
        padding: "13px 0",
        overflow: "hidden",
      }}>
        <Ticker />
      </div>

      {/* ── Stats ────────────────────────────────────────────────── */}
      <section style={{ padding: "88px 32px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
            {STATS.map((stat, i) => (
              <FadeUp key={stat.label} delay={i * 0.1}>
                <div style={{
                  textAlign: "center",
                  padding: "40px 20px",
                  borderRight: i < 2 ? `1px solid ${C.border}` : "none",
                  position: "relative",
                }}>
                  {/* Subtle glow behind number */}
                  <div style={{
                    position: "absolute",
                    top: "30%", left: "50%", transform: "translate(-50%, -50%)",
                    width: 120, height: 60,
                    background: "radial-gradient(ellipse, rgba(70,102,255,0.12) 0%, transparent 70%)",
                    filter: "blur(20px)",
                    pointerEvents: "none",
                  }} />
                  <div style={{
                    fontSize: "clamp(36px, 5.5vw, 54px)",
                    fontWeight: 700,
                    letterSpacing: -2,
                    background: "linear-gradient(135deg, #4666FF, #a78bfa)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    lineHeight: 1,
                    marginBottom: 10,
                    fontFamily: displayFont,
                    position: "relative",
                  }}>
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div style={{ fontSize: 14, color: C.text, fontWeight: 600, marginBottom: 4 }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: 12, color: C.text3 }}>{stat.sub}</div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1080, margin: "0 auto", padding: "24px 32px 96px" }}>
        <FadeUp>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: 2, color: C.primary,
              textTransform: "uppercase", marginBottom: 14, fontFamily: displayFont,
            }}>
              Temel Özellikler
            </p>
            <h2 style={{
              fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 700,
              color: C.text, letterSpacing: -1, marginBottom: 14,
              fontFamily: displayFont,
            }}>
              Her şey tek bir platformda
            </h2>
            <p style={{ fontSize: 16, color: C.text2, maxWidth: 480, margin: "0 auto", lineHeight: 1.65 }}>
              Araştırmadan tasarıma, sunuma kadar tüm süreç — AI destekli.
            </p>
          </div>
        </FadeUp>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {FEATURES.map((f, i) => (
            <FadeUp key={f.num} delay={i * 0.1}>
              <div
              className="feature-card"
                style={{
                  ["--fhover-border" as string]: `${f.color}44`,
                  ["--fhover-glow" as string]: f.glow,
                  padding: "32px",
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                  borderRadius: 18,
                  cursor: "default",
                  height: "100%",
                } as React.CSSProperties}
              >
                {/* Icon */}
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: `${f.color}14`,
                  border: `1px solid ${f.color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: f.color, marginBottom: 24,
                }}>
                  {f.icon}
                </div>
                <div style={{ fontSize: 10, fontWeight: 700, color: C.text3, letterSpacing: 1.5, marginBottom: 12, fontFamily: displayFont }}>
                  {f.num}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 600, color: C.text, marginBottom: 12, lineHeight: 1.3, fontFamily: displayFont }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: 14, color: C.text2, lineHeight: 1.72 }}>{f.desc}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── AI Pipeline ──────────────────────────────────────────── */}
      <section style={{
        background: C.surface,
        borderTop: `1px solid ${C.border}`,
        borderBottom: `1px solid ${C.border}`,
        padding: "88px 32px",
        overflow: "hidden",
      }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <p style={{
                fontSize: 11, fontWeight: 700, letterSpacing: 2, color: C.primary,
                textTransform: "uppercase", marginBottom: 14, fontFamily: displayFont,
              }}>
                AI İşlem Hattı
              </p>
              <h2 style={{
                fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 700,
                color: C.text, letterSpacing: -1, marginBottom: 14, fontFamily: displayFont,
              }}>
                LangGraph Pipeline
              </h2>
              <p style={{ fontSize: 15, color: C.text2, maxWidth: 440, margin: "0 auto" }}>
                Her slayt, doğrulanmış kaynaklardan beslenen ajan zinciri tarafından üretilir.
              </p>
            </div>
          </FadeUp>

          {/* Pipeline nodes */}
          <FadeUp delay={0.1}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0,
              overflowX: "auto",
              paddingBottom: 8,
            }}>
              {PIPELINE.map((node, i) => (
                <div key={node.id} style={{ display: "flex", alignItems: "center" }}>
                  <div
                    className="pipeline-node"
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center",
                      gap: 10, padding: "20px 20px",
                      background: C.bg2,
                      border: `1px solid rgba(255,255,255,0.08)`,
                      borderRadius: 14,
                      minWidth: 130,
                      cursor: "default",
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: `${node.color}18`,
                      border: `1.5px solid ${node.color}40`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, fontWeight: 700, color: node.color,
                      fontFamily: displayFont,
                    }}>
                      {node.id}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 3 }}>{node.label}</div>
                      <div style={{ fontSize: 10, color: C.text3 }}>{node.desc}</div>
                    </div>
                  </div>
                  {i < PIPELINE.length - 1 && (
                    <div style={{
                      display: "flex", alignItems: "center",
                      padding: "0 4px",
                      flexShrink: 0,
                    }}>
                      <div style={{
                        width: 40, height: 1,
                        background: `linear-gradient(90deg, ${PIPELINE[i].color}50, ${PIPELINE[i+1].color}50)`,
                        position: "relative",
                      }}>
                        <div style={{
                          position: "absolute",
                          right: -5, top: "50%", transform: "translateY(-50%)",
                          width: 0, height: 0,
                          borderTop: "4px solid transparent",
                          borderBottom: "4px solid transparent",
                          borderLeft: `5px solid ${PIPELINE[i+1].color}80`,
                        }} />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </FadeUp>

          {/* Mini footnote */}
          <FadeUp delay={0.2}>
            <p style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: C.text3 }}>
              Her bileşen bağımsız bir AI ajanı olarak çalışır · Paralel işleme desteklenir
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ── Second Ticker ────────────────────────────────────────── */}
      <div style={{
        borderBottom: `1px solid ${C.border}`,
        background: C.bg2,
        padding: "13px 0",
        overflow: "hidden",
      }}>
        <Ticker reverse />
      </div>

      {/* ── How it works ─────────────────────────────────────────── */}
      <section style={{ padding: "96px 32px" }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <p style={{
                fontSize: 11, fontWeight: 700, letterSpacing: 2, color: C.primary,
                textTransform: "uppercase", marginBottom: 14, fontFamily: displayFont,
              }}>
                Süreç
              </p>
              <h2 style={{
                fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 700,
                color: C.text, letterSpacing: -1, marginBottom: 14, fontFamily: displayFont,
              }}>
                3 adımda profesyonel sunum
              </h2>
              <p style={{ fontSize: 15, color: C.text2, maxWidth: 400, margin: "0 auto" }}>
                Kurulum yok. Tasarım bilgisi gerekmez.
              </p>
            </div>
          </FadeUp>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, position: "relative" }}>
            {/* Connector */}
            <div style={{
              position: "absolute",
              top: 28,
              left: "calc(33% - 12px)",
              right: "calc(33% - 12px)",
              height: 1,
              background: `linear-gradient(90deg, rgba(70,102,255,0.1), rgba(70,102,255,0.35), rgba(70,102,255,0.1))`,
              zIndex: 0,
            }} />

            {STEPS.map((step, i) => (
              <FadeUp key={step.n} delay={i * 0.12}>
                <div
                  className="step-card"
                  style={{
                    padding: "32px 24px",
                    background: C.surface,
                    border: `1px solid ${C.border}`,
                    borderRadius: 18,
                    textAlign: "center",
                    position: "relative", zIndex: 1,
                  }}
                >
                  <div style={{
                    width: 56, height: 56, borderRadius: "50%",
                    background: "rgba(70,102,255,0.1)",
                    border: "1.5px solid rgba(70,102,255,0.25)",
                    color: C.primary,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 20px",
                    boxShadow: "0 0 20px rgba(70,102,255,0.12)",
                  }}>
                    {step.icon}
                  </div>
                  <div style={{
                    fontSize: 10, fontWeight: 700, color: C.text3,
                    letterSpacing: 1.5, marginBottom: 10, fontFamily: displayFont,
                  }}>
                    {step.n}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: C.text, marginBottom: 10, fontFamily: displayFont }}>
                    {step.title}
                  </h3>
                  <p style={{ fontSize: 13.5, color: C.text2, lineHeight: 1.68 }}>{step.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section style={{ padding: "24px 32px 100px" }}>
        <FadeUp>
          <div style={{
            maxWidth: 680, margin: "0 auto",
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 24,
            padding: "64px 48px",
            position: "relative", overflow: "hidden",
            boxShadow: "0 0 80px rgba(70,102,255,0.07)",
          }}>
            {/* Bg glow */}
            <div style={{
              position: "absolute", top: -100, left: "50%", transform: "translateX(-50%)",
              width: 400, height: 300,
              background: "radial-gradient(ellipse, rgba(70,102,255,0.1) 0%, transparent 70%)",
              filter: "blur(40px)", pointerEvents: "none",
            }} />
            <div style={{
              position: "absolute", bottom: -80, right: -60, width: 200, height: 200,
              background: "radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)",
              filter: "blur(30px)", pointerEvents: "none",
            }} />

            <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
              {/* Icon */}
              <div style={{
                width: 56, height: 56, borderRadius: 18,
                background: "rgba(70,102,255,0.1)",
                border: "1px solid rgba(70,102,255,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 28px",
                boxShadow: "0 0 24px rgba(70,102,255,0.15)",
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill={C.primary}><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
              </div>

              <h2 style={{
                fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 700,
                color: C.text, letterSpacing: -1, marginBottom: 16, lineHeight: 1.2,
                fontFamily: displayFont,
              }}>
                Sunum oluşturmaya{" "}
                <span style={{
                  background: "linear-gradient(135deg, #4666FF, #a78bfa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}>
                  hazır mısınız?
                </span>
              </h2>

              <p style={{ fontSize: 15, color: C.text2, maxWidth: 420, margin: "0 auto 36px", lineHeight: 1.68 }}>
                Ücretsiz hesap oluşturun ve AI destekli sunum deneyimini hemen keşfetmeye başlayın.
              </p>

              <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                <Link href="/register" className="cta-btn" style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "14px 30px", borderRadius: 12,
                  fontSize: 14, fontWeight: 600, color: "white", textDecoration: "none",
                  background: C.primary,
                  boxShadow: "0 4px 20px rgba(70,102,255,0.35)",
                }}>
                  Ücretsiz Başlayın
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
                </Link>
                <Link href="/login" className="ghost-btn" style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "14px 22px", borderRadius: 12,
                  fontSize: 14, fontWeight: 500, color: C.text2, textDecoration: "none",
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${C.border2}`,
                }}>
                  Giriş Yap
                </Link>
              </div>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{
        borderTop: `1px solid ${C.border}`,
        padding: "40px 40px 32px",
        background: C.bg2,
      }}>
        <div style={{
          maxWidth: 1080, margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 20,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: 8,
              background: C.primary,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "white",
              fontFamily: displayFont,
            }}>S</div>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: displayFont }}>SunuProje</span>
            <span style={{ fontSize: 12, color: C.text3, marginLeft: 8 }}>© 2026</span>
          </div>

          <div style={{ display: "flex", gap: 28 }}>
            {["Gizlilik", "Kullanım Şartları", "Destek"].map((item) => (
              <span
                key={item}
                style={{ fontSize: 12, color: C.text3, cursor: "pointer", transition: "color 0.15s" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = C.text2)}
                onMouseLeave={(e) => (e.currentTarget.style.color = C.text3)}
              >
                {item}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.text3 }}>
            <span>Powered by</span>
            <span style={{ fontWeight: 600, color: C.primary }}>Gemini</span>
            <span>&</span>
            <span style={{ fontWeight: 600, color: C.accent }}>GPT-4o</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
