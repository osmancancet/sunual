"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface ResizableSplitPaneProps {
  top: React.ReactNode;
  bottom: React.ReactNode;
  defaultRatio?: number;
  minTopPx?: number;
  minBottomPx?: number;
}

export default function ResizableSplitPane({
  top,
  bottom,
  defaultRatio = 0.65,
  minTopPx = 200,
  minBottomPx = 150,
}: ResizableSplitPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(defaultRatio);
  const dragging = useRef(false);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const h = rect.height;
      const minTop = minTopPx / h;
      const maxRatio = 1 - minBottomPx / h - 8 / h;
      setRatio(Math.max(minTop, Math.min(maxRatio, y / h)));
    };
    const onMouseUp = () => {
      if (dragging.current) {
        dragging.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, [minTopPx, minBottomPx]);

  const topPct = `${ratio * 100}%`;

  return (
    <div ref={containerRef} style={{
      display: "flex", flexDirection: "column",
      height: "100%", width: "100%", overflow: "hidden",
      flex: 1,
    }}>
      {/* Top — Canvas area */}
      <div style={{
        height: `calc(${topPct} - 4px)`,
        overflow: "hidden",
        padding: 6,
        display: "flex",
      }}>
        {top}
      </div>

      {/* Resizer bar */}
      <div
        onMouseDown={onMouseDown}
        style={{
          height: 8,
          cursor: "row-resize",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          position: "relative",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 40, height: 4, borderRadius: 2,
            background: "#d1d5e0",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#6366f1"; e.currentTarget.style.width = "56px"; }}
          onMouseLeave={(e) => { if (!dragging.current) { e.currentTarget.style.background = "#d1d5e0"; e.currentTarget.style.width = "40px"; } }}
        />
      </div>

      {/* Bottom — AI Chat */}
      <div style={{
        flex: 1,
        overflow: "hidden",
        borderTop: "1px solid #e2e6f0",
      }}>
        {bottom}
      </div>
    </div>
  );
}
