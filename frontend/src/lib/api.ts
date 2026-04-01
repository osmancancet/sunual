import axios from "axios";
import type { Presentation, Slide, SourceNode } from "@/types/slide";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// === snake_case <-> camelCase dönüşümü ===

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function transformKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(transformKeys);
  if (obj !== null && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([key, value]) => [
        snakeToCamel(key),
        transformKeys(value),
      ])
    );
  }
  return obj;
}

function transformKeysToSnake(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(transformKeysToSnake);
  if (obj !== null && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([key, value]) => [
        camelToSnake(key),
        transformKeysToSnake(value),
      ])
    );
  }
  return obj;
}

// === Presentations ===

export async function createPresentation(title: string): Promise<Presentation> {
  const { data } = await api.post("/api/presentations", { title });
  return transformKeys(data) as Presentation;
}

export async function getPresentation(id: string): Promise<Presentation> {
  const { data } = await api.get(`/api/presentations/${id}`);
  return transformKeys(data) as Presentation;
}

export async function updatePresentation(
  id: string,
  presentation: Partial<Presentation>
): Promise<Presentation> {
  const payload = transformKeysToSnake(presentation);
  const { data } = await api.put(`/api/presentations/${id}`, payload);
  return transformKeys(data) as Presentation;
}

// === AI Generation ===

export interface GenerateRequest {
  prompt: string;
  slideCount?: number;
  style?: string;
  context?: string;
}

export interface GenerateResponse {
  slides: Slide[];
  sourceNodes: SourceNode[];
}

export async function generateSlides(
  request: GenerateRequest
): Promise<GenerateResponse> {
  const payload = transformKeysToSnake(request);
  const { data } = await api.post("/api/generate/slides", payload);
  return transformKeys(data) as GenerateResponse;
}

export interface EnhanceRequest {
  slideId: string;
  instruction: string;
  currentContent: Slide;
}

export async function enhanceSlide(
  request: EnhanceRequest
): Promise<GenerateResponse> {
  const payload = transformKeysToSnake(request);
  const { data } = await api.post("/api/generate/enhance", payload);
  return transformKeys(data) as GenerateResponse;
}

// === Presentation List ===

export interface PresentationSummary {
  id: string;
  title: string;
  slideCount: number;
  updatedAt: string;
  createdAt: string;
}

export async function listPresentations(): Promise<PresentationSummary[]> {
  const { data } = await api.get("/api/presentations");
  return (transformKeys(data) as PresentationSummary[]) ?? [];
}

export async function deletePresentation(id: string): Promise<void> {
  await api.delete(`/api/presentations/${id}`);
}

// === Health Check ===

export async function checkHealth(): Promise<boolean> {
  try {
    await api.get("/health", { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export default api;
