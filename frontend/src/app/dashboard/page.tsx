"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

/* ─── Design Tokens ─────────────────────────────────────────────────── */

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
  danger:   "#ff4466",
  warning:  "#ffa94d",
} as const;

const DISPLAY = "'Space Grotesk', system-ui, sans-serif";

/* ─── Types ─────────────────────────────────────────────────────────── */

type Modal = "none" | "pricing" | "settings" | "templates";

/* ─── Mock data ─────────────────────────────────────────────────────── */

const RECENT = [
  { id: "1", title: "Yapay Zeka ve Gelecek",  slides: 12, date: "8 Mar 2026",  color: "#4666FF", tag: "Teknoloji" },
  { id: "2", title: "Startup Pitch Deck",      slides: 8,  date: "3 Mar 2026",  color: "#a78bfa", tag: "İş"       },
  { id: "3", title: "Veri Bilimi Raporu",       slides: 15, date: "27 Şub 2026", color: "#10d9a0", tag: "Analiz"  },
];

const TEMPLATES = [
  { id: "t1", title: "Startup Pitch",  desc: "Yatırımcı sunumu için hazır şablon", slides: 10, color: "#4666FF" },
  { id: "t2", title: "Akademik",       desc: "Araştırma ve tez sunumları",          slides: 12, color: "#10d9a0" },
  { id: "t3", title: "İş Raporu",      desc: "Kurumsal raporlama şablonu",          slides: 8,  color: "#a78bfa" },
  { id: "t4", title: "Ürün Lansmanı",  desc: "Yeni ürün tanıtım sunumu",           slides: 14, color: "#ffa94d" },
  { id: "t5", title: "Eğitim",         desc: "Ders ve seminer sunumları",           slides: 9,  color: "#ff4466" },
  { id: "t6", title: "Minimal",        desc: "Sade ve şık tasarım",                slides: 6,  color: "#8892a4" },
];

/* ─── Shared modal wrappers ─────────────────────────────────────────── */

function ModalBackdrop({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)" }} />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function ModalPanel({ children, maxWidth = 700 }: { children: React.ReactNode; maxWidth?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 16 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth, margin: "0 16px",
        background: C.surface,
        border: `1px solid ${C.border2}`,
        borderRadius: 22,
        boxShadow: "0 40px 80px -12px rgba(0,0,0,0.8), 0 0 60px rgba(70,102,255,0.06)",
        overflow: "hidden",
      }}
    >
      {children}
    </motion.div>
  );
}

function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "absolute", top: 16, right: 16,
        width: 30, height: 30, borderRadius: 8,
        background: "rgba(255,255,255,0.06)",
        border: `1px solid ${C.border}`,
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        color: C.text2, transition: "all 0.15s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = C.text; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = C.text2; }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    </button>
  );
}

/* ─── Pricing Modal ─────────────────────────────────────────────────── */

function PricingModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <ModalPanel maxWidth={680}>
        <CloseBtn onClick={onClose} />
        {/* Header */}
        <div style={{
          padding: "32px 36px 24px",
          borderBottom: `1px solid ${C.border}`,
          background: "radial-gradient(ellipse at 50% 0%, rgba(70,102,255,0.08) 0%, transparent 60%)",
          textAlign: "center",
        }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "4px 12px", borderRadius: 20,
            background: "rgba(70,102,255,0.1)", border: "1px solid rgba(70,102,255,0.2)",
            fontSize: 11, fontWeight: 600, color: C.primary, marginBottom: 14, fontFamily: DISPLAY,
          }}>
            ⚡ Planınızı Yükseltin
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: C.text, letterSpacing: -0.5, marginBottom: 8, fontFamily: DISPLAY }}>
            Sınırsız imkânlara kavuşun
          </h2>
          <p style={{ fontSize: 14, color: C.text2 }}>Profesyonel sunumlar için ihtiyacınız olan her şey</p>
        </div>

        {/* Plans */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, padding: "28px 36px" }}>
          {/* Free */}
          <div style={{
            padding: "24px 20px",
            background: C.bg2, border: `1.5px solid ${C.border}`, borderRadius: 16,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 4, fontFamily: DISPLAY }}>Free</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: C.text, letterSpacing: -1, marginBottom: 18, fontFamily: DISPLAY }}>
              ₺0<span style={{ fontSize: 14, fontWeight: 400, color: C.text3 }}>/ay</span>
            </div>
            {[
              { ok: true,  t: "3 sunum / ay" },
              { ok: true,  t: "AI slayt üretimi" },
              { ok: true,  t: "5 şablon" },
              { ok: false, t: "Sınırsız sunum" },
              { ok: false, t: "Özel şablonlar" },
              { ok: false, t: "Gelişmiş analitik" },
            ].map((f) => (
              <div key={f.t} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 10 }}>
                {f.ok
                  ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.success} strokeWidth="2" strokeLinecap="round"><polyline points="2,7 5.5,10.5 12,3"/></svg>
                  : <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.text3} strokeWidth="2" strokeLinecap="round"><path d="M3 11L11 3M3 3l8 8"/></svg>
                }
                <span style={{ color: f.ok ? C.text : C.text3 }}>{f.t}</span>
              </div>
            ))}
            <div style={{
              width: "100%", padding: "10px 0", borderRadius: 10, marginTop: 6,
              background: "rgba(255,255,255,0.05)", textAlign: "center",
              fontSize: 13, fontWeight: 600, color: C.text3,
            }}>
              Mevcut Plan
            </div>
          </div>

          {/* Pro */}
          <div style={{
            padding: "24px 20px",
            background: "rgba(70,102,255,0.06)",
            border: "1.5px solid rgba(70,102,255,0.3)",
            borderRadius: 16, position: "relative",
          }}>
            <div style={{
              position: "absolute", top: -1, right: 16,
              background: C.primary, color: "white",
              fontSize: 10, fontWeight: 700,
              padding: "3px 10px", borderRadius: "0 0 8px 8px",
              letterSpacing: 0.5, fontFamily: DISPLAY,
            }}>
              POPÜLER
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.primary, marginBottom: 4, fontFamily: DISPLAY }}>Pro</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: C.text, letterSpacing: -1, marginBottom: 18, fontFamily: DISPLAY }}>
              ₺149<span style={{ fontSize: 14, fontWeight: 400, color: C.text3 }}>/ay</span>
            </div>
            {["Sınırsız sunum", "Öncelikli AI üretim", "Tüm şablonlar", "Gelişmiş analitik", "PDF & PPTX export", "7/24 destek"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 10 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.primary} strokeWidth="2" strokeLinecap="round"><polyline points="2,7 5.5,10.5 12,3"/></svg>
                <span style={{ color: C.text }}>{t}</span>
              </div>
            ))}
            <button style={{
              width: "100%", padding: "10px 0", borderRadius: 10, marginTop: 6,
              background: C.primary, color: "white",
              fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
              boxShadow: "0 0 20px rgba(70,102,255,0.3)", fontFamily: DISPLAY,
            }}>
              Pro&apos;ya Geç →
            </button>
          </div>
        </div>
        <div style={{ textAlign: "center", paddingBottom: 20, fontSize: 12, color: C.text3 }}>
          İptal istediğiniz zaman · Kredi kartı gerekmez (beta)
        </div>
      </ModalPanel>
    </ModalBackdrop>
  );
}

/* ─── Settings Modal ────────────────────────────────────────────────── */

