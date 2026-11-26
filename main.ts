import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Offline entry checker for post-x-promote-make-your-own-bounty-01.
// Reads POST.json, validates the entry, prints a pass/fail report.
// Standard library only. No network.

interface PostEntry {
  post_url: string;
  play_code: string;
  quoted_post_url: string;
  author: string;
  photo_attached: boolean;
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const postPath = join(scriptDir, "POST.json");

const X_STATUS_RE = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const PLAY_CODE_RE = /^makefun-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAKEFUNAI_QUOTE_RE = /^https:\/\/x\.com\/makefunai\/status\/\d+$/;

function statusId(url: string): string | null {
  const m = /\/status\/(\d+)$/.exec(url ?? "");
  return m ? m[1] : null;
}

function check(name: string, ok: boolean, detail: string): boolean {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} — ${detail}`);
  return ok;
}

function main(): number {
  console.log("make.fun entry checker — post-x-promote-make-your-own-bounty-01");
  console.log(`POST.json: ${postPath}`);
  console.log("");

  let raw: string;
  try {
    raw = readFileSync(postPath, "utf8");
  } catch {
    console.log("FAIL  POST.json — could not read POST.json");
    return 1;
  }

  let entry: PostEntry;
  try {
    entry = JSON.parse(raw) as PostEntry;
  } catch {
    console.log("FAIL  POST.json — not valid JSON");
    return 1;
  }

  const results: boolean[] = [];
  results.push(
    check("post_url", X_STATUS_RE.test(entry.post_url ?? ""), entry.post_url ?? "(missing)"),
  );
  results.push(
    check("play_code", PLAY_CODE_RE.test(entry.play_code ?? ""), entry.play_code ?? "(missing)"),
  );
  results.push(
    check(
      "quoted_post_url",
      X_STATUS_RE.test(entry.quoted_post_url ?? ""),
      entry.quoted_post_url ?? "(missing)",
    ),
  );
  const postId = statusId(entry.post_url ?? "");
  const quotedId = statusId(entry.quoted_post_url ?? "");
  results.push(
    check(
      "quote_is_different_post",
      postId !== null && quotedId !== null && postId !== quotedId,
      postId !== null && quotedId !== null
        ? `post ${postId} vs quoted ${quotedId}`
        : "(missing status id)",
    ),
  );
  results.push(
    check(
      "quoted_by_makefunai",
      MAKEFUNAI_QUOTE_RE.test(entry.quoted_post_url ?? ""),
      entry.quoted_post_url ?? "(missing)",
    ),
  );
  results.push(
    check(
      "author",
      typeof entry.author === "string" && entry.author.length > 0,
      entry.author ?? "(missing)",
    ),
  );
  results.push(
    check("photo_attached", entry.photo_attached === true, String(entry.photo_attached)),
  );

  const passed = results.filter(Boolean).length;
  console.log("");
  console.log(`Result: ${passed}/${results.length} checks passed.`);
  if (passed === results.length) {
    console.log("Entry looks valid: quote post, photo attached, play code present.");
    return 0;
  }
  console.log("Entry has problems — see FAIL lines above.");
  return 1;
}

process.exit(main());
