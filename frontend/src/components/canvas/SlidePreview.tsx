"use client";

import { motion } from "framer-motion";
import type { Slide } from "@/types/slide";

interface SlidePreviewProps {
  slide: Slide;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

export default function SlidePreview({
  slide,
  index,
  isActive,
  onClick,
}: SlidePreviewProps) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      style={{
        width: "100%",
        aspectRatio: "16/9",
        borderRadius: 8,
        border: isActive
          ? "1.5px solid rgba(59,130,246,0.5)"
          : "1px solid rgba(255,255,255,0.06)",
        overflow: "hidden",
        position: "relative",
        cursor: "pointer",
        background: "none",
        padding: 0,
        display: "block",
        transition: "all 0.15s",
        boxShadow: isActive
          ? "0 0 0 1px rgba(59,130,246,0.12), 0 4px 12px rgba(59,130,246,0.06)"
          : "none",
        backgroundColor:
          slide.background.type === "solid"
            ? slide.background.value
            : "#151520",
        backgroundImage:
          slide.background.type === "gradient"
            ? slide.background.value
            : undefined,
      }}
    >
      {/* Mini preview of elements */}
      <div style={{ position: "absolute", inset: 0, padding: 2 }}>
        {slide.elements.slice(0, 5).map((el) => (
          <div
            key={el.id}
            style={{
              position: "absolute",
              left: `${(el.position.x / 960) * 100}%`,
              top: `${(el.position.y / 540) * 100}%`,
              width: `${(el.size.width / 960) * 100}%`,
              height: `${(el.size.height / 540) * 100}%`,
              borderRadius: 1,
              backgroundColor:
                el.type === "text"
                  ? "rgba(255,255,255,0.1)"
                  : el.type === "image"
                  ? "rgba(59,130,246,0.12)"
                  : el.type === "code"
                  ? "rgba(34,197,94,0.1)"
                  : el.type === "shape"
                  ? "rgba(139,92,246,0.12)"
                  : "rgba(59,130,246,0.1)",
            }}
          />
        ))}
      </div>

      {/* Slide number */}
      <span
        style={{
          position: "absolute",
          bottom: 3,
          right: 5,
          fontSize: 9,
          fontFamily: "monospace",
          fontVariantNumeric: "tabular-nums",
          color: isActive ? "rgba(147,130,220,0.5)" : "rgba(255,255,255,0.15)",
        }}
      >
        {index + 1}
      </span>
    </motion.button>
  );
}
