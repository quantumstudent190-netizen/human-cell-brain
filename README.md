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
| Not yet | the links between the cells do not learn. Learning sits in a layer on top |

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
