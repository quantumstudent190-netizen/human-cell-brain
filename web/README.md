# A small brain of human cells
Live: https://human-cell-brain.ablit.workers.dev (one file, runs on the visitor's computer, sends nothing).

- Build: `python build.py` (needs zig). Publish: `npx wrangler deploy` (Worker `human-cell-brain`, folder `dist`; `dist/_headers` holds the safety rules).
- Test: `node test.js` or one of `cell wiring choice maze pole fear block sleep eyes body talk speed`. `pole` and `talk` take minutes.
- `human.js` is made by `../neuron/export.py`, `cell_truth.json` by `../neuron/truth.py`.

| File | What |
|---|---|
| cells.c | the cell: ten gate kinds, calcium, branch tree pressed into 12 numbers |
| engine.js | areas, layers, links, learning, body, eyes |
| talk.js | words, first lessons, places of the dots, the worker |
| data.js | 42 inborn likes and fears with sources |
| page.html | the page |

True limits: 12 cell models for all cells; cells outside the cortex are stand-ins. Links do not learn and do not make answers better yet; learning sits in a layer on top. 32 of 43 fetched cells were usable, 11 more need another sodium gate.
Cell data: Allen Institute, no commercial use without their permission.
