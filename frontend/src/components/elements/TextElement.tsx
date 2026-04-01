"use client";

import { useState, useRef, useEffect } from "react";
import type { TextContent } from "@/types/slide";

interface TextElementProps {
  content: TextContent;
  isSelected: boolean;
  onContentChange?: (content: Partial<TextContent>) => void;
}

export default function TextElement({
  content,
  isSelected,
  onContentChange,
}: TextElementProps) {
  const [isEditing, setIsEditing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.focus();
      // Place cursor at end
      const sel = window.getSelection();
      if (sel && ref.current.childNodes.length > 0) {
        sel.selectAllChildren(ref.current);
        sel.collapseToEnd();
      }
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    if (onContentChange) {
      setIsEditing(true);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (ref.current && onContentChange) {
      onContentChange({ text: ref.current.innerText });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsEditing(false);
      ref.current?.blur();
    }
    // Stop propagation when editing to prevent shortcuts
    if (isEditing) {
      e.stopPropagation();
    }
  };

  return (
    <div
      ref={ref}
      className="w-full h-full overflow-hidden"
      style={{
        fontSize: content.fontSize,
        fontFamily: content.fontFamily,
        fontWeight: content.fontWeight === "bold" ? 700 : content.fontWeight === "light" ? 300 : 400,
        fontStyle: content.fontStyle,
        textAlign: content.textAlign,
        color: content.color,
        lineHeight: content.lineHeight,
        cursor: isEditing ? "text" : "default",
        outline: "none",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
      }}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onDoubleClick={handleDoubleClick}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {content.text || (isSelected ? "Metin yazin..." : "")}
    </div>
  );
}
