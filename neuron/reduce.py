"""Presses the 306 gate-free pieces of each cell into K numbers (exact mathematics: projection that keeps slow, middle and fast answers),
and proves on every cell that the pressed cell fires like the full one. python reduce.py OUT.npz"""
import json, sys, math
from pathlib import Path
import numpy as np, numba as nb
from concurrent.futures import ProcessPoolExecutor
H = Path(__file__).parent; SRC = (H/"model.py").read_text()
GATES = [("Im","m"),("Ih","m"),("NaTs","m"),("NaTs","h"),("Nap","h"),("K_P","m"),("K_P","h"),("K_T","m"),("K_T","h"),("Kv3_1","m"),("Ca_HVA","m"),("Ca_HVA","h"),("Ca_LVA","m"),("Ca_LVA","h")]
V0, DV, ROWS = -150., .1, 2501
def load(sid):
    ns = {"__file__": str(H/"model.py"), "__name__": "cell"}; exec(SRC.replace('"data/cells/508421103"', f'"data/cells/{sid}"'), ns); return ns
def tables(ns, dt):
    t = np.zeros((ROWS, 32))
    for r in range(ROWS):
        v = V0+r*DV+1e-9; q = {c: ns["CH"][c]["rates"](v) for c in ns["CH"] if c != "SK"}
        for j, (c, g) in enumerate(GATES): t[r,j] = q[c][g+"Inf"]; t[r,16+j] = math.exp(-dt/q[c][g+"Tau"])
        t[r,14] = q["Nap"]["mInf"]
    return t
def press(ns, shifts):
    """-> soma C, G, modes: speeds lam, doors P (K x 3: body, near branch, far branch). shifts None = every mode, nothing pressed"""
    s = ns["build"](); p, ga, C, G = s["parent"], s["ga"], s["C"], s["G"]; n = len(p); A = np.diag(G.copy())
    for i in range(1, n): A[i,i]+=ga[i]; A[p[i],p[i]]+=ga[i]; A[i,p[i]]-=ga[i]; A[p[i],i]-=ga[i]
    f = np.flatnonzero(C == 0); r = np.flatnonzero(C > 0)
    if len(f): A = A[np.ix_(r,r)]-A[np.ix_(r,f)] @ np.linalg.solve(A[np.ix_(f,f)], A[np.ix_(f,r)])
    path = np.zeros(n)
    for i in range(1, n): path[i] = path[p[i]]+1/ga[i]
    kind = s["sec"][r]; dist = path[r]; far = "apic" if (kind == "apic").any() else "dend"
    def site(k, q): i = np.flatnonzero(kind == k); return i[np.argsort(dist[i])[int(q*(len(i)-1))]]
    doors = [site("dend", .5), site(far, .8)]; c = C[r]; h = 1/np.sqrt(c[1:]); Mx = A[1:,1:]*h*h[:,None]; P = np.zeros((len(r)-1, 3)); P[:,0] = -A[1:,0]*h
    for j, d in enumerate(doors): P[d-1,j+1] = h[d-1]
    if shifts is not None:
        Q, _ = np.linalg.qr(np.concatenate([np.linalg.solve(Mx+x*np.eye(len(Mx)), P) for x in shifts], 1)); Mx = Q.T@Mx@Q; P = Q.T@P
    lam, U = np.linalg.eigh((Mx+Mx.T)/2); assert lam.min() > 0; return c[0], A[0,0], lam, U.T@P
@nb.njit(fastmath=True, cache=True)
def sim(C0, G0, lam, P, g, ca_par, tabs, dts, e, amp, door, pre, dur, quiet):
    """voltages counted from the resting battery. two step sizes: dts[0] while something happens, dts[1] while quiet (if quiet)"""
    K = len(lam); y = np.zeros(K); v = 0.; ca = 1e-4; x = np.zeros(16); p = (e[0]-V0)/DV; x[:15] = tabs[0,int(p),:15]; x[15] = 0; t = 0.; spikes = []; n = 0; T = pre+dur; dv = 0.; hold = 0
    while t < T:
        s = 1 if quiet and hold <= 0 and v+e[0] < -60 and abs(dv) < .3 else 0
        if s == 0: hold -= 1
        dt = dts[s]; I = amp if t >= pre else 0.; n += 1
        na = g[2]*x[2]**3*x[3]+g[3]*x[14]*x[4]; k = g[0]*x[0]+g[4]*x[5]**2*x[6]+g[5]*x[7]**4*x[8]+g[6]*x[15]+g[7]*x[9]; h = g[1]*x[1]; c = g[8]*x[10]**2*x[11]+g[9]*x[12]**2*x[13]
        eca = e[4]*np.log(2./ca)-e[0]; ica = c*(v-eca); num = C0/dt*v+na*(e[1]-e[0])+k*(e[2]-e[0])+h*(e[3]-e[0])+c*eca; den = C0/dt+G0+na+k+h+c
        if door == 0: num += I
        for i in range(K):
            y[i] = y[i]+(dt*P[i,door]*I if door else 0.); q = 1/(1+dt*lam[i]); num += P[i,0]*q*y[i]; den -= dt*P[i,0]**2*q
        o = v; v = num/den; dv = (v-o)/dt
        for i in range(K): y[i] = (y[i]+dt*P[i,0]*v)/(1+dt*lam[i])
        p = (v+e[0]-V0)/DV; r = int(p); u = p-r
        for j in range(15): a = tabs[s,r,j]+u*(tabs[s,r+1,j]-tabs[s,r,j]); d = tabs[s,r,16+j]+u*(tabs[s,r+1,16+j]-tabs[s,r,16+j]); x[j] = a+(x[j]-a)*d
        goal = 1e-4-ca_par[1]*ica; ca = goal+(ca-goal)*np.exp(-dt/ca_par[0]); z = 1/(1+(.00043/ca)**4.8); x[15] = z+(x[15]-z)*np.exp(-dt); t += dt
        if s == 0 and (v+e[0] > -60 or abs(dv) >= .3): hold = 20
        if o+e[0] < -20 <= v+e[0]: spikes.append(t-pre)
    return np.array(spikes), n
