import { Router } from "express";
import { boothStats } from "../lib/store.ts";

export const boothRouter = Router();

boothRouter.get("/stats", (_req, res) => {
  res.json(boothStats());
});
