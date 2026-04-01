"use client";

import { useEffect } from "react";
import { motion, useMotionValue } from "framer-motion";
import type {
  SlideElement,
  ElementContent,
  TextContent,
  ImageContent,
  CodeContent,
  ChartContent,
  ShapeContent,
  LatexContent,
} from "@/types/slide";
import TextElement from "./TextElement";
import ImageElement from "./ImageElement";
import CodeElement from "./CodeElement";
import ChartElement from "./ChartElement";
import LatexElement from "./LatexElement";

interface ElementRendererProps {
  element: SlideElement;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onMove?: (id: string, position: { x: number; y: number }) => void;
  onContentChange?: (id: string, content: Partial<ElementContent>) => void;
  scale?: number;
}

export default function ElementRenderer({
  element,
  isSelected,
  onSelect,
  onMove,
  onContentChange,
  scale = 1,
}: ElementRendererProps) {
  // Use motion values for smooth drag + controlled positioning
  const x = useMotionValue(element.position.x);
  const y = useMotionValue(element.position.y);

  // Sync motion values when state changes externally
  useEffect(() => {
    x.set(element.position.x);
    y.set(element.position.y);
  }, [element.position.x, element.position.y, x, y]);

  const renderContent = () => {
    switch (element.type) {
      case "text":
        return (
          <TextElement
            content={element.content as TextContent}
            isSelected={isSelected}
            onContentChange={
              onContentChange
                ? (c) => onContentChange(element.id, c)
                : undefined
            }
          />
        );
      case "image":
        return <ImageElement content={element.content as ImageContent} />;
      case "code":
        return <CodeElement content={element.content as CodeContent} />;
      case "chart":
        return <ChartElement content={element.content as ChartContent} />;
      case "latex":
        return <LatexElement content={element.content as LatexContent} />;
      case "shape": {
        const shape = element.content as ShapeContent;
        return (
          <div
            className="w-full h-full"
            style={{
              backgroundColor: shape.fill,
              border: `${shape.strokeWidth}px solid ${shape.stroke}`,
              borderRadius:
                shape.shape === "circle"
                  ? "50%"
                  : shape.shape === "rectangle"
                  ? "4px"
                  : undefined,
            }}
          />
        );
      }
      default:
        return null;
    }
  };

  return (
    <motion.div
      className="absolute group"
      style={{
        left: 0,
        top: 0,
        x,
        y,
        width: element.size.width,
        height: element.size.height,
        zIndex: element.zIndex,
        opacity: element.opacity,
        rotate: element.rotation,
        cursor: element.locked ? "not-allowed" : "move",
      }}
      drag={!element.locked}
      dragMomentum={false}
      dragElastic={0}
      onDragEnd={() => {
        if (onMove && !element.locked) {
          onMove(element.id, {
            x: Math.round(x.get()),
            y: Math.round(y.get()),
          });
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(element.id);
      }}
      initial={false}
    >
      {/* Selection border */}
      {isSelected && (
        <div
          style={{
            position: "absolute",
            inset: -1,
            border: "2px solid #6366f1",
            borderRadius: 6,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          {(["nw", "ne", "sw", "se"] as const).map((pos) => (
            <div
              key={pos}
              style={{
                position: "absolute",
                width: 10,
                height: 10,
                background: "white",
                border: "2px solid #6366f1",
                borderRadius: 2,
                ...(pos.includes("n") ? { top: -5 } : { bottom: -5 }),
                ...(pos.includes("w") ? { left: -5 } : { right: -5 }),
              }}
            />
          ))}
        </div>
      )}

      {/* Confidence badge */}
      {element.confidenceLevel !== "high" && (
        <div
          style={{
            position: "absolute",
            top: -12,
            right: -8,
            fontSize: 9,
            padding: "2px 6px",
            borderRadius: 100,
            fontWeight: 600,
            zIndex: 20,
            background: element.confidenceLevel === "low" ? "#ef4444" : "#f59e0b",
            color: element.confidenceLevel === "low" ? "white" : "black",
          }}
        >
          {element.confidenceLevel === "low" ? "Dogrulanmamis" : "Orta Guven"}
        </div>
      )}

      {/* Source indicator */}
      {element.sourceNodeIds.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: -12,
            left: 0,
            fontSize: 9,
            padding: "2px 6px",
            borderRadius: 100,
            background: "rgba(59, 130, 246, 0.3)",
            color: "#93c5fd",
            zIndex: 20,
          }}
        >
          {element.sourceNodeIds.length} kaynak
        </div>
      )}

      <div className="w-full h-full overflow-hidden" style={{ borderRadius: 2 }}>
        {renderContent()}
      </div>
    </motion.div>
  );
}