def par(ns):
    A0 = ns["build"]()["area"][0]*1e-2; S = ns["SOMA"]; g = np.array([S["gbar_"+c]*A0 for c in ns["CHANNELS"]]); d = S["decay_CaDynamics"]
    return g, np.array([d, d*1e4*S["gamma_CaDynamics"]/(2*ns["FARADAY"]*.1)/A0]), np.array([ns["E_PAS"], 53., -107., -45., ns["R_GAS"]*(ns["CELSIUS"]+273.15)/(2*ns["FARADAY"])*1e3])
SHIFTS = {6: (0, .5), 9: (0, .2, 3.), 12: (0, .1, 1., 10.)}
def one(sid):
    ns = load(sid); g, c, e = par(ns); q = {n: press(ns, s) for n, s in {**SHIFTS, 0: None}.items()}; D = {d: tables(ns, d) for d in (.025, .1, .5, 1.)}
    real = {round(x["stimulus_absolute_amplitude"]): x["num_spikes"] or 0 for m, sw, sp in json.load(open(H/"data/cells.json")) if sp["id"] == sid for x in sorted(sw, key=lambda x: x["num_spikes"] or 0) if x["stimulus_name"] == "Long Square" and x["stimulus_absolute_amplitude"] > 0}
    A = sorted(real); A = [A[int(i)] for i in np.linspace(0, len(A)-1, 3)]; res = {}
    def run(k, dts, quiet): return [sim(*q[k], g, c, np.array([D[d] for d in dts]), np.array(dts), e, a/1000*w, door, 200., 1000., quiet) for a in A for door, w in ((0, 1.), (1, 1.), (2, 1.5))]
    full = run(0, (.025, .025), False); cnt = lambda r: np.array([len(x[0]) for x in r])
    for name, k, dts, qu in [("K12 .025", 12, (.025, .025), 0), ("K12 .1", 12, (.1, .1), 0), ("K12 .1/.5", 12, (.1, .5), 1), ("K12 .1/1", 12, (.1, 1.), 1), ("K9 .1/1", 9, (.1, 1.), 1)]:
        r = run(k, dts, qu); d = abs(cnt(r)-cnt(full)); res[name] = (d.max(), d.sum(), cnt(full).sum(), max([abs(a[0][0]-b[0][0]) for a, b in zip(r, full) if len(a[0]) and len(b[0])] or [0]), np.mean([x[1] for x in r]))
    return sid, len(q[0][2])+1, res, [(a, real[a], int(len(full[3*i][0]))) for i, a in enumerate(A)]
def cells():
    out = []
    for m, sw, sp in json.load(open(H/"data/cells.json")):
        f = json.loads((H/f"data/cells/{sp['id']}/fit_parameters.json").read_text())
        if any(x["mechanism"] == "NaTs" for x in f["genome"]): out.append((sp["id"], [t["name"].split(" - ")[-1] for t in sp["specimen_tags"]][-1]))
    return out
if __name__ == "__main__":
    L = cells(); print(len(L), "cells with the same ten channels;", sum(k == "aspiny" for _, k in L), "aspiny,", sum(k == "sparsely spiny" for _, k in L), "sparsely spiny")
    with ProcessPoolExecutor(6) as ex: R = []; [(R.append(x), print(x[0], {k: tuple(round(float(z), 1) for z in v) for k, v in x[2].items()}, flush=True)) for x in ex.map(one, [i for i, _ in L])]
    print("pieces per cell", min(r[1] for r in R), "to", max(r[1] for r in R))
    for n in R[0][2]: a = np.array([r[2][n] for r in R]); print(f"{n:9}: firings wrong {a[:,1].sum():.0f} of {a[:,2].sum():.0f}, worst {a[:,0].max():.0f}, first firing off by at most {a[:,3].max():.2f} ms, steps {a[:,4].mean():.0f}")
    d = [(abs(m-t), t) for r in R for a, t, m in r[3]]; print("full model against the living cells: firings wrong", sum(x for x, _ in d), "of", sum(t for _, t in d)); 
    for r in R: print(r[0], r[3])
