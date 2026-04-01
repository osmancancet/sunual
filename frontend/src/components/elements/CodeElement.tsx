"use client";

import type { CodeContent } from "@/types/slide";

interface CodeElementProps {
  content: CodeContent;
}

export default function CodeElement({ content }: CodeElementProps) {
  return (
    <div className="w-full h-full overflow-auto rounded-md border border-white/[0.06]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161620] border-b border-white/[0.06]">
        <span className="text-[10px] text-white/25 font-mono">{content.language}</span>
        {content.runnable && (
          <button
            className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400/70 hover:text-emerald-300 rounded transition-colors border border-emerald-500/10"
            onClick={(e) => e.stopPropagation()}
          >
            Calistir
          </button>
        )}
      </div>
      <pre
        className="p-3 text-xs font-mono overflow-auto leading-relaxed"
        style={{
          backgroundColor: content.theme === "dark" ? "#0d0d14" : "#f6f8fa",
          color: content.theme === "dark" ? "#d4d4e8" : "#24292f",
          margin: 0,
          height: "calc(100% - 32px)",
        }}
      >
        <code>{content.code}</code>
      </pre>
    </div>
  );
}
