# Human Cell Brain
A small brain made with detailed models of real human brain cells. It runs in your browser, on your own computer.

**Try it:** https://human-cell-brain.ablit.workers.dev

Talk to it, praise or scold it, teach it answers, give it candy, let it sleep. Every dot is one cell. You choose how many.

## What is real and what is not
| | |
|---|---|
| Real | 12 models fitted to living human cortex cells (Allen Institute): ten kinds of gates, calcium, the whole branch tree. Alone they fire within about 13 to 34% of the real cells |
| From animals | who links to whom between the six layers of the cortex |
| My estimates | links between brain areas, link strength, how strongly the body steers it |
| Stand-ins | cells outside the cortex are cortex cells |
| Not real | it does not understand language, it does not think like a person, it is not alive |
| It learns in its links | What you teach it grows as links from the cells that fire to a team of answer cells. Those get no push from outside. Cut the learned links and the lessons are gone: from 48 right answers of 52 (human cells) to none |
| Not in the links | fear, moods and long games use a simpler layer on top. The first wiring between layers and areas stays as it is |

## Can it learn anything?
It can be put on any task with numbers in, a choice out, and "right" or "wrong". One setting for all, 500 tries each, 3,000 cells:

| Task | Right | Guessing |
|---|---|---|
| Is the number of ons among three switches odd | 99% | 50% |
| Which of two amounts is bigger | 98% | 50% |
| Which way does a point lie | 89% | 25% |
| Read a digit from 0 to 5 with 10% wrong dots | 99% | 16% |
| Remember what it saw one step ago (with short memory on) | 96% | 33% |
| Add two numbers whose sum it was never told | **0%** | 11% |

So it learns patterns, not rules it could carry over to new sums. `node test.js tasks` repeats this table.

## Do simple cells beat human cells?
You can pick either kind on the page. A simple cell is a leaky bucket: it fills, it leaks, it fires when full. Both kinds got the same links, tasks and tries, and each its own best settings: strength of the links, and how far listening quiets the cells around. Six different brains per line, 200 tries where it is praised or scolded:

| Task | Human cells | Simple cells | Clear winner |
|---|---|---|---|
| three different switches: is the number of ons odd | 99.2% ± 1.3 | 100% ± 0 | even |
| which of two amounts is bigger | 98.6% ± 0.8 | 100% ± 0 | simple |
| which way does a point lie (4 ways) | 92% ± 2.7 | 97.3% ± 1.2 | simple |
| read a digit 0 to 5 drawn with 10% wrong dots | 98.4% ± 1 | 99.4% ± 0.8 | even |
| add two numbers from 0 to 4, sums it was never told | 0.4% ± 0.5 | 0% ± 0 | even |
| remember what it saw one step ago | 98.2% ± 1.8 | 100% ± 0 | even |
| keep 30 patterns after hearing each once | 92.8% ± 3.3 | 100% ± 0 | simple |
| talk: give the taught answer while awake | 92.3% ± 3.2 | 74% ± 2 | human |
| the same talk, but 40000 simple cells against 10000 human ones | 92.3% ± 3.2 | 92.9% ± 3.1 | even |
| Speed: time for one living second, 10000 cells | 933.2 ms ± 107 | 49.5 ms ± 5.1 | simple |

**Simple cells are the better deal.** They are about 20 times faster and as good or a little better at all six single tasks and at keeping patterns. With the same number of cells, human cells are better at talking while awake, but four times as many simple cells draw level and are still faster. Human cells are there because they are close to the real thing, not because they are smarter here.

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
- The sources of the 42 inborn likes and fears stand beside each one in `web/data.js`

Made by [Lemwright](https://lemwright.pages.dev).