function SettingsModal({ onClose, userName, userEmail }: { onClose: () => void; userName: string; userEmail: string }) {
  const [tab, setTab] = useState<"profile" | "notifications" | "security">("profile");
  const [name, setName] = useState(userName);
  const [saved, setSaved] = useState(false);

  const inputStyle: React.CSSProperties = {
    width: "100%", height: 42, borderRadius: 9,
    background: "rgba(255,255,255,0.04)",
    border: `1.5px solid ${C.border2}`,
    color: C.text, padding: "0 12px", fontSize: 13,
    outline: "none", fontFamily: "inherit", transition: "border-color 0.15s",
    boxSizing: "border-box",
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <ModalPanel maxWidth={520}>
        <div style={{ padding: "20px 24px 0", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0, fontFamily: DISPLAY }}>Ayarlar</h2>
            <CloseBtn onClick={onClose} />
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {(["profile", "notifications", "security"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: "7px 14px", borderRadius: "8px 8px 0 0",
                background: "transparent", border: "none",
                borderBottom: tab === t ? `2px solid ${C.primary}` : "2px solid transparent",
                fontSize: 12, fontWeight: 600,
                color: tab === t ? C.primary : C.text3,
                cursor: "pointer", fontFamily: DISPLAY, transition: "all 0.15s",
              }}>
                {{ profile: "Profil", notifications: "Bildirimler", security: "Güvenlik" }[t]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: 24 }}>
          {tab === "profile" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 4 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: "50%",
                  background: C.primary,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, fontWeight: 700, color: "white", flexShrink: 0,
                  fontFamily: DISPLAY, boxShadow: "0 0 20px rgba(70,102,255,0.3)",
                }}>
                  {name.charAt(0).toUpperCase() || "?"}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{name || userName}</div>
                  <div style={{ fontSize: 12, color: C.text3 }}>{userEmail}</div>
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.text2, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Ad Soyad</label>
                <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(70,102,255,0.4)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = C.border2; }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.text2, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>E-posta</label>
                <input value={userEmail} disabled style={{ ...inputStyle, background: "rgba(255,255,255,0.02)", color: C.text3, cursor: "not-allowed" }} />
                <p style={{ fontSize: 11, color: C.text3, marginTop: 4 }}>E-posta değiştirilemez</p>
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "AI üretim tamamlandığında bildir", desc: "Slayt üretimi bittiğinde bildirim al", on: true },
                { label: "Haftalık özet e-postası",          desc: "Kullanım istatistikleri ve öneriler",  on: false },
                { label: "Yeni özellik duyuruları",          desc: "Platform güncellemeleri",              on: false },
              ].map((item) => (
                <div key={item.label} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 14px", background: C.bg2, borderRadius: 10, border: `1px solid ${C.border}`,
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>{item.desc}</div>
                  </div>
                  <div style={{
                    width: 36, height: 20, borderRadius: 10,
                    background: item.on ? "rgba(70,102,255,0.3)" : "rgba(255,255,255,0.08)",
                    border: item.on ? "1.5px solid rgba(70,102,255,0.4)" : `1.5px solid ${C.border}`,
                    position: "relative", cursor: "pointer", flexShrink: 0,
                  }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: "50%",
                      background: item.on ? C.primary : C.text3,
                      position: "absolute", top: 1, left: item.on ? 19 : 1,
                      transition: "all 0.2s",
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "security" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ padding: 14, background: "rgba(70,102,255,0.05)", border: "1px solid rgba(70,102,255,0.12)", borderRadius: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.primary, marginBottom: 4 }}>Şifre Değiştir</div>
                <p style={{ fontSize: 12, color: C.text2 }}>Şifrenizi değiştirmek için çıkış yapıp sıfırlama isteyin.</p>
              </div>
              <div style={{ padding: 14, background: C.bg2, borderRadius: 10, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 6 }}>Aktif Oturumlar</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: C.text2 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.success, boxShadow: "0 0 8px rgba(16,217,160,0.5)" }} />
                  Bu cihaz — Şu anda aktif
                </div>
              </div>
            </div>
          )}
        </div>

        {tab === "profile" && (
          <div style={{ padding: "0 24px 20px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button onClick={onClose} style={{
              padding: "8px 16px", borderRadius: 8,
              background: "transparent", border: `1px solid ${C.border}`,
              fontSize: 13, color: C.text2, cursor: "pointer", fontFamily: "inherit",
            }}>İptal</button>
            <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} style={{
              padding: "8px 20px", borderRadius: 8,
              background: saved ? C.success : C.primary,
              color: "white", fontSize: 13, fontWeight: 600,
              border: "none", cursor: "pointer", fontFamily: "inherit",
              transition: "background 0.2s",
              boxShadow: saved ? "0 0 16px rgba(16,217,160,0.3)" : "0 0 16px rgba(70,102,255,0.3)",
            }}>
              {saved ? "✓ Kaydedildi" : "Kaydet"}
            </button>
          </div>
        )}
      </ModalPanel>
    </ModalBackdrop>
  );
}

