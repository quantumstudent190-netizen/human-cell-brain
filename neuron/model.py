"""One real human neuron (Allen cell 508421103), read from its published files into numbers the engine runs."""
import json, math, re
from pathlib import Path
import numpy as np
RAW = Path(__file__).parent / "data/cells/508421103"
FIT = json.loads((RAW / "fit_parameters.json").read_text())
FARADAY, R_GAS = 96485.309, 8.3144621
CHANNELS = ["Im", "Ih", "NaTs", "Nap", "K_P", "K_T", "SK", "Kv3_1", "Ca_HVA", "Ca_LVA"]
CELSIUS = FIT["conditions"][0]["celsius"]
EREV = FIT["conditions"][0]["erev"][0]
E_PAS = FIT["passive"][0]["e_pas"]
RA = FIT["passive"][0]["ra"]
CM = {c["section"]: c["cm"] for c in FIT["passive"][0]["cm"]}
G_PAS = {g["section"]: g["value"] for g in FIT["genome"] if g["name"] == "g_pas"}
SOMA = {g["name"]: g["value"] for g in FIT["genome"] if g["section"] == "soma"}
_known = {f"gbar_{c}" for c in CHANNELS} | {"g_pas", "gamma_CaDynamics", "decay_CaDynamics"}
assert set(SOMA) == _known, f"parameters not handled: {set(SOMA) ^ _known}"

# ---- channel rules: translated by program from the original .mod files, never typed
def _block(src, head):
    i = src.index(head); i = src.index("{", i) + 1; d, j = 1, i
    while d: d += {"{": 1, "}": -1}.get(src[j], 0); j += 1
    return src[i:j-1]
def _py(body):
    out, ind = [], 1
    for ln in body.replace("^", "**").splitlines():
        ln = ln.split(":")[0].strip()
        if not ln or ln.startswith(("LOCAL", "UNITS")): continue
        if ln.startswith("}"): ind -= 1; ln = ln[1:].strip()
        if not ln: continue
        op = ln.endswith("{")
        out.append("  " * ind + (ln[:-1].strip() + ":" if op else ln)); ind += op
    return "\n".join(out)
def load_channel(name):
    src = "\n".join(l.split(":")[0] for l in (RAW / f"modfiles/{name}.mod").read_text().splitlines())
    ns = {"exp": math.exp, "fabs": abs, "celsius": CELSIUS}
    for k, v in re.findall(r"(\w+)\s*=\s*([-\d.eE]+)", _block(src, "PARAMETER")): ns[k] = float(v)
    if "FUNCTION vtrap" in src: exec("def vtrap(x, y):\n" + _py(_block(src, "FUNCTION vtrap")) + "\n  return vtrap", ns)
    arg = "ca" if name == "SK" else "v"
    exec(f"def rates({arg}):\n" + _py(_block(src, "PROCEDURE rates")) + "\n  return locals()", ns)
    gexpr = re.search(r"\bg\s*=\s*(gbar[^\n]*)", _block(src, "BREAKPOINT")).group(1).strip()
    states = re.findall(r"^\s*([mhz])\b", _block(src, "STATE"), re.M)
    ion = "h" if "ihcn" in src else re.search(r"READ e(\w+)", src).group(1)
    return dict(rates=ns["rates"], g=compile(gexpr, name, "eval"), states=states, ion=ion, ns=ns)
CH = {c: load_channel(c) for c in CHANNELS}

