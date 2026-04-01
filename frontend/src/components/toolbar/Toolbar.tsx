"use client";

import { useState, useRef, useEffect } from "react";
import { usePresentationStore, useCurrentSlide } from "@/stores/presentationStore";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

export default function Toolbar() {
  const slide = useCurrentSlide();
  const focusChat = usePresentationStore((s) => s.setFocusChatInput);
  const aiChatOpen = usePresentationStore((s) => s.aiChatOpen);
  const setAiChatOpen = usePresentationStore((s) => s.setAiChatOpen);
  const setShowSettings = usePresentationStore((s) => s.setShowEditorSettings);
  const title = usePresentationStore((s) => s.presentation.title);
  const setTitle = usePresentationStore((s) => s.updateTitle);
  const presentation = usePresentationStore((s) => s.presentation);
  const sidebarOpen = usePresentationStore((s) => s.sidebarOpen);
  const setSidebarOpen = usePresentationStore((s) => s.setSidebarOpen);
  const undo = usePresentationStore.temporal.getState().undo;
  const redo = usePresentationStore.temporal.getState().redo;
  const { data: session } = useSession();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [toast, setToast] = useState("");
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userInitial = session?.user?.name?.charAt(0).toUpperCase() ?? "?";
  const userName = session?.user?.name ?? "Kullanıcı";
  const userEmail = session?.user?.email ?? "";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    if (showUserMenu) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function handleDownload() {
    const data = JSON.stringify(presentation, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "sunum"}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Sunum indirildi!");
  }

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showToast("Link kopyalandı!");
    }).catch(() => {
      showToast("Link kopyalanamadı.");
    });
  }

  if (!slide) return null;

  return (
    <>
      <header style={{
        height: 52,
        background: "white",
        borderBottom: "1px solid #e5e7eb",
        display: "flex", alignItems: "center",
        padding: "0 12px", gap: 0, flexShrink: 0, userSelect: "none",
      }}>
        {/* ── Left section: Logo + Sidebar toggle + Title ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, flex: "0 1 auto" }}>
          <Link href="/dashboard" style={{
            width: 32, height: 32, borderRadius: 9,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, color: "white", textDecoration: "none", flexShrink: 0,
            boxShadow: "0 2px 8px rgba(99,102,241,0.2)",
          }}>S</Link>

          {/* Sidebar toggle */}
          <TbBtn
            tip={sidebarOpen ? "Paneli Gizle" : "Paneli Göster"}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            active={sidebarOpen}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <path d="M9 3v18"/>
            </svg>
          </TbBtn>

          <div style={{ width: 1, height: 20, background: "#e5e7eb", margin: "0 4px", flexShrink: 0 }} />

          {/* Title */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Başlıksız Sunum"
            style={{
              background: "transparent", color: "#111827",
              fontSize: 14, fontWeight: 600, border: "none", outline: "none",
              width: 220, padding: "6px 10px", borderRadius: 8,
              transition: "all 0.15s",
            }}
            onFocus={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
            onBlur={(e) => { e.currentTarget.style.background = "transparent"; }}
          />
        </div>

        {/* ── Center section: Editing tools ── */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <TbBtn tip="Geri Al (⌘Z)" onClick={() => undo()}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10h13a4 4 0 010 8H8"/><path d="M7 6L3 10l4 4"/></svg>
          </TbBtn>
          <TbBtn tip="İleri Al (⌘⇧Z)" onClick={() => redo()}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10H8a4 4 0 000 8h8"/><path d="M17 6l4 4-4 4"/></svg>
          </TbBtn>

          <div style={{ width: 1, height: 20, background: "#e5e7eb", margin: "0 8px", flexShrink: 0 }} />

          {/* AI Generate */}
          <button
            onClick={() => { if (!aiChatOpen) setAiChatOpen(true); focusChat(true); }}
            style={{
              height: 32, padding: "0 14px",
              background: "linear-gradient(135deg, #6366f1, #7c3aed)",
              border: "none",
              color: "white", fontSize: 12, fontWeight: 600,
              borderRadius: 8, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
              transition: "all 0.15s", flexShrink: 0,
              boxShadow: "0 2px 10px rgba(99,102,241,0.25)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(99,102,241,0.35)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 2px 10px rgba(99,102,241,0.25)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12l-1.5-4.5L0 6l4.5-1.5z"/></svg>
            AI ile Üret
          </button>
        </div>

        {/* ── Right section: Actions + User ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <TbBtn tip="İndir" onClick={handleDownload}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </TbBtn>
          <TbBtn tip="Paylaş" onClick={handleShare}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
          </TbBtn>

          {/* Sunum Modu */}
          <button
            onClick={() => showToast("Sunum modu yakında!")}
            style={{
              height: 32, padding: "0 14px", marginLeft: 4,
              background: "#111827", border: "none",
              color: "white", fontSize: 12, fontWeight: 600,
              borderRadius: 8, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
              transition: "all 0.15s", flexShrink: 0,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#1f2937"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#111827"; }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Sunum
          </button>

          <div style={{ width: 1, height: 20, background: "#e5e7eb", margin: "0 6px", flexShrink: 0 }} />

          {/* User avatar */}
          <div ref={userMenuRef} style={{ position: "relative" }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color: "white", cursor: "pointer",
                border: "2px solid white",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                flexShrink: 0,
              }}
            >
              {userInitial}
            </button>
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: "absolute", top: 40, right: 0, width: 220,
                    background: "white",
                    border: "1px solid #e5e7eb", borderRadius: 14,
                    padding: 6, zIndex: 50,
                    boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                  }}
                >
                  <div style={{ padding: "10px 12px 4px" }}>
                    <div style={{ fontSize: 13, color: "#111827", fontWeight: 600 }}>{userName}</div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>{userEmail}</div>
                  </div>
                  <div style={{ height: 1, background: "#f3f4f6", margin: "6px 0" }} />
                  <DropBtn
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>}
                    label="Ayarlar"
                    onClick={() => { setShowUserMenu(false); setShowSettings(true); }}
                  />
                  <div style={{ height: 1, background: "#f3f4f6", margin: "4px 0" }} />
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    style={{
                      width: "100%", padding: "8px 12px", borderRadius: 8,
                      background: "transparent", border: "none",
                      color: "#ef4444", fontSize: 13, fontWeight: 500,
                      cursor: "pointer", textAlign: "left",
                      display: "flex", alignItems: "center", gap: 8,
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.05)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Çıkış Yap
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "fixed", top: 64, left: "50%", transform: "translateX(-50%)",
              zIndex: 200, padding: "10px 20px", borderRadius: 10,
              background: "#111827", color: "white",
              boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
              fontSize: 13, fontWeight: 500,
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Sub-components ────────────────────────────────────

function TbBtn({ tip, onClick, children, active }: { tip: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={tip}
      style={{
        width: 34, height: 34,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: active ? "#6366f1" : "#6b7280",
        background: active ? "rgba(99,102,241,0.08)" : "transparent",
        border: "none", borderRadius: 8, cursor: "pointer",
        transition: "all 0.12s", flexShrink: 0,
      }}
      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.color = "#111827"; e.currentTarget.style.background = "#f3f4f6"; } }}
      onMouseLeave={(e) => { if (!active) { e.currentTarget.style.color = "#6b7280"; e.currentTarget.style.background = "transparent"; } }}
    >
      {children}
    </button>
  );
}

function DropBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", padding: "8px 12px", borderRadius: 8,
        background: "transparent", border: "none",
        color: "#374151", fontSize: 13, fontWeight: 500,
        cursor: "pointer", textAlign: "left",
        display: "flex", alignItems: "center", gap: 8,
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#f3f4f6"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {icon}
      {label}
    </button>
  );
}
