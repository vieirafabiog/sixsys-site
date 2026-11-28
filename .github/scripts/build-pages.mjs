import fs from "node:fs";
import path from "node:path";

const basePath = (process.env.BASE_PATH || "").replace(/\/+$/, "");
const assetVersion = (process.env.GITHUB_SHA || "").slice(0, 8);
const outDir = path.resolve("_site");
const exclude = new Set([".git", ".github", "_site", ".gitignore"]);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

function copyTree(src, dst) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === "." && exclude.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dstPath, { recursive: true });
      copyTree(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

copyTree(".", outDir);
fs.writeFileSync(path.join(outDir, ".nojekyll"), "");

function rewriteDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteDir(full);
    } else if (entry.name.endsWith(".html")) {
      let content = fs.readFileSync(full, "utf8");
      if (basePath) {
        content = content.replace(/(href|src)="\/(?!\/)/g, `$1="${basePath}/`);
      }
      if (assetVersion) {
        content = content.replace(
          /(href|src)="([^"]*\/assets\/(?:css|js)\/[^"?]+\.(?:css|js))"/g,
          `$1="$2?v=${assetVersion}"`
        );
      }
      fs.writeFileSync(full, content, "utf8");
    } else if (entry.name === "screenshots-config.js" && basePath) {
      let content = fs.readFileSync(full, "utf8");
      content = content.replace(/"\/assets\//g, `"${basePath}/assets/`);
      fs.writeFileSync(full, content, "utf8");
    }
  }
}

if (basePath || assetVersion) {
  rewriteDir(outDir);
  console.log(`Built _site/ (basePath=${basePath || "/"}, v=${assetVersion || "none"})`);
} else {
  console.log("Built _site/ for root deployment.");
}
