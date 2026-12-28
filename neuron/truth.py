"""what the full, unpressed cells do -> ../web/cell_truth.json"""
import json, re, numpy as np, reduce as R, sys
from pathlib import Path
ids = [int(x) for x in sys.argv[1:]]; out = []
for k, i in enumerate(ids):
    ns = R.load(i); g, ca, e = R.par(ns); q = R.press(ns, None); D = np.array([R.tables(ns, .1)]*2)
    for a in (.05, .12, .2, .35): out.append([k, a, len(R.sim(*q, g, ca, D, np.array([.1, .1]), e, a, 0, 300., 1000., 0)[0])])
(R.H/"../web/cell_truth.json").write_text(json.dumps(out)); print(out)
