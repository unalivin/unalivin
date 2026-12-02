#!/usr/bin/env node

import { createWriteStream } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { pdf } from "pdf-to-img";
import sharp from "sharp";
import { latestRelease } from "./lib/github.js";
import { parseResume, RESUME_FILES } from "./resume-tex.js";

const REPO = process.env.RESUME_REPO;
if (!REPO) throw new Error("Set RESUME_REPO before fetching a resume.");
const PUBLIC_DIR = path.resolve(import.meta.dirname, "../public");
const PDF_OUT = path.join(PUBLIC_DIR, "resume.pdf");
const PAGES_DIR = path.join(PUBLIC_DIR, "resume-pages");

const RENDER_SCALE = 4;

const toReleaseTag = (name) => {
   const m = /^v(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/.exec(String(name));
   return m ? `v${Number(m[1])}.${Number(m[2])}.${Number(m[3])}` : null;
};

const latestTag = async () => {
   const release = await latestRelease(
      REPO,
      process.env.GITHUB_TOKEN,
      AbortSignal.timeout(15_000),
   );
   const tag = toReleaseTag(release.tag_name);
   if (!tag) {
      throw new Error(
         `Cannot resolve the latest ${REPO} release (no vMAJOR.MINOR.PATCH tag)`,
      );
   }
   return tag;
};

const tag = await latestTag();
const RESUME_URL = `https://github.com/${REPO}/releases/download/${tag}/resume.pdf`;

console.log(`Fetching resume PDF (${tag})...`);
const res = await fetch(RESUME_URL, {
   redirect: "follow",
   signal: AbortSignal.timeout(30_000),
});
if (!res.ok || !res.body) {
   console.error(`Failed to fetch resume: HTTP ${res.status}`);
   process.exit(1);
}
await mkdir(PAGES_DIR, { recursive: true });
await pipeline(res.body, createWriteStream(PDF_OUT));

console.log("Rendering pages...");
const pdfBuffer = await readFile(PDF_OUT);
if (pdfBuffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
   throw new Error("Downloaded resume is not a valid PDF");
}
const document = await pdf(pdfBuffer, { scale: RENDER_SCALE });

let pageNum = 0;
let width = 0;
let height = 0;
for await (const pagePng of document) {
   pageNum += 1;
   const img = sharp(pagePng);
   if (pageNum === 1) {
      const meta = await img.metadata();
      width = meta.width ?? 0;
      height = meta.height ?? 0;
   }
   const out = path.join(PAGES_DIR, `page-${pageNum}.webp`);
   await img.webp({ lossless: true, effort: 6 }).toFile(out);
   console.log(`  ${out}`);
}

if (pageNum === 0 || width === 0 || height === 0) {
   throw new Error("Resume renderer produced no valid pages");
}

await writeFile(
   path.join(PAGES_DIR, "manifest.json"),
   JSON.stringify({ pages: pageNum, width, height, version: tag }) + "\n",
);
console.log(`Done: ${pageNum} page(s), ${width}x${height}`);

console.log("Parsing resume sources for the web view...");
try {
   const sources = await Promise.all(
      RESUME_FILES.map(async (file) => {
         const r = await fetch(
            `https://raw.githubusercontent.com/${REPO}/${tag}/${file}`,
            { signal: AbortSignal.timeout(15_000) },
         );
         if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`);
         return [file, await r.text()];
      }),
   );
   const cv = parseResume(Object.fromEntries(sources));
   if (cv.sections.length === 0) throw new Error("no sections parsed");
   await writeFile(
      path.join(PAGES_DIR, "cv.json"),
      JSON.stringify({ version: tag, ...cv }) + "\n",
   );
   console.log(`  cv.json: ${cv.sections.length} sections (${tag})`);
} catch (error) {
   console.warn(`  Skipped the web view: ${error.message}`);
}
