"use client";

import { useEffect, useRef } from "react";
import type { LatexContent } from "@/types/slide";

interface LatexElementProps {
  content: LatexContent;
}

export default function LatexElement({ content }: LatexElementProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    // KaTeX ile render et
    import("katex").then((katex) => {
      if (ref.current) {
        try {
          katex.default.render(content.expression, ref.current, {
            displayMode: content.displayMode,
            throwOnError: false,
            output: "html",
          });
        } catch {
          if (ref.current) {
            ref.current.textContent = content.expression;
          }
        }
      }
    });
  }, [content.expression, content.displayMode]);

  if (!content.expression) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white/30 text-sm">
        LaTeX ifadesi ekleyin...
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="w-full h-full flex items-center justify-center text-white overflow-auto p-2"
    />
  );
}
