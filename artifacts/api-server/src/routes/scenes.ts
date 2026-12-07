import { Router } from "express";
import { SCENES } from "../lib/scenes.ts";

export const scenesRouter = Router();

scenesRouter.get("/", (_req, res) => {
  res.json(
    SCENES.map(({ id, name, tagline, description }) => ({ id, name, tagline, description })),
  );
});
