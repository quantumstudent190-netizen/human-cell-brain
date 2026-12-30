# Human Cell Brain
A small brain to talk to, wired after the human one. It thinks with fast evolved cells, or with detailed models of real human brain cells: you pick. The brain runs in your browser, on your own computer. Its big memory is on the net and grows every day.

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
| It learns in its links | What you teach it grows as links from the cells that fire to a team of answer cells. Those get no push from outside. Cut the learned links and the lessons are gone: from 47 right answers of 52 to none |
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

1. A robot reads Wikipedia four times a day, on GitHub, without anybody's PC. It takes the ready-made weekly files, so no server is asked page by page.
2. It keeps the first sentences of each page as a fact, with its source. The facts lie in the branch [`memory`](../../tree/memory).
3. Before it saves, the memory must pass an exam: 400 facts asked in other words, and 100 made-up names it must not know. Worse than before = nothing is saved.
4. You ask something: the fact is looked up, the cells learn it at once, and the cells answer.
5. The memory has room for 400 MB. When it is full, pages that hardly anybody reads are forgotten first.

It looks facts up by the words of the title. It does not understand them, and it cannot put two facts together.

## One shared mind
Only when a visitor switches it on:

- **Lessons** go to everybody once two different people taught the same.
- **Praise and scolding** make a fact stronger or weaker in the memory.
- **Topics it did not know** are kept when the robot meets them, also when few people read them.

Links, addresses, long numbers and dirty words are refused. The talk itself is never sent. To tell people apart it keeps one scrambled number, no address. The robot takes all of it in on its next trip.

## Can it learn anything?
It can be put on any task with numbers in, a choice out, and "right" or "wrong". One setting for all, 500 tries each, 3,000 cells:

| Task | Right | Guessing |
|---|---|---|
| Is the number of ons among three switches odd | 100% | 50% |
| Which of two amounts is bigger | 100% | 50% |
| Which way does a point lie | 97% | 25% |
| Read a digit from 0 to 5 with 10% wrong dots | 98% | 16% |
| Remember what it saw one step ago (with short memory on) | 100% | 33% |
| Add two numbers whose sum it was never told | **0%** | 11% |

So it learns patterns, not rules it could carry over to new sums. `node test.js tasks` repeats this table.

## Which cell is best?
Three kinds were raced. The page offers the human cell and the evolved one.

- **Human:** the detailed model of a real cell.
- **Simple:** a leaky bucket. It fills, it leaks, it fires when full.
- **Evolved (the standard):** the simple cell after 16 generations of evolution in the computer. Children mixed the eleven numbers of their parents, and the better ones lived on. `node evolve.js` repeats it with new luck.

What evolution added: each firing now lifts the rim of the bucket a little for a while, so a cell that fires a lot gets tired. Real human cells do that too.

Every line: six different brains the evolution never met. "Same time" gives each kind as many cells as the same computing time pays for. "Little time" is about a fifth of that.

| Task | Human | Simple | Evolved | Best |
|---|---|---|---|---|
| Speed: time for one living second, 10000 cells | 1388.9 ms ± 232.1 | 65.5 ms ± 13.9 | 39.7 ms ± 0.8 | evolved |
| 3000 cells: three different switches: is the number of ons odd | 99.2% ± 1.3 | 100% ± 0 | 100% ± 0 | even |
| 3000 cells: which of two amounts is bigger | 98.6% ± 0.8 | 100% ± 0 | 100% ± 0 | evolved and simple |
| 3000 cells: which way does a point lie (4 ways) | 92% ± 2.7 | 97.3% ± 1.2 | 95.3% ± 1.2 | simple |
| 3000 cells: read a digit 0 to 5 drawn with 10% wrong dots | 98.4% ± 1 | 99.4% ± 0.8 | 99.2% ± 0.7 | even |
| 3000 cells: add two numbers from 0 to 4, sums it was never told | 0.4% ± 0.5 | 0% ± 0 | 0% ± 0 | even |
| 3000 cells: remember what it saw one step ago | 98.2% ± 1.8 | 100% ± 0 | 100% ± 0 | even |
| 3000 cells: keep 30 patterns after hearing each once | 92.8% ± 3.3 | 100% ± 0 | 100% ± 0 | simple and evolved |
| 10000 cells: talk, give the taught answer while awake | 92.9% ± 2.3 | 74% ± 2 | 88.1% ± 1.9 | human |
| same time: talk | 63.5% ± 2.4 | 72.8% ± 3.1 | 88.8% ± 0.8 | evolved |
| same time: keep 100 patterns | 42.2% ± 5.3 | 95.8% ± 1.2 | 99.7% ± 0.5 | evolved |
| same time: which way does a point lie (4 ways) | 87.6% ± 3.5 | 97.8% ± 0.8 | 96.2% ± 0.9 | simple |
| same time: read a digit 0 to 5 drawn with 10% wrong dots | 97.2% ± 0.7 | 99% ± 0.6 | 98.9% ± 1.2 | simple and evolved |
| little time: talk | - | 83% ± 2.2 | 87.8% ± 2 | evolved |
| little time: keep 100 patterns | - | 58.2% ± 6.1 | 98.3% ± 1.2 | evolved |
| little time: which way does a point lie (4 ways) | - | 96.6% ± 1.9 | 95.2% ± 1.5 | even |
| little time: read a digit 0 to 5 drawn with 10% wrong dots | - | 99.3% ± 0.4 | 98.3% ± 1.6 | even |

- **With the same computing time, evolved cells are best at talking and at keeping many patterns**, and about as good at the rest.
- With the same number of cells, human cells are still a little ahead at talking while awake.
- The evolution was judged on made-up sentences, patterns to keep and a two-switch riddle, with other seeds. So talking and keeping patterns are the same sort of task it grew up with, only new ones. At the tasks of another sort it brought no gain.
- Speeds were measured one kind after the other on one PC, the best of several runs. A game ran at the same time, so another PC gives other times.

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
- List of dirty words: Shutterstock, CC BY 4.0, https://github.com/LDNOOBW
- The sources of the 42 inborn likes and fears stand beside each one in `web/data.js`

Made by [Lemwright](https://lemwright.pages.dev).
