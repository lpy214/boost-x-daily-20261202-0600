// boost-x-daily-20261202-0600
//
// Reads POSTS.json (the list of this entry's own X quote posts) and copies
// it to out/POSTS.json, so the entry's posts are handed in exactly as listed.
// Standard library only, no network, deterministic output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const inputFile = join(root, "POSTS.json");
// The kit runs with MAKEFUN_OUTPUT_DIR set to an absolute path (e.g. /output);
// use it as-is. Default to the repo's out/ dir when unset. (Joining it onto
// the repo root would point inside the read-only /bot in the grader.)
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(root, "out");
const outputFile = join(outputDir, "POSTS.json");

const parsed = JSON.parse(readFileSync(inputFile, "utf8")) as unknown;

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object shaped like {"posts": [...]}');
}

const posts = (parsed as { posts: unknown[] }).posts;

if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must list 1 to 4 posts, found ${posts.length}`);
}

const address = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+(\?.*)?$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !address.test(post)) {
    throw new Error(`Not a valid X post address: ${String(post)}`);
  }
  const id = post.match(/\/status\/(\d+)/)![1];
  if (seen.has(id)) {
    throw new Error(`Duplicate post listed twice: ${post}`);
  }
  seen.add(id);
}

mkdirSync(outputDir, { recursive: true });
const text = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(outputFile, text, "utf8");
console.log(`Wrote ${posts.length} post(s) to ${outputFile}`);
