# post-x-promote-make-your-own-bounty-01 — make.fun entry

Entry for the $250 "Promote make.fun's make-your-own-bounty post on X" bounty.

- Bounty: https://make.fun/c/post-x-promote-make-your-own-bounty-01
- X post (the entry): https://x.com/yunaasankuma/status/2125918671747031175
- Quoted make.fun post: https://x.com/makefunai/status/2124915864336236646
- Play code: makefun-gallery-bay-magnet

## Files

- `POST.json` — the entry post's address on X, play code, quoted post, author, photo flag.
- `main.ts` — offline entry checker (Node 22, standard library only, no network). Reads POST.json, validates the entry, prints a pass/fail report.

## Run

```sh
node main.ts
```

Exits 0 when every check passes.
