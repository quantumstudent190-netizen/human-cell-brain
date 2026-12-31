# Human Cell Brain

> **Discontinued side project, stored on 31 December 2026.** The page stays online with a notice (branch `final`); the reading robot is off and sharing is closed. State and how to go on: `web/NEXT.md`.
A small brain to talk to, wired after the human one. It thinks with fast evolved cells, or with detailed models of real human brain cells: you pick. The brain runs in your browser, on your own computer. Its big memory is on the net, and a robot renews it every day.

**Try it:** https://human-cell-brain.ablit.workers.dev

Talk to it, praise or scold it, teach it answers, read to it, give it candy, let it sleep. Every dot is one cell. You choose how many.

## What is real and what is not
| | |
|---|---|
| Real, when you pick human cells | 12 models fitted to living human cortex cells (Allen Institute): ten kinds of gates, calcium, the whole branch tree. Alone they fire within about 13 to 34% of the real cells |
| From animals | who links to whom between the six layers of the cortex |
| My estimates | links between brain areas, link strength, how strongly the body steers it |
| Stand-ins | cells outside the cortex are cortex cells |
| Not real | it does not understand language, it does not think like a person, it is not alive |
| It learns in its links | What you teach it grows as links from the cells that fire to a team of answer cells. Those get no push from outside. Cut the learned links and the lessons are gone: from 51 right answers of 52 to none |
| Not in the links | fear, moods and long games use a simpler layer on top. The first wiring between layers and areas stays as it is |

## How it learns
| Like people | What it does | Test |
|---|---|---|
| Reward and punishment | surprise strengthens or weakens an answer | `choice` |
| Fear | one bad event is enough, calm lessons help slowly | `fear` |
| Being shown | links grow from the thought to the answer | `links` |
| Sleep | plays its lessons again | `sleep` |
| Forgetting and spaced practice | links fade over days. Four lessons on four days last longer than four at once (Cepeda 2006) | `spacing` |
| Trying to remember | finding an answer by itself makes it last (Roediger and Karpicke 2006) | `recall` |
| Watching others | learns from what happens to somebody else (Bandura 1965) | `watch`, `talk` |
| Getting used to things | the same noise frightens less and less (Thompson and Spencer 1966) | `used` |
| Listening | learns which word follows which (Saffran 1996), then makes its own sentences | `listen` |
| Asking | asks what a new word means and keeps the answer (curiosity, Gruber 2014). It takes whatever you say next; scold it and it forgets that again | `asks` |

The tests repeat what was found in people, in a very small form. The strength of each effect is my choice, not measured in humans. The listening part is a second small brain of 3,000 cells.

## Its big memory
Cells can keep about 400 answers. People do not keep everything in mind either, so it got a **long-term memory** beside the cells.

1. Until 31 December 2026 a robot read four times a day, on GitHub, without anybody's PC: Wikipedia from its ready-made weekly files, and the open web from [FineWeb-Edu](https://huggingface.co/datasets/HuggingFaceFW/fineweb-edu), a chosen part of [Common Crawl](https://commoncrawl.org). It asks no website itself, so none is burdened. The other side: web pages in it are months or years old.
2. It keeps the beginning of each page and its fact box, with the source, and makes an index of every word. All of it lies in the branch [`mind`](../../tree/mind).
3. Before it saves, the memory must pass an exam: 400 facts asked in other words, and 100 made-up names it must not know. Worse than before = nothing is saved.
4. You ask something: the fact is looked up, the cells learn it at once, and the cells answer.
5. There is room for 650 MB of encyclopedia text and 250 MB of web text. When it is full, pages that hardly anybody reads are forgotten first.
6. Which sentence answers best was learned from questions with known answers (`web/rank.py`). Which words mean something alike was learned from reading only (`web/words.py`).

**How much can it hold?** The cells: some hundred answers. The library: GitHub likes a repository below 1 GB and strongly asks for less than 5 GB. It is about 0.4 GB now, and it stops growing at about 0.6 GB. Its release files have no total limit, only 2 GB each; that is the way to grow later.

It does not understand what it reads, and it cannot put two facts together.

## One shared mind
Only when a visitor switches it on:

- **Lessons** go to everybody once the same one came from three different internet connections, and only where the encyclopedia knows nothing. They are marked "A visitor".
- **Praise and scolding** from three connections make a fact stronger or weaker. Scolding cannot delete one.
- **Topics it did not know**, asked for by two, were kept when the robot met them, also when few people read them.

Links, addresses, long numbers, likely names and a list of bad words are refused. No filter is perfect: a program does not understand malice. The talk itself is never sent, and neither is what you read to it. To tell people apart it keeps one scrambled number and the day, for a year, no address. The robot takes all of it in on its next trip.

## Can it learn anything?
It can be put on any task with numbers in, a choice out, and "right" or "wrong". One setting for all, 500 tries each, 3,000 cells:

