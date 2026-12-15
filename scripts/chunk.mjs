// Renders one slice of a composition (or its audio track) on a GitHub runner.
// Usage: node scripts/chunk.mjs <jobFile> <index> <count>      -> chunk-<index>.mp4 (muted)
//        node scripts/chunk.mjs <jobFile> audio                 -> audio.aac
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import { readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const [jobFile, idx, count] = process.argv.slice(2);
const job = JSON.parse(readFileSync(jobFile, "utf8"));
const inputProps = job.props || {};
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: job.comp, inputProps });

let start = 0, end = composition.durationInFrames - 1;
if (job.frames) { const [a, b] = String(job.frames).split("-").map(Number); start = a; end = Number.isFinite(b) ? b : a; }

const common = { composition, serveUrl, inputProps, timeoutInMilliseconds: 180000,
  concurrency: Number(job.concurrency) || os.cpus().length, logLevel: "info",
  chromiumOptions: job.gl ? { gl: job.gl } : {} };   // 3D (three.js) jobs: gl "swangle" (CPU WebGL on runners)
const t0 = Date.now();
if (idx === "audio") {
  await renderMedia({ ...common, codec: "aac", outputLocation: "audio.aac", frameRange: [start, end] });
} else {
  const i = Number(idx), n = Number(count), total = end - start + 1;
  const s = start + Math.floor((i * total) / n), e = start + Math.floor(((i + 1) * total) / n) - 1;
  if (e < s) { console.log("empty chunk"); process.exit(0); }
  console.log(`chunk ${i}/${n}: frames ${s}-${e} of ${start}-${end}`);
  await renderMedia({ ...common, codec: "h264", muted: true, outputLocation: `chunk-${i}.mp4`, frameRange: [s, e] });
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)}s on ${os.cpus().length} cpus`);
