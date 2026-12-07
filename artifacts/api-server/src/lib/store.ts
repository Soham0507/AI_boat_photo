import { randomUUID } from "node:crypto";
import type { Scene } from "./scenes.ts";

export type Generation = {
  id: string;
  sceneId: string;
  sceneName: string;
  photoUrl: string | null;
  photoStatus: "pending" | "ready" | "failed";
  videoUrl: string | null;
  videoStatus: "idle" | "pending" | "ready" | "failed";
  createdAt: number;
};

// In-memory store: no Postgres configured in this checkout. Generations are
// lost on server restart; fine for a kiosk demo, not for production.
const generations = new Map<string, Generation>();

export function createGeneration(scene: Scene): Generation {
  const gen: Generation = {
    id: randomUUID(),
    sceneId: scene.id,
    sceneName: scene.name,
    photoUrl: null,
    photoStatus: "pending",
    videoUrl: null,
    videoStatus: "idle",
    createdAt: Date.now(),
  };
  generations.set(gen.id, gen);
  return gen;
}

export function getGeneration(id: string): Generation | undefined {
  return generations.get(id);
}

export function updateGeneration(id: string, patch: Partial<Generation>): Generation | undefined {
  const gen = generations.get(id);
  if (!gen) return undefined;
  const updated = { ...gen, ...patch };
  generations.set(id, updated);
  return updated;
}

/** Atomic claim: only starts a video job if one isn't already running. */
export function claimVideoStart(id: string): Generation | undefined {
  const gen = generations.get(id);
  if (!gen) return undefined;
  if (gen.videoStatus !== "idle" && gen.videoStatus !== "failed") return undefined;
  return updateGeneration(id, { videoStatus: "pending" });
}

export function listGenerations(limit = 20): Generation[] {
  return [...generations.values()]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, limit);
}

export function boothStats() {
  const all = [...generations.values()];
  return {
    totalCreations: all.filter((g) => g.photoStatus === "ready").length,
    videosCreated: all.filter((g) => g.videoStatus === "ready").length,
  };
}
