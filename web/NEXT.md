# Being built (30 Dec, 22:40)
- Plan: Brain-plan.json / .html (not in git), 10 goals. Now at goal 1. The NEW page is ONLINE since 22:31 (commit bea7bb1), live files = built files, 22 of 23 page tests OK.
- The one miss: with the full library "who was albert einstein" gives Albert Brooks (born Einstein); "capital of peru" gives capital punishment. Cause: the sentence chooser was trained on Simple Wikipedia only. Cure under way: train on the full library (bench/live = clone of branch mind): `MEM=bench/live node rank_dump.mjs ...`, `python rank.py`, then build, test, deploy, `node test_page.mjs https://human-cell-brain.ablit.workers.dev/`.
- After that: question tests again with MEM=bench/live -> bench.json; second check of goal 1; tell Art; keeper closes 247-251, 255-261, 263, 265/1, 266.
- Known weak: science multiple choice (OpenBookQA 19, ARC challenge 20) is under guessing (25). Belongs to goal 4 (think).
- Delete at the end: NEXT.md, bench/live when not needed.
