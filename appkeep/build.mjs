// Builds Ponder's Worker for AppKeep: one ES module (appkeep/dist/app.js) from entry.mjs. An AppKeep
// package's prebuilt module is a single file, so there is no code splitting. The D1 migrations are read
// from the repo root's migrations/ (see altstack.json). From the repo root:
//   bun run build          (bun run build:web, then this script)
//   appkeep publish .      (altstack.json's "build" block runs the build first)
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const here = path.dirname(new URL(import.meta.url).pathname);
const src = path.join(here, "..");
const buildId = execSync("git rev-parse --short=12 HEAD", { cwd: src, encoding: "utf8" }).trim();

await build({
  entryPoints: [path.join(here, "entry.mjs")],
  outfile: path.join(here, "dist/app.js"),
  absWorkingDir: src,
  nodePaths: [path.join(src, "node_modules")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  conditions: ["workerd", "worker", "browser"],
  external: ["cloudflare:*"],
  minify: true,
  keepNames: true,
  legalComments: "none",
  define: {
    __PONDER_INSTANCE_BUILD_ID__: JSON.stringify(buildId),
    __PONDER_INSTANCE_DEPLOYMENT_TRIGGER__: JSON.stringify("manual"),
    __PONDER_INSTANCE_DEPLOYMENT_METHOD__: JSON.stringify("appkeep"),
  },
});

const size = fs.statSync(path.join(here, "dist/app.js")).size;
console.log(`appkeep/dist/app.js ${(size / 1024).toFixed(0)} KB`);