# ---- shape: sections cut into pieces like the official runner does (nseg = 1 + 2*int(L/40))
def build():
    pts = {}
    for l in (RAW / "reconstruction.swc").read_text().splitlines():
        if l.strip() and l[0] != "#":
            a = l.split(); pts[int(a[0])] = (int(a[1]), np.array([float(x) for x in a[2:5]]), float(a[5]), int(a[6]))
    kids = {}
    for i, p in pts.items(): kids.setdefault(p[3], []).append(i)
    root, = [i for i, p in pts.items() if p[0] == 1]
    kind = {3: "dend", 4: "apic"}
    parent, area, ga, cm, gp, sec = [-1], [4*math.pi*pts[root][2]**2], [0.], [CM["soma"]], [G_PAS["soma"]], ["soma"]
    def cable(xyz, rad, at, rhalf0, k, more):
        """add one section; returns (node, resistance) where its children start"""
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xyz, axis=0), axis=1))]
        keep = np.r_[True, np.diff(s) > 0]; s, rad = s[keep], rad[keep]; L = s[-1]
        n = 1 + 2*int(L/40)
        cuts = np.unique(np.r_[s, np.linspace(0, L, 2*n+1)]); r = np.interp(cuts, s, rad)
        dx = np.diff(cuts); a = math.pi*(r[1:]+r[:-1])*np.hypot(dx, np.diff(r)); res = RA*dx/(math.pi*r[1:]*r[:-1])*1e-2
        h = np.minimum((((cuts[1:]+cuts[:-1])/2)/(L/(2*n))).astype(int), 2*n-1)
        A, Rr = np.bincount(h, a, 2*n), np.bincount(h, res, 2*n)
        carry = rhalf0
        for q in range(n):
            parent.append(at); area.append(A[2*q]+A[2*q+1]); ga.append(1/(carry+Rr[2*q])); cm.append(CM[k]); gp.append(G_PAS[k]); sec.append(k)
            at, carry = len(parent)-1, Rr[2*q+1]
        if more > 1:                                    # fork: a point without skin
            parent.append(at); area.append(0.); ga.append(1/carry); cm.append(0.); gp.append(0.); sec.append("fork")
            at, carry = len(parent)-1, 0.
        return at, carry
    cable(np.array([[0,0,0],[30,0,0.]]), np.array([.5,.5]), 0, 0., "axon", 1)
    cable(np.array([[0,0,0],[30,0,0.]]), np.array([.5,.5]), len(parent)-1, RA*15/(math.pi*.25)*1e-2, "axon", 0)
    todo = [(root, c, 0, 0.) for c in kids[root] if pts[c][0] != 2]
    while todo:
        p, c, at, carry = todo.pop()
        run = [c] if p == root else [p, c]
        t = pts[c][0]
        while True:
            nx = [k for k in kids.get(run[-1], []) if pts[k][0] != 2]
            if len(nx) == 1 and pts[nx[0]][0] == t: run.append(nx[0])
            else: break
        if len(run) < 2: run = [p] + run
        at, carry = cable(np.array([pts[i][1] for i in run]), np.array([pts[i][2] for i in run]), at, carry, kind[t], len(nx))
        todo += [(run[-1], k, at, carry) for k in nx]
    depth = np.zeros(len(parent), int)
    for i in range(1, len(parent)): depth[i] = depth[parent[i]] + 1
    order = np.argsort(depth, kind="stable"); new = np.argsort(order)      # level by level: neighbours do not wait for each other
    parent = np.array([-1 if parent[i] < 0 else new[parent[i]] for i in order])
    area, ga, cm, gp, sec = (np.array(a)[order] for a in (area, ga, cm, gp, sec))
    return dict(parent=parent, area=area, ga=ga, C=cm*area*1e-5,
                G=gp*area*1e-2, sec=sec)
if __name__ == "__main__":
    m = build(); print("pieces", len(m["parent"]), "skin um2", m["area"].sum().round(), "nF", m["C"].sum().round(4), "input MOhm", end=" ")
    n = len(m["parent"]); M = np.diag(m["G"].copy())
    for i in range(1, n):
        p, g = m["parent"][i], m["ga"][i]; M[i,i]+=g; M[p,p]+=g; M[i,p]-=g; M[p,i]-=g
    print("passive only", np.linalg.inv(M)[0,0].round(1)); assert (m["parent"][1:] < np.arange(1, n)).all()
    for c in CH: print(c, CH[c]["ion"], CH[c]["states"], {k: round(v, 5) for k, v in CH[c]["rates"](1e-4 if c == "SK" else -70.).items() if "Inf" in k or "Tau" in k})
