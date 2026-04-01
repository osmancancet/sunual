"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

const C = {
  bg: "#080a12",
  surface: "#141620",
  surface2: "#1c1f2e",
  primary: "#4666FF",
  text: "#e8ebf4",
  text2: "#8892a4",
  text3: "#4a5268",
  border: "rgba(255,255,255,0.07)",
  border2: "rgba(255,255,255,0.12)",
  success: "#10d9a0",
  danger: "#ff4466",
} as const;

const DISPLAY = "'Space Grotesk', system-ui, sans-serif";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error || !result?.ok) {
        setError("E-posta veya şifre hatalı.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", height: 46, borderRadius: 10,
    background: "rgba(255,255,255,0.04)",
    border: `1.5px solid ${C.border2}`,
    color: C.text, padding: "0 14px", fontSize: 14,
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
    fontFamily: "inherit",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        .auth-input:focus {
          border-color: rgba(70,102,255,0.55) !important;
          box-shadow: 0 0 0 3px rgba(70,102,255,0.1) !important;
        }
      `}</style>

      {/* Dot grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: `radial-gradient(rgba(70,102,255,0.06) 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
        maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)",
      }} />

      {/* Orbs */}
      <div style={{
        position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)",
        width: 500, height: 350,
        background: "radial-gradient(ellipse, rgba(70,102,255,0.08) 0%, transparent 70%)",
        filter: "blur(40px)", pointerEvents: "none",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 400, margin: "0 20px" }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-block" }}>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: C.primary,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, fontWeight: 700, color: "white",
                fontFamily: DISPLAY,
                boxShadow: "0 0 24px rgba(70,102,255,0.35)",
                position: "relative", zIndex: 1,
              }}>S</div>
              <div style={{
                position: "absolute", inset: -4, borderRadius: 18,
                border: "1px solid rgba(70,102,255,0.25)",
                animation: "none",
              }} />
            </div>
          </Link>
          <div style={{ marginTop: 16 }}>
            <h1 style={{
              fontSize: 22, fontWeight: 700, color: C.text,
              letterSpacing: -0.5, marginBottom: 6, fontFamily: DISPLAY,
            }}>
              Tekrar Hoş Geldiniz
            </h1>
            <p style={{ fontSize: 13, color: C.text2 }}>Hesabınıza giriş yapın</p>
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 20,
          padding: "32px 28px",
          boxShadow: "0 0 60px rgba(0,0,0,0.4), 0 0 40px rgba(70,102,255,0.05)",
        }}>
          {registered && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: "10px 14px",
                background: "rgba(16,217,160,0.07)",
                border: "1px solid rgba(16,217,160,0.18)",
                borderRadius: 10, fontSize: 13, color: C.success,
                marginBottom: 20, textAlign: "center",
              }}
            >
              ✓ Hesabınız oluşturuldu! Giriş yapabilirsiniz.
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>
                E-posta
              </label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@sunuproje.com"
                required className="auth-input"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>
                Şifre
              </label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required className="auth-input"
                style={inputStyle}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: "10px 14px",
                  background: "rgba(255,68,102,0.07)",
                  border: "1px solid rgba(255,68,102,0.18)",
                  borderRadius: 10, fontSize: 13, color: C.danger,
                }}
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", height: 46, borderRadius: 11,
                background: loading ? "rgba(70,102,255,0.5)" : C.primary,
                color: "white", fontSize: 14, fontWeight: 600, border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 0 24px rgba(70,102,255,0.35)",
                marginTop: 4,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.2s",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLElement).style.boxShadow = "0 0 32px rgba(70,102,255,0.5)"; }}
              onMouseLeave={(e) => { if (!loading) (e.currentTarget as HTMLElement).style.boxShadow = "0 0 24px rgba(70,102,255,0.35)"; }}
            >
              {loading && (
                <svg width="16" height="16" viewBox="0 0 24 24" style={{ animation: "spin 0.8s linear infinite" }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" fill="none" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              )}
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 22, fontSize: 13, color: C.text2 }}>
            Hesabınız yok mu?{" "}
            <Link href="/register" style={{ fontWeight: 600, textDecoration: "none", color: C.primary }}>
              Ücretsiz Kaydolun
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div style={{
          marginTop: 14,
          padding: "14px 18px",
          background: "rgba(70,102,255,0.05)",
          border: "1px solid rgba(70,102,255,0.1)",
          borderRadius: 14,
        }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: C.primary, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
            Demo Hesabı
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              { email: "demo@sunuproje.com", pass: "demo123" },
              { email: "admin@sunuproje.com", pass: "admin123" },
            ].map((cred) => (
              <button
                key={cred.email}
                type="button"
                onClick={() => { setEmail(cred.email); setPassword(cred.pass); }}
                style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "7px 10px", borderRadius: 8,
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${C.border}`,
                  cursor: "pointer", fontSize: 11.5, fontFamily: "inherit",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(70,102,255,0.08)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              >
                <span style={{ color: C.text2 }}>{cred.email}</span>
                <span style={{ color: C.text3, fontFamily: "monospace" }}>{cred.pass}</span>
              </button>
            ))}
          </div>
          <p style={{ fontSize: 10, color: C.text3, marginTop: 6 }}>Tıklayarak otomatik doldur</p>
        </div>
      </motion.div>
    </div>
  );
}