/* ─── Templates Modal ───────────────────────────────────────────────── */

function TemplatesModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  return (
    <ModalBackdrop onClose={onClose}>
      <ModalPanel maxWidth={720}>
        <div style={{ padding: "24px 28px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: C.text, margin: 0, fontFamily: DISPLAY }}>Şablonlar</h2>
            <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>Hazır tasarımlarla hızlı başlayın</p>
          </div>
          <CloseBtn onClick={onClose} />
        </div>
        <div style={{ padding: "20px 28px 28px", overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, maxHeight: "60vh" }}>
          {TEMPLATES.map((t) => (
            <div
              key={t.id}
              onClick={() => { router.push("/editor"); onClose(); }}
              style={{ padding: "18px 16px", background: C.bg2, border: `1px solid ${C.border}`, borderRadius: 13, cursor: "pointer", transition: "all 0.18s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${t.color}44`; e.currentTarget.style.boxShadow = `0 0 24px ${t.color}12`; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              <div style={{ aspectRatio: "16/9", borderRadius: 8, marginBottom: 12, background: `${t.color}14`, border: `1px solid ${t.color}25`, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: "22%", left: "12%", right: "12%", height: 5, borderRadius: 2, background: `${t.color}60` }} />
                <div style={{ position: "absolute", top: "46%", left: "12%", right: "25%", height: 3, borderRadius: 2, background: `${t.color}30` }} />
                <div style={{ position: "absolute", top: "60%", left: "12%", right: "32%", height: 3, borderRadius: 2, background: `${t.color}20` }} />
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 3, fontFamily: DISPLAY }}>{t.title}</div>
              <div style={{ fontSize: 11, color: C.text3, marginBottom: 6 }}>{t.desc}</div>
              <div style={{ fontSize: 10, color: t.color, fontWeight: 600 }}>{t.slides} slayt</div>
            </div>
          ))}
        </div>
      </ModalPanel>
    </ModalBackdrop>
  );
}

/* ─── Main Dashboard ────────────────────────────────────────────────── */

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [modal, setModal] = useState<Modal>("none");
  const userMenuRef = useRef<HTMLDivElement>(null);

  const userName    = session?.user?.name  ?? "Kullanıcı";
  const userEmail   = session?.user?.email ?? "";
  const userInitial = userName.charAt(0).toUpperCase();
  const userPlan: "free" | "pro" = userEmail.includes("admin") ? "pro" : "free";
  const firstName   = userName.split(" ")[0] ?? userName;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setShowUserMenu(false);
    }
    if (showUserMenu) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  const ACTIONS = [
    {
      title: "AI ile Oluştur", desc: "Konu yaz, AI kaynak destekli slaytlar üretsin",
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="#4666FF"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>,
      color: "#4666FF", glow: "rgba(70,102,255,0.15)", badge: null,
      onClick: () => router.push("/editor?mode=ai"),
    },
    {
      title: "Metin Yapıştır", desc: "Notlarını slaytlara dönüştür",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10d9a0" strokeWidth="1.7" strokeLinecap="round"><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M8 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2h-2"/><path d="M8 12h8M8 16h5"/></svg>,
      color: "#10d9a0", glow: "rgba(16,217,160,0.12)", badge: null,
      onClick: () => router.push("/editor?mode=paste"),
    },
    {
      title: "Şablondan Başla", desc: "Hazır profesyonel tasarım",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
      color: "#a78bfa", glow: "rgba(167,139,250,0.12)", badge: null,
      onClick: () => setModal("templates"),
    },
    {
      title: "Boş Sunum", desc: "Kanvastan sıfırdan başla",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffa94d" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M12 8v8M8 12h8"/></svg>,
      color: "#ffa94d", glow: "rgba(255,169,77,0.12)", badge: null,
      onClick: () => router.push("/editor?mode=blank"),
    },
    {
      title: "PDF'den Oluştur", desc: "PDF yükle, slaytlara dönüştür",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff4466" strokeWidth="1.7" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"/><polyline points="14 2 14 8 20 8"/></svg>,
      color: "#ff4466", glow: "rgba(255,68,102,0.1)", badge: "Yakında",
      onClick: () => {},
    },
    {
      title: "Rakip Analizi", desc: "Rakip sunumları analiz et",
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8892a4" strokeWidth="1.7" strokeLinecap="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>,
      color: "#8892a4", glow: "rgba(136,146,164,0.08)", badge: "Sprint 3",
      onClick: () => {},
    },
  ];

  const getHour = () => {
    const h = new Date().getHours();
    if (h < 12) return "Günaydın";
    if (h < 18) return "İyi günler";
    return "İyi akşamlar";
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Inter', system-ui, sans-serif", color: C.text }}>
      <style>{`
        @keyframes pulse-ring { 0% { transform: scale(0.9); opacity: 0.7; } 100% { transform: scale(1.45); opacity: 0; } }
        .action-card { transition: all 0.2s ease; }
        .action-card:hover { transform: translateY(-2px); }
        .pres-row:hover { background: rgba(255,255,255,0.03) !important; }
        .pres-row { transition: background 0.12s; }
        .menu-item:hover { background: rgba(255,255,255,0.06) !important; }
        .menu-item { transition: background 0.12s; }
        .danger-item:hover { background: rgba(255,68,102,0.08) !important; }
        .danger-item { transition: background 0.12s; }
      `}</style>

      {/* Modals */}
      {modal === "pricing"   && <PricingModal   onClose={() => setModal("none")} />}
      {modal === "settings"  && <SettingsModal  onClose={() => setModal("none")} userName={userName} userEmail={userEmail} />}
      {modal === "templates" && <TemplatesModal onClose={() => setModal("none")} />}

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{
          position: "sticky", top: 0, zIndex: 40, height: 56,
          background: "rgba(8,10,18,0.88)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", padding: "0 28px",
        }}
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{
            width: 30, height: 30, borderRadius: 9, background: C.primary,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "white", fontFamily: DISPLAY,
            boxShadow: "0 0 14px rgba(70,102,255,0.3)",
          }}>S</div>
          <span style={{ fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: -0.3, fontFamily: DISPLAY }}>SunuProje</span>
        </Link>

        <div style={{ flex: 1 }} />

        {/* New Presentation */}
        <button
          onClick={() => router.push("/editor")}
          style={{
            marginRight: 14, padding: "7px 16px", borderRadius: 9,
            background: C.primary, color: "white", fontSize: 13, fontWeight: 600,
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
            boxShadow: "0 0 18px rgba(70,102,255,0.25)",
            transition: "box-shadow 0.2s", fontFamily: "inherit",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 28px rgba(70,102,255,0.45)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 18px rgba(70,102,255,0.25)"; }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Yeni Sunum
        </button>

        {/* User button */}
        <div ref={userMenuRef} style={{ position: "relative" }}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{ display: "flex", alignItems: "center", background: "transparent", border: "none", cursor: "pointer", padding: 0, position: "relative" }}
          >
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: C.primary,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, color: "white", fontFamily: DISPLAY,
              boxShadow: "0 0 14px rgba(70,102,255,0.25)",
            }}>
              {userInitial}
            </div>
            <div
              onClick={(e) => { e.stopPropagation(); if (userPlan === "free") setModal("pricing"); }}
              style={{
                position: "absolute", bottom: -4, right: -4,
                padding: "2px 5px", borderRadius: 5,
                background: userPlan === "pro" ? C.primary : C.surface2,
                color: userPlan === "pro" ? "white" : C.text3,
                fontSize: 7.5, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
                border: `2px solid ${C.bg}`,
                cursor: userPlan === "free" ? "pointer" : "default", fontFamily: DISPLAY,
              }}
            >
              {userPlan}
            </div>
          </button>

          {/* Dropdown */}
          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: "absolute", top: 46, right: 0, width: 240,
                  background: C.surface, border: `1px solid ${C.border2}`,
                  borderRadius: 16, padding: 6, zIndex: 50,
                  boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
                }}
              >
                {/* Info */}
                <div style={{ padding: "10px 12px 8px" }}>
                  <div style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>{userName}</div>
                  <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>{userEmail}</div>
                  <button
                    onClick={() => { setShowUserMenu(false); if (userPlan === "free") setModal("pricing"); }}
                    style={{
                      marginTop: 8,
                      display: "inline-flex", alignItems: "center", gap: 5,
                      padding: "3px 8px", borderRadius: 6,
                      background: userPlan === "pro" ? "rgba(70,102,255,0.1)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${userPlan === "pro" ? "rgba(70,102,255,0.2)" : C.border}`,
                      fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
                      color: userPlan === "pro" ? C.primary : C.text3,
                      cursor: userPlan === "free" ? "pointer" : "default",
                      fontFamily: DISPLAY, textTransform: "uppercase",
                    }}
                  >
                    {userPlan === "free"
                      ? <><span>Free Plan</span><span style={{ color: C.primary }}>→ Pro</span></>
                      : <>⚡ Pro Plan</>
                    }
                  </button>
                </div>

                <div style={{ height: 1, background: C.border, margin: "4px 0" }} />

                {[
                  { label: "Profilim", onClick: () => { setShowUserMenu(false); setModal("settings"); } },
                  { label: "Ayarlar",  onClick: () => { setShowUserMenu(false); setModal("settings"); } },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className="menu-item"
                    style={{
                      width: "100%", padding: "8px 12px", borderRadius: 8,
                      background: "transparent", border: "none",
                      color: C.text2, fontSize: 13, fontWeight: 500,
                      cursor: "pointer", textAlign: "left",
                      display: "flex", alignItems: "center", gap: 9,
                      fontFamily: "inherit",
                    }}
                  >
                    {item.label}
                  </button>
                ))}

                <div style={{ height: 1, background: C.border, margin: "4px 0" }} />

                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="danger-item"
                  style={{
                    width: "100%", padding: "8px 12px", borderRadius: 8,
                    background: "transparent", border: "none",
                    color: C.danger, fontSize: 13, fontWeight: 500,
                    cursor: "pointer", textAlign: "left",
                    display: "flex", alignItems: "center", gap: 9,
                    fontFamily: "inherit",
                  }}
                >
                  Çıkış Yap
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* ── Content ── */}
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 28px 80px" }}>

        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ marginBottom: 40 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: C.text, margin: 0, letterSpacing: -0.5, fontFamily: DISPLAY }}>
                {getHour()}, {firstName} 👋
              </h1>
              <p style={{ fontSize: 14, color: C.text2, marginTop: 6 }}>
                Bugün ne oluşturmak istersiniz?
              </p>
            </div>
            <div style={{ flex: 1 }} />
            {/* Mini stats */}
            <div style={{
              display: "flex", gap: 16,
              padding: "12px 18px",
              background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12,
            }}>
              {[
                { val: RECENT.length, label: "Sunum" },
                { val: RECENT.reduce((a, r) => a + r.slides, 0), label: "Slayt" },
              ].map((s) => (
                <div key={s.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: C.primary, fontFamily: DISPLAY, lineHeight: 1 }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: C.text3, marginTop: 3 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Quick Actions Bento ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 48 }}>
          {ACTIONS.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.06 + i * 0.05 }}
            >
              <div
                onClick={item.onClick}
                className="action-card"
                style={{
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                  borderRadius: 14,
                  padding: "22px 20px",
                  cursor: item.badge ? "default" : "pointer",
                  opacity: item.badge ? 0.65 : 1,
                  position: "relative", overflow: "hidden",
                  boxShadow: "none",
                }}
                onMouseEnter={(e) => {
                  if (item.badge) return;
                  e.currentTarget.style.borderColor = `${item.color}44`;
                  e.currentTarget.style.boxShadow = `0 0 40px ${item.glow}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = C.border;
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {item.badge && (
                  <div style={{
                    position: "absolute", top: 10, right: 10,
                    padding: "2px 7px", borderRadius: 5,
                    background: "rgba(255,255,255,0.06)",
                    fontSize: 9, fontWeight: 700, letterSpacing: 0.3,
                    color: C.text3, fontFamily: DISPLAY,
                  }}>
                    {item.badge}
                  </div>
                )}
                <div style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: `${item.color}14`,
                  border: `1px solid ${item.color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 14,
                }}>
                  {item.icon}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 4, fontFamily: DISPLAY }}>{item.title}</div>
                <div style={{ fontSize: 12, color: C.text2, lineHeight: 1.55 }}>{item.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Recent Presentations ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.38 }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0, fontFamily: DISPLAY }}>Son Sunumlarınız</h2>
            <Link href="/editor" style={{
              fontSize: 12, fontWeight: 600, color: C.primary,
              textDecoration: "none", display: "flex", alignItems: "center", gap: 4,
            }}>
              Tümünü Gör
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </Link>
          </div>

          {RECENT.length === 0 ? (
            <div style={{
              background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14,
              padding: "52px 24px", textAlign: "center",
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.text3} strokeWidth="1.7" strokeLinecap="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>
                </svg>
              </div>
              <p style={{ fontSize: 14, fontWeight: 600, color: C.text2, marginBottom: 6 }}>Henüz sunum yok</p>
              <p style={{ fontSize: 13, color: C.text3 }}>İlk sunumunuzu oluşturmaya başlayın.</p>
            </div>
          ) : (
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
              {RECENT.map((p, i) => (
                <Link key={p.id} href="/editor" style={{ textDecoration: "none", color: "inherit" }}>
                  <div
                    className="pres-row"
                    style={{
                      padding: "14px 20px",
                      borderBottom: i < RECENT.length - 1 ? `1px solid ${C.border}` : "none",
                      display: "flex", alignItems: "center", gap: 14,
                      cursor: "pointer",
                      background: "transparent",
                    }}
                  >
                    {/* Slide thumbnail */}
                    <div style={{
                      width: 56, height: 35, borderRadius: 6, flexShrink: 0,
                      background: `${p.color}14`,
                      border: `1px solid ${p.color}28`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      position: "relative", overflow: "hidden",
                    }}>
                      <div style={{ position: "absolute", top: "25%", left: "14%", right: "14%", height: 4, borderRadius: 1, background: `${p.color}60` }} />
                      <div style={{ position: "absolute", top: "52%", left: "14%", right: "28%", height: 2.5, borderRadius: 1, background: `${p.color}30` }} />
                      <div style={{ position: "absolute", top: "68%", left: "14%", right: "38%", height: 2.5, borderRadius: 1, background: `${p.color}20` }} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: DISPLAY }}>{p.title}</div>
                      <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>
                        {p.slides} slayt · {p.date}
                      </div>
                    </div>

                    <div style={{
                      padding: "3px 9px", borderRadius: 6,
                      background: `${p.color}12`,
                      border: `1px solid ${p.color}25`,
                      fontSize: 11, fontWeight: 600, color: p.color,
                    }}>
                      {p.tag}
                    </div>

                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.text3} strokeWidth="2" strokeLinecap="round">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Upgrade banner (free plan) ── */}
        {userPlan === "free" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.52 }}
            style={{ marginTop: 28 }}
          >
            <div
              onClick={() => setModal("pricing")}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 20px",
                background: "rgba(70,102,255,0.05)",
                border: "1px solid rgba(70,102,255,0.15)",
                borderRadius: 12, cursor: "pointer",
                transition: "border-color 0.15s, box-shadow 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(70,102,255,0.3)"; e.currentTarget.style.boxShadow = "0 0 32px rgba(70,102,255,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(70,102,255,0.15)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: "rgba(70,102,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={C.primary}><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: DISPLAY }}>Pro&apos;ya geçin, sınırsız sunum oluşturun</div>
                  <div style={{ fontSize: 12, color: C.text3, marginTop: 2 }}>Ayda 3 sunumun ötesine geçin · ₺149/ay</div>
                </div>
              </div>
              <div style={{
                padding: "7px 16px", borderRadius: 9,
                background: C.primary, color: "white",
                fontSize: 12, fontWeight: 600, flexShrink: 0,
                boxShadow: "0 0 16px rgba(70,102,255,0.3)",
                fontFamily: DISPLAY,
              }}>
                Yükselt →
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
