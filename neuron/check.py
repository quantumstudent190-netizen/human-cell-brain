"""Is it right? engine = exact reference = (nearly) the real living cell."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
import neuron as H, numpy as np
REAL = {110:11,130:14,150:17,170:20,190:21,210:23}   # sweeps 33-38 of the living cell; read again from the data below
def ups(v): return np.flatnonzero((v[:-1] < H.VSPIKE)&(v[1:] >= H.VSPIKE))
def ref(a): return H.reference(a[0]/1000, dt=a[1], inj=a[2], dur=a[3])
def strong(k):
    """one channel turned up alone, so a wrong formula cannot hide behind the strong ones"""
    g = H.GBAR*0; g[k] = H.A0*({"NaTs": 3e-2, "K_T": 1e-2, "Ca_HVA": 3e-4, "Ca_LVA": 3e-3, "SK": 3e-3}.get(H.M.CHANNELS[k], 1e-3))
    if H.M.CHANNELS[k] == "SK": g[8] = H.A0*3e-4            # SK opens only with calcium
    return g
def one_channel(k):
    g = strong(k)
    worst = 0.
    for amp in (-.1, .3):
        r = H.reference(amp, pre=20, dur=150, post=30, gbar=g)
        for w in (1, 8, 16, 32, 64): worst = max(worst, np.abs(r - H.Engine(w, w, gbar=np.repeat(g[:,None], w, 1)).run(amp, pre=20, dur=150, post=30, trace=True)[1]).max())
    plain = H.reference(.3, pre=20, dur=150, post=30, gbar=g*(np.arange(10) != k))
    return H.M.CHANNELS[k], worst, np.abs(r - plain).max()
def main():
    for m, sw, sp in json.load(open(H.HERE/"data/cells.json")):
        if m["id"] == 549384713: real = {round(x["stimulus_absolute_amplitude"]): x["num_spikes"] for x in sw if x["stimulus_name"]=="Long Square" and 33 <= x["sweep_number"] <= 38}
    assert real == REAL, real
    far = int(np.argmax(np.where(H.SH["sec"]=="apic", np.arange(H.N), 0)))
    jobs = [(a,.025,0,1000) for a in (-110,50,110,210)] + [(150,.025,far,1000)]
    for w in (1, 8, 16, 32, 64): H.compiled(w)            # build once, before the work is split
    print("pieces", H.N, "| far dendrite piece", far); ok = True
    with ProcessPoolExecutor(6) as ex:
        alone = ex.map(one_channel, range(10))
        for (a, dt, inj, dur), r in zip(jobs, ex.map(ref, jobs)):
            for w in (1, 16):
                s, tr = H.Engine(w, w, dt=dt).run(a/1000, inj=inj, trace=True); x, y = ups(r), ups(tr)
                same = len(x) == len(y); shift = np.abs(x-y).max()*dt if same and len(x) else 0.
                quiet = np.abs(r-tr).max() if not len(x) else float("nan"); good = same and shift <= 2 and not quiet > .05 and (s == s[0]).all() and s[0] == len(x)
                ok &= bool(good); print(f"{a:5} pA piece {inj:3} w{w:2}: spikes exact {len(x)} engine {len(y)}, latest shift {shift:.3f} ms, quiet gap {quiet:.4f} mV", "ok" if good else "WRONG")
        for c, worst, effect in alone:
            good = worst < .05 and effect > .5; ok &= bool(good); print(f"{c:7} alone, widths 1 to 64: worst gap {worst:.4f} mV (the channel moves the voltage by {effect:.1f})", "ok" if good else "WRONG")
    print("rest mV (model, real scale)", round(float(H.Engine().run(0., trace=True)[1][-1])+14, 2), "| real about -71.6")
    A = sorted(real)
    for dt in (.005, .025, .05, .1):
        A16 = np.array(A + [0,30,50,70,80,90,100,250,300,-110])/1000
        n = H.Engine(16, 16, dt=dt).run(A16); print(f"step {dt} ms:", dict(zip((A16*1000).round().astype(int).tolist(), n.tolist())))
    try: H.Engine(8, 8).run(50.); ok = False; print("impossible input: WRONG, not refused")
    except RuntimeError: print("impossible input: refused by name, ok")
    e = H.Engine(16, 8, 2, gbar=H.GBAR[:,None]*np.linspace(.7, 1.3, 16)); many = e.run(.15)
    one = [int(H.Engine(1, gbar=H.GBAR[:,None]*k).run(.15)[0]) for k in np.linspace(.7, 1.3, 16)]
    ok &= many.tolist() == one; print("16 different neurons, together:", many.tolist(), "alone: same" if many.tolist() == one else one)
    gap = max(abs(int(H.Engine().run(a/1000)[0]) - real[a]) for a in A); ok &= gap <= 2
    print("real living cell:", dict(sorted(real.items())), "| biggest difference:", gap, "spikes"); print("ALL OK" if ok else "FAILED"); sys.exit(not ok)
if __name__ == "__main__": main()
