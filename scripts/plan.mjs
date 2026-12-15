// Reads job.json from the pushed job branch and emits a matrix of N chunk indexes.
import { readFileSync, appendFileSync } from "node:fs";
const job = JSON.parse(readFileSync("job.json", "utf8"));
const out = (k, v) => appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
const id = String(job.id).replace(/[^a-zA-Z0-9_-]/g, "");
const n = Math.max(1, Math.min(20, Number(job.parallel) || 8));
console.log({ id, comp: job.comp, n });
out("id", id); out("comp", String(job.comp).replace(/[^a-zA-Z0-9_-]/g, "")); out("n", String(n));
out("matrix", JSON.stringify({ i: [...Array(n).keys()] }));
