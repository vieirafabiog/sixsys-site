import fs from "node:fs";
import path from "node:path";

const basePath = (process.env.BASE_PATH || "").replace(/\/+$/, "");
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

if (basePath) {
  function rewriteDir(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        rewriteDir(full);
      } else if (entry.name.endsWith(".html")) {
        let content = fs.readFileSync(full, "utf8");
        content = content.replace(/(href|src)="\/(?!\/)/g, `$1="${basePath}/`);
        fs.writeFileSync(full, content, "utf8");
      } else if (entry.name === "screenshots-config.js") {
        let content = fs.readFileSync(full, "utf8");
        content = content.replace(/"\/assets\//g, `"${basePath}/assets/`);
        fs.writeFileSync(full, content, "utf8");
      }
    }
  }
  rewriteDir(outDir);
  console.log(`Built _site/ with GitHub Pages basePath: ${basePath}`);
} else {
  console.log("Built _site/ for root deployment (no basePath rewrite needed).");
}
