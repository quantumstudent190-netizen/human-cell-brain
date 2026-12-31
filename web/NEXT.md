# State (31 Dec, 11:20)
- Owner's newest wishes: only a chatbot (text, pictures, speech, sounds in and out); a fair speed measure; beat the published results of Qwen4-35B-A3B on every test (never run Qwen here).
- Live page = commit 1e86d4fe. main is ahead; page.html is not published again until Art hands over the chat view.
- Built: senses.js (ear, photo eye, naming, imagining, voice), filters.js (made by filters.py from 36 public domain photos), looking up on Wikipedia after a yes (memory.js Desk, wikipedia; talk.js search), speed.mjs, qwen.json.
- Running: SimpleQA 200-999 with Wikipedia (bench/web_try.mjs), then practice pages (bench/web_learn.mjs, web.*.jsonl) to train a chooser of its own for fetched pages.
- Rule: SimpleQA 0-199 to improve, 200-999 only to measure. MMLU: 27.5 on 1,000 questions, guessing is 25.
- Known weak: science multiple choice at guessing; "why do cats purr", "population of france".
- Delete at the end: NEXT.md, bench/live when not needed.
