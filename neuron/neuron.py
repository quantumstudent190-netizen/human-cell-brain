"""Runs the human neuron: exact slow reference, and the fast engine."""
import ctypes as C, functools, math, os, re, subprocess, tempfile
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")      # the exact version runs several at once
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import model as M
HERE = Path(__file__).parent
F32 = np.float32
GATES = [("Im","m"),("Ih","m"),("NaTs","m"),("NaTs","h"),("Nap","h"),("K_P","m"),("K_P","h"),("K_T","m"),("K_T","h"),("Kv3_1","m"),
         ("Ca_HVA","m"),("Ca_HVA","h"),("Ca_LVA","m"),("Ca_LVA","h")]
assert sorted(GATES) == sorted((c, s) for c in M.CH for s in M.CH[c]["states"] if c != "SK")
CAO, CAMIN = 2.0, 1e-4                    # NEURON's standard outside calcium; the .mod file's lowest inside calcium
RT2F = M.R_GAS*(M.CELSIUS+273.15)/(2*M.FARADAY)*1e3
SH = M.build(); N = len(SH["parent"]); A0 = SH["area"][0]*1e-2
GBAR = np.array([M.SOMA[f"gbar_{c}"]*A0 for c in M.CHANNELS])
CAGAIN = M.SOMA["decay_CaDynamics"]*1e4*M.SOMA["gamma_CaDynamics"]/(2*M.FARADAY*0.1)   # mM per mA/cm2
CATOP, VSPIKE = 0.05, -20.0

def reference(amp, dt=.025, pre=300, dur=1000, post=50, inj=0, gbar=None):
    """exact formulas, 64-bit, whole matrix: another way of solving than the engine"""
    gbar = GBAR if gbar is None else gbar
    p, ga = SH["parent"], SH["ga"]; A = np.diag(SH["C"]/dt + SH["G"])
    for i in range(1, N): A[i,i]+=ga[i]; A[p[i],p[i]]+=ga[i]; A[i,p[i]]-=ga[i]; A[p[i],i]-=ga[i]
    B = np.linalg.inv(A); b0 = B[:,0].copy(); cd = SH["C"]/dt; gE = SH["G"]*M.E_PAS
    V = np.full(N, M.E_PAS); ca = CAMIN; ch = [(k, c, M.CH[c]) for k, c in enumerate(M.CHANNELS) if gbar[k]]
    def rates(c, d, v): return d["rates"](ca if c == "SK" else v)
    st = {k: {s: rates(c, d, V[0])[s+"Inf"] for s in d["states"]} for k, c, d in ch}
    out = np.empty(round((pre+dur+post)/dt)); a, b = round(pre/dt), round((pre+dur)/dt)
    decay, dca = M.SOMA["decay_CaDynamics"], math.exp(-dt/M.SOMA["decay_CaDynamics"])
    for t in range(len(out)):
        v = float(V[0]); E = dict(na=M.EREV["ena"], k=M.EREV["ek"], h=-45.0, ca=RT2F*math.log(CAO/ca)); G = I = ica = 0.
        for k, c, d in ch:
            env = dict(st[k], gbar=gbar[k])
            if c == "Nap": env["mInf"] = d["rates"](v)["mInf"]
            g = eval(d["g"], env); G += g; I += g*E[d["ion"]]
            if d["ion"] == "ca": ica += g*(v-E["ca"])
        r = cd*V + gE; r[0] += I
        if a <= t < b: r[inj] += amp
        y = B @ r; V = y - b0*(G*y[0]/(1+G*b0[0])); v = float(V[0])
        tgt = CAMIN - CAGAIN*(ica/A0)     # nA over A0 = mA/cm2
        ca = tgt + (ca-tgt)*dca
        for k, c, d in ch:
            q = rates(c, d, v)
            for s in d["states"]:
                tau = q[s+"Tau"] if s+"Tau" in q else d["ns"]["zTau"]
                st[k][s] = q[s+"Inf"] + (st[k][s]-q[s+"Inf"])*math.exp(-dt/tau)
        out[t] = v
    return out

INTS = "n steps s0 s1 inj parent cdt f inv tab catab g V gate ca amp spikes trace scratch".split()
FLOATS = "vmin dvinv rowmax cainv camax d0 epas ena ek eh camin cadecay cagain zdecay vspike".split()
class Args(C.Structure): _fields_ = [(k, C.c_int64) for k in INTS] + [(k, C.c_float) for k in FLOATS]
_src = (HERE/"engine.S").read_text()                       # the places in the assembly must be the places here
for k in INTS + FLOATS:
    at = re.search(rf"#define {k.upper() if k != 'n' else 'N'} (\d+)", _src)
    assert at and int(at[1]) == getattr(Args, k).offset, f"engine.S and Args disagree on {k}"
def compiled(w):
    assert w == 1 or w % 8 == 0, "width is 1 or a multiple of 8"
    dll, src = HERE/f"build/engine{w}.dll", HERE/"engine.S"
    if not dll.exists() or dll.stat().st_mtime < src.stat().st_mtime:
        dll.parent.mkdir(exist_ok=True); tmp = str(Path(tempfile.gettempdir())/"zig-neuron")
        subprocess.run(["zig","cc","-target","x86_64-windows-gnu","-mcpu=x86_64_v3","-shared","-nostdlib",f"-DW={w}","-o",str(dll),str(src)], check=True,
            env=os.environ | {"ZIG_GLOBAL_CACHE_DIR": tmp, "ZIG_LOCAL_CACHE_DIR": tmp})
    f = C.CDLL(str(dll)).run; f.argtypes = [C.POINTER(Args)]; return f