| Task | Right | Guessing |
|---|---|---|
| Is the number of ons among three switches odd | 100% | 50% |
| Which of two amounts is bigger | 100% | 50% |
| Which way does a point lie | 98% | 25% |
| Read a digit from 0 to 5 with 10% wrong dots | 99% | 16% |
| Remember what it saw one step ago (with short memory on) | 100% | 33% |
| Add two numbers whose sum it was never told | **0%** | 11% |

So the cells learn patterns, not rules. `node test.js tasks` repeats this table.

**Rules** are found by another part (`web/rules.js`). It gets two abilities: keep the order of what it hears, and do a thing again and again. From counting and two solved examples of a sign it tries out what explains them all. So "2 + 3 = 5" leads to 991 + 877, plus leads to times, and a sign you made up works too. `node test_rules.mjs` proves it on 200 new sums.

## Known tests
Sixteen public tests, on questions it was not improved on. `web/bench.json` holds the numbers, `node bench.mjs all test` repeats them.

| Test | 30 Dec, before | 30 Dec, after | Guessing |
|---|---|---|---|
| Questions people typed into a search box (`webquestions`) | 12% | 18% | 0% |
| Questions to Google (`nq`) | 5.9% | 13.5% | 0% |
| Quiz questions (`triviaqa`) | 6.4% | 15.9% | 0% |
| School science, easy (`arc_easy`) | 25% | 45.3% | 25% |
| School science, hard (`arc_challenge`) | 25% | 21.5% | 25% |
| Science with thinking (`openbookqa`) | 25% | 20.6% | 25% |
| Good sense (`commonsenseqa`) | 20% | 30.1% | 20% |
| Yes or no about a text (`boolq`) | cannot | cannot | 61.4% |
| Small stories (`babi`) | cannot | cannot | 16% |
| Which words mean the same (`simlex`) | -0.03 | 0.19 | 0 |
| Which words belong together (`wordsim`) | 0.04 | 0.60 | 0 |
| Reading handwritten numbers (`mnist`) | 87.2% | 96.6% | 10% |
| Telling clothes apart (`fashion`) | 59.9% | 82.6% | 10% |
| Balancing a pole (`cartpole`) | 388.8 | 388.8 | 22.3 |
| Swinging a car up a hill (`mountaincar`) | -200 | -200 | -200 |
| Swinging a two-part arm up (`acrobot`) | -154.5 | -154.5 | -498.7 |

Hard science questions are still no better than guessing. For the three question tests an answer counts when it stands in the sentence the brain says. That is easier than "exact match" in papers, so do not compare the two. The sentence chooser was trained on other questions of the same three collections.

## Show it something
It is a chatbot. Add a picture or a sound (or record one) and say "this is a cat": it learns the name. Without words, or with "what is this?", it says what it thinks it is. "Draw a cat" and "what does a siren sound like?" bring back how it imagines what it was shown. It knows only what you showed it, up to 64 names of each kind, and keeps them, like your lessons, in this browser for your next visit; "Forget" in the settings erases it all. Tested on real data it never saw: 44% of small photos of 10 kinds right after 6,000 examples (guessing 10%), 72% of 8 spoken words by voices it never heard (guessing 12.5%). It hears single sounds, it does not understand spoken sentences.

When its library holds no answer, it asks whether it may look on Wikipedia. Only after a yes does your question go there.

## Which cell is best?
Four kinds were raced. The page offers the human cell and the evolved one, which it calls "simple cells".

- **Human:** the detailed model of a real cell.
- **Simple:** a leaky bucket. It fills, it leaks, it fires when full.
- **Early:** the simple cell after a first evolution of its eleven numbers.
- **Evolved (the standard):** a second evolution, for memory. It could also change how cells work together: how many share a thought, how many hold one answer, how long a push lasts.

What evolution found: a cell gets tired when it fires a lot, as real ones do. Only 2 of 100 cells take part in a thought, so thoughts disturb each other less.

It stopped at a plateau: a third evolution brought nothing better (0.935 against 0.932, within the noise). `node evolve.js` repeats the search with new luck.

Every line: six different brains the evolution never met. "Same time" gives each kind as many cells as the same computing time pays for. "Little time" is about a fifth of that.

