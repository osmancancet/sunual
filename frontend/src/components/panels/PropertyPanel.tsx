"use client";

import { usePresentationStore, useSelectedElement, useCurrentSlide } from "@/stores/presentationStore";
import type { TextContent, CodeContent, ImageContent } from "@/types/slide";

export default function PropertyPanel() {
  const open = usePresentationStore((s) => s.propertyPanelOpen);
  const el = useSelectedElement();
  const slide = useCurrentSlide();
  const upEl = usePresentationStore((s) => s.updateElement);
  const upContent = usePresentationStore((s) => s.updateElementContent);
  const rm = usePresentationStore((s) => s.removeElement);
  const updateBg = usePresentationStore((s) => s.updateSlideBackground);

  if (!open || !slide) return null;

  // No element selected — show slide properties
  if (!el) {
    return (
      <div style={{
        width: 260, display: "flex", flexDirection: "column", height: "100%",
        overflowY: "auto", flexShrink: 0, background: "white",
        borderLeft: "1px solid #e5e7eb",
      }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="3"/></svg>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Slayt</span>
        </div>
        <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 16 }}>
          <Sec title="Arka Plan">
            <Label>Renk</Label>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input
                type="color"
                value={slide.background.type === "solid" ? slide.background.value : "#1a1a2e"}
                onChange={(e) => updateBg(slide.id, { type: "solid", value: e.target.value })}
                style={{ width: 36, height: 36, borderRadius: 8, cursor: "pointer", background: "transparent", border: "1px solid #e5e7eb", padding: 2 }}
              />
              <input
                type="text"
                value={slide.background.type === "solid" ? slide.background.value : "#1a1a2e"}
                onChange={(e) => updateBg(slide.id, { type: "solid", value: e.target.value })}
                style={{
                  flex: 1, height: 36, background: "#f8f9fc", border: "1px solid #e5e7eb",
                  borderRadius: 8, padding: "0 10px", fontSize: 12, color: "#374151",
                  fontFamily: "monospace", outline: "none",
                }}
              />
            </div>
            {/* Preset colors */}
            <div style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
              {["#1a1a2e", "#0f172a", "#111827", "#1e1b4b", "#ffffff", "#f8fafc", "#0c4a6e", "#14532d"].map((c) => (
                <button
                  key={c}
                  onClick={() => updateBg(slide.id, { type: "solid", value: c })}
                  style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: c,
                    border: slide.background.value === c ? "2px solid #6366f1" : `1px solid ${c === "#ffffff" || c === "#f8fafc" ? "#e5e7eb" : "transparent"}`,
                    cursor: "pointer", transition: "all 0.12s",
                  }}
                />
              ))}
            </div>
          </Sec>
          <Sec title="Notlar">
            <textarea
              value={slide.notes}
              onChange={(e) => usePresentationStore.getState().updateSlideNotes(slide.id, e.target.value)}
              placeholder="Sunum notları yazın..."
              rows={4}
              style={{
                width: "100%", background: "#f8f9fc", border: "1px solid #e5e7eb",
                borderRadius: 8, padding: "8px 10px", fontSize: 12, color: "#374151",
                outline: "none", resize: "vertical", fontFamily: "inherit", lineHeight: 1.5,
              }}
            />
          </Sec>
        </div>
      </div>
    );
  }

  const uc = (field: string, value: string | number | boolean) => upContent(slide.id, el.id, { [field]: value });

  return (
    <div style={{
      width: 260, display: "flex", flexDirection: "column", height: "100%",
      overflowY: "auto", flexShrink: 0, background: "white",
      borderLeft: "1px solid #e5e7eb",
    }}>
      {/* Header */}
      <div style={{ padding: "14px 16px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Özellikler</span>
        <span style={{
          fontSize: 10, color: "#6366f1", fontWeight: 600,
          background: "rgba(99,102,241,0.08)", padding: "3px 10px", borderRadius: 10,
          textTransform: "capitalize",
        }}>{el.type === "text" ? "Metin" : el.type === "image" ? "Görsel" : el.type === "code" ? "Kod" : el.type === "chart" ? "Grafik" : el.type === "shape" ? "Şekil" : el.type}</span>
      </div>

      <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Position */}
        <Sec title="Konum">
          <Row>
            <Num label="X" value={el.position.x} set={(v) => upEl(slide.id, el.id, { position: { ...el.position, x: v } })} />
            <Num label="Y" value={el.position.y} set={(v) => upEl(slide.id, el.id, { position: { ...el.position, y: v } })} />
          </Row>
        </Sec>

        {/* Size */}
        <Sec title="Boyut">
          <Row>
            <Num label="W" value={el.size.width} set={(v) => upEl(slide.id, el.id, { size: { ...el.size, width: v } })} />
            <Num label="H" value={el.size.height} set={(v) => upEl(slide.id, el.id, { size: { ...el.size, height: v } })} />
          </Row>
        </Sec>

        {/* Appearance */}
        <Sec title="Görünüm">
          <Row>
            <Num label="Opaklık" value={Math.round(el.opacity * 100)} set={(v) => upEl(slide.id, el.id, { opacity: Math.max(0, Math.min(100, v)) / 100 })} suffix="%" />
            <Num label="Döndür" value={el.rotation} set={(v) => upEl(slide.id, el.id, { rotation: v })} suffix="°" />
          </Row>
        </Sec>

        {/* Text properties */}
        {el.type === "text" && (() => {
          const tc = el.content as TextContent;
          return (
            <Sec title="Metin">
              <Num label="Boyut" value={tc.fontSize} set={(v) => uc("fontSize", v)} />
              <Row style={{ marginTop: 8 }}>
                <div style={{ flex: 1 }}>
                  <Label>Renk</Label>
                  <input type="color" value={tc.color} onChange={(e) => uc("color", e.target.value)} style={{ width: "100%", height: 32, borderRadius: 8, cursor: "pointer", background: "transparent", border: "1px solid #e5e7eb", padding: 2 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Label>Hizalama</Label>
                  <div style={{ display: "flex", gap: 2 }}>
                    {(["left", "center", "right"] as const).map((a) => (
                      <button key={a} onClick={() => uc("textAlign", a)} style={{
                        flex: 1, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 500,
                        background: tc.textAlign === a ? "rgba(99,102,241,0.1)" : "#f8f9fc",
                        color: tc.textAlign === a ? "#6366f1" : "#6b7280",
                        transition: "all 0.12s",
                      }}>
                        {a === "left" ? "Sol" : a === "center" ? "Orta" : "Sağ"}
                      </button>
                    ))}
                  </div>
                </div>
              </Row>
              <div style={{ marginTop: 8 }}>
                <Label>Kalınlık</Label>
                <div style={{ display: "flex", gap: 2 }}>
                  {(["light", "normal", "bold"] as const).map((w) => (
                    <button key={w} onClick={() => uc("fontWeight", w)} style={{
                      flex: 1, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: 6, border: "none", cursor: "pointer", fontSize: 10,
                      fontWeight: w === "light" ? 300 : w === "bold" ? 700 : 400,
                      background: tc.fontWeight === w ? "rgba(99,102,241,0.1)" : "#f8f9fc",
                      color: tc.fontWeight === w ? "#6366f1" : "#6b7280",
                      transition: "all 0.12s",
                    }}>
                      {w === "light" ? "İnce" : w === "bold" ? "Kalın" : "Normal"}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <Label>Satır Aralığı</Label>
                <Num label="" value={tc.lineHeight} set={(v) => uc("lineHeight", v)} step={0.1} />
              </div>
            </Sec>
          );
        })()}

        {/* Code properties */}
        {el.type === "code" && (() => {
          const cc = el.content as CodeContent;
          return (
            <Sec title="Kod">
              <Label>Dil</Label>
              <select value={cc.language} onChange={(e) => uc("language", e.target.value)} style={{
                width: "100%", height: 32, background: "#f8f9fc", border: "1px solid #e5e7eb",
                borderRadius: 8, padding: "0 10px", fontSize: 12, color: "#374151", outline: "none",
                cursor: "pointer", fontFamily: "inherit",
              }}>
                {["javascript", "typescript", "python", "html", "css", "json", "rust", "go", "sql"].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <div style={{ marginTop: 8 }}>
                <Label>Tema</Label>
                <div style={{ display: "flex", gap: 2 }}>
                  {(["dark", "light"] as const).map((t) => (
                    <button key={t} onClick={() => uc("theme", t)} style={{
                      flex: 1, height: 32, borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 500,
                      background: cc.theme === t ? "rgba(99,102,241,0.1)" : "#f8f9fc",
                      color: cc.theme === t ? "#6366f1" : "#6b7280",
                      transition: "all 0.12s",
                    }}>
                      {t === "dark" ? "Koyu" : "Açık"}
                    </button>
                  ))}
                </div>
              </div>
            </Sec>
          );
        })()}

        {/* Image properties */}
        {el.type === "image" && (() => {
          const ic = el.content as ImageContent;
          return (
            <Sec title="Görsel">
              <Label>URL</Label>
              <input type="text" value={ic.src} onChange={(e) => uc("src", e.target.value)} placeholder="https://..." style={{
                width: "100%", height: 32, background: "#f8f9fc", border: "1px solid #e5e7eb",
                borderRadius: 8, padding: "0 10px", fontSize: 12, color: "#374151", outline: "none",
              }} />
              <div style={{ marginTop: 8 }}>
                <Label>Sığdırma</Label>
                <div style={{ display: "flex", gap: 2 }}>
                  {(["cover", "contain", "fill"] as const).map((f) => (
                    <button key={f} onClick={() => uc("objectFit", f)} style={{
                      flex: 1, height: 32, borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 500,
                      background: ic.objectFit === f ? "rgba(99,102,241,0.1)" : "#f8f9fc",
                      color: ic.objectFit === f ? "#6366f1" : "#6b7280",
                    }}>
                      {f === "cover" ? "Kapla" : f === "contain" ? "Sığdır" : "Doldur"}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <Num label="Köşe R." value={ic.borderRadius} set={(v) => uc("borderRadius", v)} />
              </div>
            </Sec>
          );
        })()}

        {/* Delete */}
        <button
          onClick={() => rm(slide.id, el.id)}
          style={{
            width: "100%", padding: "10px 0", marginTop: 8,
            fontSize: 12, fontWeight: 500,
            color: "#ef4444", background: "transparent",
            border: "1px solid rgba(239,68,68,0.15)",
            borderRadius: 8, cursor: "pointer",
            transition: "all 0.15s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.05)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          Elementi Sil
        </button>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────
function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 style={{ fontSize: 10, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>{title}</h4>
      {children}
    </div>
  );
}

function Row({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, ...style }}>{children}</div>;
}

function Label({ children }: { children: React.ReactNode }) {
  return <label style={{ display: "block", fontSize: 11, color: "#6b7280", marginBottom: 4, fontWeight: 500 }}>{children}</label>;
}

function Num({ label, value, set, suffix, step }: { label: string; value: number; set: (v: number) => void; suffix?: string; step?: number }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <div style={{ position: "relative" }}>
        <input
          type="number"
          value={step ? value : Math.round(value)}
          step={step}
          onChange={(e) => set(Number(e.target.value))}
          style={{
            width: "100%", height: 32,
            background: "#f8f9fc", border: "1px solid #e5e7eb",
            borderRadius: 8, padding: "0 10px", fontSize: 12,
            color: "#111827", outline: "none",
            fontFamily: "monospace", fontVariantNumeric: "tabular-nums",
            transition: "border-color 0.12s",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "#6366f1"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; }}
        />
        {suffix && <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: "#9ca3af" }}>{suffix}</span>}
      </div>
    </div>
  );
}
