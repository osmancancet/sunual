// === Content Types ===

export interface TextContent {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: "normal" | "bold" | "light";
  fontStyle: "normal" | "italic";
  textAlign: "left" | "center" | "right" | "justify";
  color: string;
  lineHeight: number;
}

export interface ImageContent {
  src: string;
  alt: string;
  objectFit: "cover" | "contain" | "fill" | "none";
  borderRadius: number;
}

export interface ChartContent {
  chartType: "bar" | "line" | "pie" | "donut" | "scatter" | "area";
  data: Record<string, unknown>;
  options: Record<string, unknown>;
}

export interface CodeContent {
  code: string;
  language: string;
  theme: "dark" | "light";
  runnable: boolean;
}

export interface ShapeContent {
  shape: "rectangle" | "circle" | "triangle" | "arrow" | "line";
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface LatexContent {
  expression: string;
  displayMode: boolean;
}

export type ElementContent =
  | TextContent
  | ImageContent
  | ChartContent
  | CodeContent
  | ShapeContent
  | LatexContent;

// === Element Types ===

export type ElementType = "text" | "image" | "chart" | "code" | "shape" | "latex";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface SlideElement {
  id: string;
  type: ElementType;
  position: Position;
  size: Size;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked: boolean;
  content: ElementContent;
  sourceNodeIds: string[];
  confidenceLevel: ConfidenceLevel;
}

// === Slide & Presentation ===

export interface Background {
  type: "solid" | "gradient" | "image";
  value: string;
}

export interface Slide {
  id: string;
  order: number;
  elements: SlideElement[];
  notes: string;
  importanceScore: number;
  background: Background;
}

export interface Theme {
  primaryColor: string;
  backgroundColor: string;
  fontFamily: string;
  fontSize: number;
}

export interface PresentationMetadata {
  createdAt: string;
  updatedAt: string;
  author: string;
  tags: string[];
}

export interface SourceNode {
  id: string;
  type: "web" | "document" | "user_input" | "database";
  title: string;
  url?: string;
  snippet: string;
  retrievedAt: string;
  confidence: number;
}

export interface Presentation {
  id: string;
  title: string;
  theme: Theme;
  slides: Slide[];
  sourceNodes: SourceNode[];
  metadata: PresentationMetadata;
}

// === Defaults ===

export const DEFAULT_THEME: Theme = {
  primaryColor: "#6366f1",
  backgroundColor: "#1a1a2e",
  fontFamily: "system-ui, sans-serif",
  fontSize: 16,
};

export const DEFAULT_BACKGROUND: Background = {
  type: "solid",
  value: "#1a1a2e",
};

export const DEFAULT_TEXT_CONTENT: TextContent = {
  text: "",
  fontSize: 24,
  fontFamily: "system-ui, sans-serif",
  fontWeight: "normal",
  fontStyle: "normal",
  textAlign: "left",
  color: "#ffffff",
  lineHeight: 1.5,
};
