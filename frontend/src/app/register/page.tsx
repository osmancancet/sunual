"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

const C = {
  bg:      "#080a12",
  surface: "#141620",
  primary: "#4666FF",
  text:    "#e8ebf4",
  text2:   "#8892a4",
  text3:   "#4a5268",
  border:  "rgba(255,255,255,0.07)",
  border2: "rgba(255,255,255,0.12)",
  success: "#10d9a0",
  danger:  "#ff4466",
} as const;

const DISPLAY = "'Space Grotesk', system-ui, sans-serif";

export default function RegisterPage() {
  const router = useRouter();

  const [name,            setName]            = useState("");
  const [email,           setEmail]           = useState("");
  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error,           setError]           = useState("");
  const [loading,         setLoading]         = useState(false);

  const pwChecks = useMemo(() => ({
    length: password.length >= 8,
    letter: /[a-zA-Z]/.test(password),
    number: /[0-9]/.test(password),
  }), [password]);

  const pwValid = pwChecks.length && pwChecks.letter && pwChecks.number;
  const pwMatch = password === confirmPassword && confirmPassword.length > 0;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!pwValid) { setError("Şifre gereksinimlerini karşılayın."); return; }
    if (!pwMatch)  { setError("Şifreler eşleşmiyor."); return; }
    setLoading(true);
    try {
      const res  = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Kayıt sırasında bir hata oluştu."); setLoading(false); return; }
      router.push("/login?registered=true");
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
    outline: "none", transition: "border-color 0.15s, box-shadow 0.15s",
    fontFamily: "inherit",
  };

  const checkItem = (ok: boolean, label: string) => (
    <span style={{
      display: "flex", alignItems: "center", gap: 4,
      fontSize: 11, color: ok ? C.success : C.text3,
      transition: "color 0.15s",
    }}>
      {ok
        ? <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke={C.success} strokeWidth="2.5" strokeLinecap="round"><polyline points="2,6 5,9 10,3"/></svg>
        : <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="6" cy="6" r="4" strokeOpacity="0.4"/></svg>
      }
      {label}
    </span>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <style>{`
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

      {/* Orb */}
      <div style={{
        position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)",
        width: 500, height: 350,
        background: "radial-gradient(ellipse, rgba(70,102,255,0.08) 0%, transparent 70%)",
        filter: "blur(40px)", pointerEvents: "none",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420, margin: "24px 20px" }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-block" }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: C.primary,
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, fontWeight: 700, color: "white",
              fontFamily: DISPLAY,
              boxShadow: "0 0 24px rgba(70,102,255,0.35)",
            }}>S</div>
          </Link>
          <div style={{ marginTop: 16 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: -0.5, marginBottom: 6, fontFamily: DISPLAY }}>
              Hesap Oluşturun
            </h1>
            <p style={{ fontSize: 13, color: C.text2 }}>Ücretsiz hesabınızı oluşturup hemen başlayın</p>
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 20,
          padding: "32px 28px",
          boxShadow: "0 0 60px rgba(0,0,0,0.4), 0 0 40px rgba(70,102,255,0.04)",
        }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Name */}
            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>Ad Soyad</label>
              <input
                type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="Adınız Soyadınız" required minLength={2}
                className="auth-input" style={inputStyle}
              />
            </div>

            {/* Email */}
            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>E-posta</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@sunuproje.com" required
                className="auth-input" style={inputStyle}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>Şifre</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 8 karakter" required
                className="auth-input" style={inputStyle}
              />
              {password.length > 0 && (
                <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
                  {checkItem(pwChecks.length, "8+ karakter")}
                  {checkItem(pwChecks.letter, "Harf")}
                  {checkItem(pwChecks.number, "Rakam")}
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label style={{ display: "block", fontSize: 12, color: C.text2, fontWeight: 600, marginBottom: 7, letterSpacing: 0.3 }}>Şifre Tekrar</label>
              <input
                type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Şifrenizi tekrar girin" required
                className="auth-input"
                style={{
                  ...inputStyle,
                  borderColor: confirmPassword.length > 0
                    ? (pwMatch ? "rgba(16,217,160,0.4)" : "rgba(255,68,102,0.35)")
                    : (C.border2 as string),
                }}
              />
              {confirmPassword.length > 0 && !pwMatch && (
                <p style={{ fontSize: 11, color: C.danger, marginTop: 6 }}>Şifreler eşleşmiyor</p>
              )}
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
              {loading ? "Kayıt olunuyor..." : "Kayıt Ol"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 22, fontSize: 13, color: C.text2 }}>
            Zaten hesabınız var mı?{" "}
            <Link href="/login" style={{ fontWeight: 600, textDecoration: "none", color: C.primary }}>
              Giriş Yapın
            </Link>
          </p>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 11, color: C.text3, lineHeight: 1.6 }}>
          Kaydolarak{" "}
          <span style={{ color: C.text2, cursor: "pointer" }}>Kullanım Şartları</span>
          {" "}ve{" "}
          <span style={{ color: C.text2, cursor: "pointer" }}>Gizlilik Politikası</span>
          &apos;nı kabul etmiş olursunuz.
        </p>
      </motion.div>
    </div>
  );
}
