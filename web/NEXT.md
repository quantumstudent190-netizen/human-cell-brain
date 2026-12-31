# Being built (30 Dec, night)
- Plan: Brain-plan.json / .html (not in git), 10 goals. Now at goal 1: put the finished work online.
- Ready: page with workshop, drawing tool, rules, new library; test_page.mjs (set CHROME_KIT), test_read, test_make, test_rules, test.js talk are ALL OK.
- Left for goal 1: sentence chooser learned again (rank.py) so that "what is the population of france" is not answered with "what is France"; `node test.js memory`; `node bench.mjs all test` writes bench.json, question tests again after the chooser changed; robot trip 52874920203 must be green (new word roots); then build, test, `npx wrangler deploy`, compare sha256, `node test_page.mjs https://human-cell-brain.ablit.workers.dev/`, second check, tell Art.
- Known weak: "why do cats purr" gets a wrong reason instead of "I do not know". Belongs to goal 4 (think, know what it does not know).
