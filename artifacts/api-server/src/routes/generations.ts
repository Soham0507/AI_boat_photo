import { Router } from "express";
import { getScene } from "../lib/scenes.ts";
import { editImage, startVideoGeneration, XaiApiError } from "../lib/grok.ts";
import { createGeneration, getGeneration, updateGeneration, claimVideoStart, listGenerations } from "../lib/store.ts";
import { watchVideo } from "../lib/video-poller.ts";

export const generationsRouter = Router();

generationsRouter.get("/", (req, res) => {
  const limit = Number(req.query.limit) || 20;
  res.json(listGenerations(limit));
});

generationsRouter.get("/:id", (req, res) => {
  const gen = getGeneration(req.params.id);
  if (!gen) return res.status(404).json({ error: "Generation not found" });
  res.json(gen);
});

generationsRouter.post("/", async (req, res) => {
  const { sceneId, photoBase64 } = req.body ?? {};
  const scene = getScene(sceneId);
  if (!scene) return res.status(400).json({ error: `Unknown sceneId: ${sceneId}` });
  if (!photoBase64 || typeof photoBase64 !== "string") {
    return res.status(400).json({ error: "photoBase64 is required" });
  }

  const gen = createGeneration(scene);

  try {
    const photoUrl = await editImage(photoBase64, scene.photoPrompt);
    const updated = updateGeneration(gen.id, { photoStatus: "ready", photoUrl });
    res.json(updated);
  } catch (err) {
    updateGeneration(gen.id, { photoStatus: "failed" });
    const message = err instanceof XaiApiError ? err.message : "Photo generation failed";
    console.error(`Photo generation failed for ${gen.id}:`, err);
    res.status(502).json({ error: message });
  }
});

generationsRouter.post("/:id/video", async (req, res) => {
  const gen = getGeneration(req.params.id);
  if (!gen) return res.status(404).json({ error: "Generation not found" });
  if (!gen.photoUrl) return res.status(400).json({ error: "Generation has no photo yet" });

  const claimed = claimVideoStart(gen.id);
  if (!claimed) return res.status(409).json({ error: "Video generation already in progress" });

  try {
    const scene = getScene(gen.sceneId);
    const requestId = await startVideoGeneration(gen.photoUrl, scene?.videoPrompt ?? "Animate this scene with gentle cinematic motion.");
    watchVideo(gen.id, requestId);
    res.json(claimed);
  } catch (err) {
    updateGeneration(gen.id, { videoStatus: "failed" });
    const message = err instanceof XaiApiError ? err.message : "Video generation failed to start";
    console.error(`Video start failed for ${gen.id}:`, err);
    res.status(502).json({ error: message });
  }
});
