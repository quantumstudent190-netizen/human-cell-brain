# One real human neuron, in assembly
A pyramidal cell from living human brain tissue (middle temporal gyrus), Allen Cell Types Database, cell 508421103, model 549384713.

| File | What it does |
|---|---|
| `engine.S` | the neuron itself, x86-64 assembly (AVX2 + FMA, Windows) |
| `model.py` | reads the cell's shape, channel strengths and channel rules from its published files |
| `neuron.py` | prepares the tables, starts the engine; also the slow exact version (`reference`) |
| `gpu.cl`, `gpu.py` | the same neuron on the graphics card (OpenCL) |
| `check.py` | engine against exact version and against the living cell |
| `bench.py` | speed |
| `reduce.py`, `export.py`, `truth.py` | press the branch tree of every cell into 12 numbers, prove it, hand it to `../web` |

First: in `data/` run `python find.py`, `python pick.py`, `python fetch43.py`. They fetch the cells from the Allen Institute; the files are not in this repository.

Run: `python check.py`, `python bench.py`, `python gpu.py check`, `python gpu.py`. Needs Python with numpy, and zig as the assembler (first run only).

**Growing:** neurons lie 1, 8, 16, 32.. side by side; blocks are independent, so more cores take more blocks. Each neuron has its own state, input and channel strengths (`gbar`). Input can go into any one piece of the tree (`inj`).
**Not in it:** synapses between neurons, learning, chemistry (dopamine and so on), active channels in the dendrites (the published model has them only at the cell body).
**Licence:** the Allen Institute's data and model files may not be used commercially without its permission.
