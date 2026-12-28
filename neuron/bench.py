"""How fast? One neuron, then many, while it fires (150 pA push).
Timed in short slices: other programs and the PC's speed limiter disturb some slices, not all. Middle and best slice are shown."""
import statistics as S, time
import neuron as H
def t(count, w, th, dt, ms, reps):
    """computer seconds per living second: middle, best"""
    e = H.Engine(count, w, th, dt); e.run(.15, pre=0, dur=50, post=0); out = []
    for _ in range(reps):
        a = time.perf_counter(); e.run(.15, pre=0, dur=ms, post=0); out.append((time.perf_counter()-a)*1000/ms)
    return S.median(out), min(out)
def say(*a): print(*a, flush=True)
if __name__ == "__main__":
    for dt in (.025, .1):
        m, b = t(1, 1, 1, dt, 4000*dt/4, 200)
        say(f"ONE neuron, step {dt} ms: {m*1000:.1f} ms per living second (best {b*1000:.1f}) = {1/m:.0f}x real time (best {1/b:.0f}x), {m*dt*1e6:.0f} ns a step (best {b*dt*1e6:.0f})")
        for w in (8, 16, 32):
            m, b = t(w, w, 1, dt, 1000*dt, 100); say(f"  1 core, {w} side by side: {w/m:.0f} neurons in real time (best {w/b:.0f})")
    for w, th in ((16, 2), (16, 4), (16, 6), (16, 12), (32, 6)):
        m, b = t(16*w, w, th, .1, 20, 60); say(f"step 0.1, {th} threads, {w} side by side: {16*w/m:.0f} neurons in real time (best {16*w/b:.0f})")
    e = H.Engine(16, 16); kb = sum(x.nbytes for x in (e.V, e.gate, e.ca, e.g))/16/1000
    for c in (96, 1536, 24576):
        m, b = t(c, 16, 6, .1, 10, 7); say(f"growth: {c} neurons: {c/m:.0f} in real time (best {c/b:.0f}), {kb*c/1000:.1f} MB")
