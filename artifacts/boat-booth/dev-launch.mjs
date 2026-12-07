import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

process.env.PORT = process.env.PORT || "5173";
process.env.BASE_PATH = process.env.BASE_PATH || "/";

process.argv = [
  process.argv[0],
  "vite",
  "--config",
  "vite.config.ts",
  "--host",
  "0.0.0.0",
];
process.chdir(__dirname);

await import(pathToFileURL(path.join(__dirname, "node_modules", "vite", "bin", "vite.js")).href);
