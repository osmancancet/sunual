"use client";

import type { ChartContent } from "@/types/slide";

interface ChartElementProps {
  content: ChartContent;
}

export default function ChartElement({ content }: ChartElementProps) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-white/[0.02] rounded-md border border-white/[0.06]">
      <div className="text-center">
        <svg
          className="w-8 h-8 mx-auto mb-2 text-white/15"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={1}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
          />
        </svg>
        <p className="text-[11px] text-white/20 capitalize">{content.chartType} grafik</p>
      </div>
    </div>
  );
}
