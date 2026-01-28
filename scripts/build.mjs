import { execSync } from "node:child_process";
import { mkdir, rm, copyFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import dotenv from "dotenv";

const root = resolve(".");

dotenv.config({
  path: resolve(root, process.env.MODE === "prod" ? ".env" : ".env.dev"),
});

const distDir = resolve(root, "dist");
const generatedConfig = resolve(root, "src", "config.generated.ts");
const apiBaseUrl = process.env.API_BASE_URL;

if (process.env.MODE !== "prod") {
  try {
    await rm(distDir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

await mkdir(distDir, { recursive: true });

await mkdir(resolve(root, "src"), { recursive: true });
await writeFile(
  generatedConfig,
  `export const API_BASE_URL = "${apiBaseUrl}";\n`,
  "utf8"
);

execSync("npx tsc -p tsconfig.json", { stdio: "inherit" });

const filesToCopy = [
  "manifest.json",
  "src/popup.html",
  "src/styles.css"
];

for (const file of filesToCopy) {
  const src = resolve(root, file);
  const dest = resolve(distDir, file.replace(/^src[\\/]/, ""));
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(src, dest);
}