| Task | Human | Simple | Early | Evolved | Best |
|---|---|---|---|---|---|
| Speed: time for one living second, 10000 cells | 920.7 ms ± 36.2 | 47.6 ms ± 1.2 | 48 ms ± 2.9 | 60.1 ms ± 11.8 | simple and early |
| 3000 cells: three different switches: is the number of ons odd | 99.2% ± 1.3 | 100% ± 0 | 100% ± 0 | 100% ± 0 | even |
| 3000 cells: which of two amounts is bigger | 98.6% ± 0.8 | 100% ± 0 | 100% ± 0 | 99.8% ± 0.5 | simple and early and evolved |
| 3000 cells: which way does a point lie (4 ways) | 92% ± 2.7 | 97.3% ± 1.2 | 95.3% ± 1.2 | 95.8% ± 0.7 | simple |
| 3000 cells: read a digit 0 to 5 drawn with 10% wrong dots | 98.4% ± 1 | 99.4% ± 0.8 | 99.2% ± 0.7 | 98.4% ± 1 | even |
| 3000 cells: add two numbers from 0 to 4, sums it was never told | 0.4% ± 0.5 | 0% ± 0 | 0% ± 0 | 1.1% ± 2.7 | even |
| 3000 cells: remember what it saw one step ago | 98.2% ± 1.8 | 100% ± 0 | 100% ± 0 | 100% ± 0 | even |
| 3000 cells: keep 30 patterns after hearing each once | 92.8% ± 3.3 | 100% ± 0 | 100% ± 0 | 100% ± 0 | simple and early and evolved |
| 10000 cells: talk, give the taught answer while awake | 92.9% ± 2.3 | 74% ± 2 | 88.1% ± 1.9 | 97.4% ± 1 | evolved |
| same time: talk | 57.7% ± 4.4 | 72.8% ± 3.1 | 88.8% ± 0.8 | 98.1% ± 0 | evolved |
| same time: talk, the question in other words | 50.3% ± 3.1 | 61.9% ± 3.7 | 82.1% ± 1.6 | 80.4% ± 1.4 | early and evolved |
| same time: keep 100 patterns | 40.3% ± 2.7 | 95.8% ± 1.2 | 99.3% ± 0.8 | 100% ± 0 | evolved and early |
| same time: keep 400 patterns | 17.4% ± 1.7 | 46.2% ± 2.5 | 71.5% ± 1.2 | 97% ± 0.4 | evolved |
| same time: which way does a point lie (4 ways) | 88.9% ± 1.6 | 97.8% ± 0.8 | 95.9% ± 2.2 | 97.2% ± 1.4 | simple and evolved and early |
| same time: read a digit 0 to 5 drawn with 10% wrong dots | 97.6% ± 1 | 99% ± 0.6 | 98.7% ± 1.7 | 98.7% ± 0.6 | simple and evolved and early |
| little time: talk | - | 83% ± 2.2 | 91% ± 1.6 | 97.8% ± 0.8 | evolved |
| little time: keep 100 patterns | - | 58.2% ± 6.1 | 95.7% ± 2.6 | 100% ± 0 | evolved |
| little time: which way does a point lie (4 ways) | - | 96.6% ± 1.9 | 96.4% ± 1.8 | 95.9% ± 2 | even |
| little time: read a digit 0 to 5 drawn with 10% wrong dots | - | 99.3% ± 0.4 | 99.3% ± 0.7 | 99.1% ± 0.5 | even |

- **With the same computing time, the evolved cell is best at talking and at keeping many patterns.** At the other tasks the fast kinds are about even.
- The evolution was judged on made-up sentences, patterns to keep and a two-switch riddle, with other seeds. So talking and keeping patterns are the same sort of task it grew up with, only new ones.
- Questions in other words: a small rule helps all kinds here. When it knows at least half of a sentence word for word, it listens to that part.
- Speeds were measured one kind after the other on one PC while other programs ran. The three fast kinds are about equally fast, about 20 times faster than the human cell.

`node test.js race` repeats this table.

## What is inside
| Folder | What |
|---|---|
| `web` | the page and its engine (C to WebAssembly, JavaScript). `web/README.md` says how to build and test |
| `neuron` | one human neuron in x86-64 assembly and OpenCL, its proofs, and the program that presses a cell into few numbers |

Quick test, only Node needed: `cd web`, then `node test.js cell` and `node test.js wiring`.

## License
[Free to use, read, change and share](LICENSE), at work too. Do not sell it and do not build it into a closed or paid product. That makes it "source available"; it is not an open source license in the strict sense of the OSI.
The cell data belongs to the Allen Institute and may not be used commercially without its permission.

## Sources
- Allen Cell Types Database, Allen Institute for Brain Science, 2015, https://celltypes.brain-map.org
- T. C. Potjans, M. Diesmann, "The cell-type specific cortical microcircuit", Cerebral Cortex, 2014
- Facts of the big memory: the authors of [Wikipedia](https://en.wikipedia.org) and [Simple English Wikipedia](https://simple.wikipedia.org), CC BY-SA 4.0. That branch has its own license
- Web pages of the big memory: FineWeb-Edu, Hugging Face, ODC-By 1.0, made from Common Crawl; the texts belong to their authors
- List of dirty words: Shutterstock, CC BY 4.0, https://github.com/LDNOOBW
- The sources of the 42 inborn likes and fears stand beside each one in `web/data.js`

Made by [Lemwright](https://lemwright.pages.dev).