@functools.lru_cache
def tables(dt):
    """gate goals and decays by voltage; SK goal and calcium battery by calcium"""
    step = .05; vs = np.arange(-150, 100+step/2, step); tab = np.zeros((len(vs), 32))
    for r, v in enumerate(vs):
        q = {c: M.CH[c]["rates"](float(v)) for c in M.CH if c != "SK"}
        for j, (c, g) in enumerate(GATES): tab[r,j] = q[c][g+"Inf"]; tab[r,16+j] = math.exp(-dt/q[c][g+"Tau"])
        tab[r,14] = q["Nap"]["mInf"]
    h = 5e-7; cas = np.arange(0, CATOP, h); ctab = [(M.CH["SK"]["rates"](float(c))["zInf"], RT2F*math.log(CAO/max(c, h)) - M.E_PAS) for c in cas]
    return step, vs, tab, h, cas, ctab

class Engine:
    """count neurons, w side by side, blocks on `threads` cores. Own channel strengths per neuron: gbar (10 x count).
    A second run() goes on where the first one stopped; for a rested neuron make a new Engine."""
    def __init__(s, count=1, w=1, threads=1, dt=.025, gbar=None):
        assert count % w == 0, "count must be a multiple of w"
        s.fn, s.w, s.dt, s.count, s.threads = compiled(w), w, dt, count, threads
        p, ga = SH["parent"], SH["ga"]; d = SH["C"]/dt + SH["G"]
        for i in range(1, N): d[i]+=ga[i]; d[p[i]]+=ga[i]
        for i in range(N-1, 0, -1): d[p[i]] -= ga[i]**2/d[i]
        step, vs, tab, h, cas, ctab = tables(dt)
        f = lambda a: np.ascontiguousarray(a, F32)
        s.keep = dict(parent=(p*w*4).astype(np.int64), cdt=f(SH["C"]/dt), f=f(ga/d), inv=f(1/d), tab=f(tab), catab=f(ctab))
        s.base = dict(n=N, vmin=-150, dvinv=1/step, rowmax=len(vs)-1, cainv=1/h, camax=len(cas)-1, d0=d[0], epas=M.E_PAS,
            ena=M.EREV["ena"]-M.E_PAS, ek=M.EREV["ek"]-M.E_PAS, eh=-45-M.E_PAS, camin=CAMIN, cadecay=math.exp(-dt/M.SOMA["decay_CaDynamics"]),
            cagain=CAGAIN/A0, zdecay=math.exp(-dt/M.CH["SK"]["ns"]["zTau"]), vspike=VSPIKE, **{k: a.ctypes.data for k, a in s.keep.items()})
        g = np.repeat(GBAR[:,None], count, 1) if gbar is None else np.asarray(gbar); assert g.shape == (10, count)
        s.g = np.ascontiguousarray(g.reshape(10, -1, w).transpose(1, 0, 2), F32); B = len(s.g)
        q0 = {c: M.CH[c]["rates"](CAMIN if c == "SK" else M.E_PAS) for c in M.CH}
        g0 = [q0[c][x+"Inf"] for c, x in GATES] + [q0["Nap"]["mInf"], q0["SK"]["zInf"]]
        s.V = np.zeros((B, N, w), F32); s.gate = np.tile(f(g0), (B, w, 1)); s.ca = np.full((B, w), CAMIN, F32); s.broken = False
    def run(s, amp, pre=300, dur=1000, post=50, inj=0, trace=False):
        if s.broken: raise RuntimeError("this Engine left the known range before: make a new one")
        if not 0 <= inj < N: raise ValueError(f"inj must be a piece from 0 to {N-1}")
        amp = np.broadcast_to(np.asarray(amp, F32), (s.count,)).reshape(-1, s.w).copy(); n = round((pre+dur+post)/s.dt)
        sp = np.zeros(amp.shape, np.int32); tr = np.empty(n, F32) if trace else None
        jobs = np.array_split(np.arange(len(amp)), min(s.threads, len(amp)))
        def work(blocks):
            scr = np.empty((N+4)*s.w, F32); bad = 0
            a = Args(steps=n, s0=round(pre/s.dt), s1=round((pre+dur)/s.dt), inj=inj*s.w*4, scratch=scr.ctypes.data, **s.base)
            for b in blocks:
                for k, arr in (("g", s.g), ("V", s.V), ("gate", s.gate), ("ca", s.ca), ("amp", amp), ("spikes", sp)): setattr(a, k, arr[b].ctypes.data)
                a.trace = tr.ctypes.data if trace and b == 0 else 0
                bad |= s.fn(C.byref(a))
            return bad
        if len(jobs) == 1: bad = work(jobs[0])
        else:
            with ThreadPoolExecutor(s.threads) as ex: bad = any(list(ex.map(work, jobs)))
        s.broken = bad
        if bad: raise RuntimeError("voltage or calcium left the known range: result not valid")
        return (sp.ravel(), tr) if trace else sp.ravel()
