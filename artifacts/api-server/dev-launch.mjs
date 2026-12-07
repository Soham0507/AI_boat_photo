import { fileURLToPath } from "node:url";
import path from "node:path";
import { spawn } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const child = spawn(
  process.execPath,
  ["--experimental-strip-types", "--env-file=.env", "src/index.ts"],
  {
    cwd: __dirname,
    env: process.env,
    stdio: "inherit",
  },
);

child.on("exit", (code) => process.exit(code ?? 0));
