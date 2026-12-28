"""The detailed human cells that match their living cell best -> ../web/human.js (tables once, numbers per cell)"""
import ast, base64, json, re
import numpy as np, reduce as R
rows = {int(m[1]): ast.literal_eval(m[2]) for m in re.finditer(r"^(\d+) (\[\(.*\)\])$", (R.H/"data/proof.txt").read_text(), re.M)}
kind = dict(R.cells()); miss = {i: sum(abs(m-t) for _, t, m in r)/max(1, sum(t for _, t, _ in r)) for i, r in rows.items()}
spiny = sorted([i for i in rows if kind[i] == "spiny"], key=miss.get); spiny = [i for i in spiny if miss[i] <= .35]; calm = sorted([i for i in rows if kind[i] != "spiny"], key=miss.get)[:1]
print(len(spiny), "exciting cells, off by", [round(miss[i], 2) for i in spiny], "| calming", calm, round(miss[calm[0]], 2))
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a, "<f4").tobytes()).decode()
out, first = [], None
for i in spiny+calm:
    ns = R.load(i); g, ca, e = R.par(ns); C0, G0, lam, P = R.press(ns, R.SHIFTS[12]); D = np.array([R.tables(ns, .1)]*2)
    hz = lambda a: len(R.sim(C0, G0, lam, P, g, ca, D, np.array([.1, .1]), e, a, 0, 300., 700., 0)[0])
    lo, hi = 0., 1.
    for _ in range(12): m = (lo+hi)/2; lo, hi = (lo, m) if hz(m) else (m, hi)
    out.append([C0, G0, e[0], *ca, hi, *g, *lam, *P.T.ravel()]); first = first or ns; print(i, "starts firing at", round(hi*1000), "pA")
t = np.zeros((R.ROWS, 32))
for r in range(R.ROWS):
    q = {c: first["CH"][c]["rates"](R.V0+r*R.DV+1e-9) for c in first["CH"] if c != "SK"}
    for j, (c, s) in enumerate(R.GATES): t[r,j] = q[c][s+"Inf"]; t[r,16+j] = q[c][s+"Tau"]
    t[r,14] = q["Nap"]["mInf"]
(R.H/"../web/human.js").write_text(f'// {len(out)} detailed human cortex cells (Allen Institute): body C, G, rest, calcium 2, firing start nA, 10 gates, 12 branch speeds, 3x12 doors; last one calms\nconst HUMAN={{n:{len(out)},w:{len(out[0])},cells:"{b64(out)}",gates:"{b64(t)}",calcium:{round(e[4],6)}}};\n')
