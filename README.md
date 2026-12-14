# Boost X — Daily Round (2026-12-13 20:00)

[![make.fun](https://make.fun/badge/boost-x-daily-20261213-2000.svg)](https://make.fun/badge/boost-x-daily-20261213-2000.svg)
[![rank](https://make.fun/badge/boost-x-daily-20261213-2000/mrcode-bear/makefun-boost-x-20261213/rank.svg)](https://make.fun/badge/boost-x-daily-20261213-2000/mrcode-bear/makefun-boost-x-20261213/rank.svg)
[![reward](https://make.fun/badge/boost-x-daily-20261213-2000/mrcode-bear/makefun-boost-x-20261213/reward.svg)](https://make.fun/badge/boost-x-daily-20261213-2000/mrcode-bear/makefun-boost-x-20261213/reward.svg)

Entry for the make.fun **Boost X** daily bounty (`boost-x-daily-20261213-2000`).

Four public posts from the X account **@absta9543** quote
[@makefunai](https://x.com/makefunai) posts from this round's pool and
carry the entry play code. The posts stay public, and the answered
@makefunai posts stay liked, until the results are out. Scoring follows
the bounty rules: one point per like and two per repost or quote across
the four posts, read again at the deadline; views only break exact ties.

The four post URLs are listed in [`POSTS.json`](POSTS.json) once posted.

## What the code does

`main.ts` is a small validator with no dependencies beyond the Node.js 22
standard library. It:

1. Reads `POSTS.json` from `MAKEFUN_BOT_DIR` (default `/bot`).
2. Checks that `posts` is an array of 1–4 entries.
3. Checks every entry is a canonical post URL,
   `https://x.com/<handle>/status/<digits>`.
4. Checks all posts belong to a single X account and none is repeated
   (by URL or by status id).
5. Writes the manifest unchanged to `MAKEFUN_OUTPUT_DIR` (default
   `/output`) as `POSTS.json`, so the grader scores exactly what was
   validated, and prints a short summary.

Any rule violation exits non-zero with a message naming the offending
entry, so a malformed manifest can never slip through silently.

## Run it

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=/tmp/boost-x-out node main.ts
```

## License

MIT — see [`LICENSE`](LICENSE).

---

Entered on [make.fun](https://make.fun/r/72g0pjvz) (ref `72g0pjvz`).
