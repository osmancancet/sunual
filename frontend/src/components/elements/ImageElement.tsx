"use client";

import type { ImageContent } from "@/types/slide";

interface ImageElementProps {
  content: ImageContent;
}

export default function ImageElement({ content }: ImageElementProps) {
  if (!content.src) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white/[0.02] border border-dashed border-white/[0.08] rounded-md">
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
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
          <p className="text-[11px] text-white/20">Gorsel ekle</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={content.src}
      alt={content.alt}
      className="w-full h-full"
      style={{
        objectFit: content.objectFit,
        borderRadius: content.borderRadius,
      }}
      draggable={false}
    />
  );
}
