// Boost X entry manifest validator, round of 2026-12-13 20:00 UTC.
//
// The entry is four public X posts quoting make.fun's newest posts and
// carrying the play code makefun-flapjack-apple-plum. This program is
// the checkable artifact beside them: it reads POSTS.json, verifies the
// manifest follows the bounty rules, and copies it unchanged to the
// output folder for the grader.
//
// Posted 2026-12-14 from @absta9543, each quoting a different
// @makefunai pool post that was liked first:
// 1. https://x.com/absta9543/status/2132374755630289165
//    quotes 2131610038150340724 - "Everyone talks about building the
//    product, fewer talk about filling the room. Paying people to bring
//    entrants is distribution with a price tag, and that clarity beats
//    hoping the algorithm notices. @makefunai make.fun
//    makefun-flapjack-apple-plum"
// 2. https://x.com/absta9543/status/2132375040574599627
//    quotes 2131609664681083027 (Swipefast) - "A checkout page is
//    boring right up until it prints. $3.1K verified in thirty days
//    from a tool built for coaches tells me the niche was never too
//    small, the generic tools were just too vague. @makefunai make.fun
//    makefun-flapjack-apple-plum"
// 3. https://x.com/absta9543/status/2132375509044736248
//    quotes 2131489818538557641 (Token Launch Radar) - "Token launches
//    reward whoever reads the tape earliest, not loudest. A radar that
//    ranks upcoming launches by real signals instead of hype is the
//    kind of edge retail keeps saying it wants. @makefunai make.fun
//    makefun-flapjack-apple-plum"
// 4. https://x.com/absta9543/status/2132375701898805530
//    quotes 2131489503575740727 (WalletFeed) - "First app, $500 MRR,
//    and the whole pitch is exporting Apple Card rows to CSV and YNAB.
//    Unglamorous plumbing that saves ten minutes a month is a business
//    people quietly keep paying for. @makefunai make.fun
//    makefun-flapjack-apple-plum"

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const BOT_DIR: string = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const MANIFEST_NAME = "POSTS.json";

// Canonical public post address: https://x.com/<handle>/status/<id>.
// X handles are 1-15 word characters and status ids are plain digits.
const POST_URL_PATTERN = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;

interface ParsedPost {
  url: string;
  handle: string;
  statusId: string;
}

function fail(reason: string): never {
  console.error(`boost-x: invalid entry - ${reason}`);
  process.exit(1);
}

function parsePost(value: unknown, position: number): ParsedPost {
  if (typeof value !== "string") {
    fail(`posts[${position}] must be a string URL, got ${typeof value}`);
  }
  const match = POST_URL_PATTERN.exec(value);
  if (match === null) {
    fail(
      `posts[${position}] is not a canonical X post URL ` +
        `(expected https://x.com/<handle>/status/<digits>): ${value}`,
    );
  }
  return { url: value, handle: match[1], statusId: match[2] };
}

async function main(): Promise<void> {
  const sourcePath = join(BOT_DIR, MANIFEST_NAME);

  let raw: string;
  try {
    raw = await readFile(sourcePath, "utf8");
  } catch {
    fail(`could not read ${sourcePath}`);
  }

  let manifest: unknown;
  try {
    manifest = JSON.parse(raw);
  } catch {
    fail(`${MANIFEST_NAME} is not valid JSON`);
  }

  if (typeof manifest !== "object" || manifest === null || Array.isArray(manifest)) {
    fail(`${MANIFEST_NAME} must contain a JSON object like {"posts": [...]}`);
  }

  const posts = (manifest as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail(`"posts" must be an array of X post URLs`);
  }
  if (posts.length < 1 || posts.length > 4) {
    fail(`"posts" must list between 1 and 4 posts, found ${posts.length}`);
  }

  const parsed = posts.map((value, index) => parsePost(value, index));

  // One public account posts the whole entry; a second handle would mean
  // the likes and the posts cannot belong to the same entrant.
  const handles = new Set(parsed.map((post) => post.handle.toLowerCase()));
  if (handles.size !== 1) {
    fail(
      `all posts must come from one X account, found: ${[...handles].join(", ")}`,
    );
  }

  // Each slot is a different post: repeats are caught by URL and by
  // status id, so casing tricks cannot smuggle one post in twice.
  const seenUrls = new Set<string>();
  const seenStatusIds = new Set<string>();
  for (const post of parsed) {
    if (seenUrls.has(post.url) || seenStatusIds.has(post.statusId)) {
      fail(
        `duplicate post ${post.url} - each of the 1-4 slots must be a ` +
          `different post from @${post.handle}`,
      );
    }
    seenUrls.add(post.url);
    seenStatusIds.add(post.statusId);
  }

  // Hand the manifest over byte for byte: what was validated here is
  // exactly what the grader reads.
  await mkdir(OUTPUT_DIR, { recursive: true });
  const destinationPath = join(OUTPUT_DIR, MANIFEST_NAME);
  await writeFile(destinationPath, raw, "utf8");

  const account = parsed[0].handle;
  console.log(
    `boost-x: ok - ${parsed.length} post(s) from @${account} written to ${destinationPath}`,
  );
  for (const post of parsed) {
    console.log(`  - ${post.url}`);
  }
}

await main();
