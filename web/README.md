# A small brain to talk to

> **Discontinued side project, stored on 31 December 2026.** The page stays online with a notice (branch `final`); the reading robot is off and sharing is closed. State and how to go on: `web/NEXT.md`.
Live: https://human-cell-brain.ablit.workers.dev (the brain is one file and runs on the visitor's computer; it fetches facts from `/memory/`, and sends something only after the visitor switched sharing on).

- Build: `python build.py` (needs zig). Publish: `npx wrangler deploy` (Worker `human-cell-brain`, folder `dist`; `dist/_headers` holds the safety rules).
- Test: `node test.js` or one of `bucket worker cell wiring links tasks spacing recall watch used listen asks memory choice maze pole fear block sleep eyes body talk speed`. `pole` and `talk` take minutes. Also `node test_read.mjs`, `test_make.mjs`, `test_rules.mjs`, and `node test_page.mjs [URL] [WIDTH]`: the page in a real Chrome.
- `human.js` is made by `../neuron/export.py`, `cell_truth.json` by `../neuron/truth.py`.

| File | What |
|---|---|
| cells.c | the cell: ten gate kinds, calcium, branch tree pressed into 12 numbers |
| engine.js | areas, layers, links, learning, body, eyes |
| talk.js | words, first lessons, places of the dots, the worker |
| data.js | 42 inborn likes and fears with sources |
| page.html | the page |
| memory.js | the long-term memory: finding pages by word and by meaning, choosing the sentence |
| build_mind.mjs | packs pages and index into the files of the branch `mind` |
| web_get.py | fetches the web pages for the robot |
| words.py, rank.py, rank_dump.mjs | learn the meaning of words from reading (`dist/words.bin`) and which sentence answers |
| rules.js | finds the rule behind solved examples |
| eye.js, make.js | seeing drawings; skills for the benchmarks (drawings, words, maze, pole) |
| senses.js, filters.js, filters.py | hearing, seeing photos, naming, imagining; what the eye knows from the start |
| speed.mjs, qwen.json | how fast it answers; published results of Qwen beside ours |
| bench_get.py, bench.mjs, ask.mjs | known public tests; `node ask.mjs "a question"` shows what it finds |
| read.mjs | the robot, started by `.github/workflows/read.yml`; `node test_read.mjs` tests it and the server |
| server.js, schema.sql, badwords.js | hands out the memory, takes what visitors share (Cloudflare Worker and D1) |

True limits: 12 cell models for all cells; cells outside the cortex are stand-ins. What is taught, praised or scolded in talk grows as learned links between cells (up to 128 for each of up to 4,096 cells) and is gone when they are cut. Fear, moods and long games use a layer on top. The first wiring does not change. 32 of 43 fetched cells were usable, 11 more need another sodium gate.
Cell data: Allen Institute, no commercial use without their permission.

Four kinds of cells: `new Brain({cell:"evolved"})` (default), `"early"`, `"simple"` or `"human"`. `CELL=human node test.js talk` runs a test with human cells. `node test.js race` runs all against each other and writes `race.json`. `node evolve.js` searches better numbers for the simple cell and stops at a plateau.

Free limits (read on 2026-12-30). GitHub Actions: 6 hours a job, only work for this project, a schedule stops after 60 quiet days (the last step switches it on again). Files: 100 MB each, a repository should stay under 1 GB, therefore room for about 600 MB packed and only one commit on the branch `mind`. Cloudflare: 100,000 requests a day, 10 ms of work each; D1: 100,000 rows written and 5 million read a day. Over a limit nothing costs money: the page then answers from the cells alone.
