import express from "express";
import { scenesRouter } from "./routes/scenes.ts";
import { generationsRouter } from "./routes/generations.ts";
import { boothRouter } from "./routes/booth.ts";

const app = express();
app.use(express.json({ limit: "15mb" }));

app.use("/api/scenes", scenesRouter);
app.use("/api/generations", generationsRouter);
app.use("/api/booth", boothRouter);

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => {
  console.log(`api-server listening on http://localhost:${port}`);
});
