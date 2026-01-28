import { execSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import chokidar from "chokidar";
import { WebSocketServer } from "ws";

const root = resolve(".");
const distManifest = resolve(root, "dist", "manifest.json");
const sourceManifest = resolve(root, "manifest.json");

const server = createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.url === "/ping") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }
  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server });
server.listen(35729);

const notifyReload = () => {
  for (const client of wss.clients) {
    if (client.readyState === 1) {
      client.send("reload");
    }
  }
};

const writeDevManifest = async () => {
  const manifestText = await readFile(sourceManifest, "utf8");
  const manifest = JSON.parse(manifestText);
  manifest.version_name = "dev";
  await writeFile(distManifest, JSON.stringify(manifest, null, 2));
};

const buildOnce = async () => {
  execSync(`node scripts/build.mjs`, { stdio: "inherit" });
  await writeDevManifest();
};

await buildOnce().then(() => {
  notifyReload();
});

const watcher = chokidar.watch(
  [
    "src/**/*.ts",
    "src/**/*.html",
    "src/**/*.css",
    "manifest.json"
  ],
  {
    ignoreInitial: true
  }
);

let rebuildTimer;
watcher.on("all", () => {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => {
    buildOnce().catch((error) => {
      console.error(error);
    });
  }, 100);
});

console.log("Dev server running at ws://localhost:35729");
