"""The neuron on the graphics card, through OpenCL (comes with the card's driver; nothing to install)."""
import ctypes as C, time
import numpy as np, neuron as H
cl = C.WinDLL("OpenCL.dll"); P = C.c_void_p; Z = C.c_size_t
for n in "clCreateContext clCreateCommandQueue clCreateProgramWithSource clCreateBuffer clCreateKernel".split(): getattr(cl, n).restype = P
def ok(e, what):
    if e: raise RuntimeError(f"graphics card: {what} failed ({e})")
class Gpu:
    """count neurons (rounded up to whole groups). run() goes on where the last one stopped, like Engine."""
    def __init__(s, count=1, dt=.025, gbar=None):
        s.wg = 32768//(4*H.N); s.asked, s.count, s.dt = count, -(-count//s.wg)*s.wg, dt; e = C.c_int(); pl, d = P(), P()
        ok(cl.clGetPlatformIDs(1, C.byref(pl), None), "platform"); ok(cl.clGetDeviceIDs(pl, C.c_uint64(4), 1, C.byref(d), None), "device")
        s.ctx = P(cl.clCreateContext(None, 1, C.byref(d), None, None, C.byref(e))); ok(e.value, "context")
        s.q = P(cl.clCreateCommandQueue(s.ctx, d, C.c_uint64(0), C.byref(e))); ok(e.value, "queue")
        cpu = H.Engine(1, 1, dt=dt); b = cpu.base
        opt = f"-cl-std=CL2.0 -cl-mad-enable -cl-denorms-are-zero -DWG={s.wg} -DN={H.N} "
        opt += " ".join(f"-D{k.upper()}={float(np.float32(b[k])).hex()}f" for k in H.FLOATS)
        src = C.c_char_p((H.HERE/"gpu.cl").read_bytes()); pr = P(cl.clCreateProgramWithSource(s.ctx, 1, C.byref(src), None, C.byref(e))); ok(e.value, "source")
        if cl.clBuildProgram(pr, 1, C.byref(d), opt.encode(), None, None):
            log = C.create_string_buffer(20000); cl.clGetProgramBuildInfo(pr, d, 0x1183, Z(20000), log, None); raise RuntimeError(log.value.decode())
        s.k = P(cl.clCreateKernel(pr, b"run", C.byref(e))); ok(e.value, "kernel"); s.broken = False
        g = np.repeat(H.GBAR[:,None], count, 1) if gbar is None else np.asarray(gbar); assert g.shape == (10, count)
        g = np.concatenate([g, np.repeat(H.GBAR[:,None], s.count-count, 1)], 1); f = np.float32; K = cpu.keep
        s.buf = [s._new(a) for a in (np.zeros((H.N, s.count), f), np.repeat(cpu.gate[0].T, s.count, 1), np.full(s.count, H.CAMIN, f), g.astype(f))] + [None]*4 + \
                [s._new(a) for a in ((K["parent"]//4).astype(np.int32), K["cdt"], K["f"], K["inv"], K["tab"], K["catab"])]
    def _new(s, a):
        a = np.ascontiguousarray(a); e = C.c_int(); m = P(cl.clCreateBuffer(s.ctx, C.c_uint64(1 | 32), Z(a.nbytes), P(a.ctypes.data), C.byref(e))); ok(e.value, "memory"); return m
    def _read(s, m, a): ok(cl.clEnqueueReadBuffer(s.q, m, 1, Z(0), Z(a.nbytes), P(a.ctypes.data), 0, None, None), "read"); return a
    def run(s, amp, pre=300, dur=1000, post=50, inj=0, trace=False):
        if s.broken: raise RuntimeError("these neurons left the known range before: make new ones")
        if not 0 <= inj < H.N: raise ValueError(f"inj must be a piece from 0 to {H.N-1}")
        a = np.zeros(s.count, np.float32); a[:s.asked] = amp; n = round((pre+dur+post)/s.dt); slice_ = min(500, max(10, 1300000//s.count))
        own = [s._new(x) for x in (a, np.zeros(s.count, np.int32), np.zeros(n if trace else 1, np.float32), np.zeros(1, np.int32))]; s.buf[4:8] = own
        for i, m in enumerate(s.buf): ok(cl.clSetKernelArg(s.k, i, Z(8), C.byref(m)), f"argument {i}")
        ok(cl.clSetKernelArg(s.k, 20, Z(s.wg*H.N*4), None), "local memory")
        G, L = Z(s.count), Z(s.wg)
        for t in range(0, n, slice_):                     # short pieces, so the screen stays smooth
            for i, x in enumerate((round(pre/s.dt), round((pre+dur)/s.dt), t, min(slice_, n-t), inj, int(trace))): ok(cl.clSetKernelArg(s.k, 14+i, Z(4), C.byref(C.c_int(x))), "number")
            ok(cl.clEnqueueNDRangeKernel(s.q, s.k, 1, None, C.byref(G), C.byref(L), 0, None, None), "start"); cl.clFlush(s.q)
            if t//slice_ % 8 == 7: ok(cl.clFinish(s.q), "run")
        ok(cl.clFinish(s.q), "run"); sp = s._read(own[1], np.empty(s.count, np.int32))[:s.asked]; s.broken = bool(s._read(own[3], np.empty(1, np.int32))[0])
        tr = s._read(own[2], np.empty(n, np.float32)) if trace else None
        for m in own: cl.clReleaseMemObject(m)
        if s.broken: raise RuntimeError("voltage or calcium left the known range: result not valid")
        return (sp, tr) if trace else sp
def check():
    import check as K
    good = True
    for k in range(10):
        g = K.strong(k); worst = 0.
        for amp in (-.1, .3):
            t = Gpu(gbar=g[:,None]).run(amp, pre=20, dur=150, post=30, trace=True)[1]
            worst = max(worst, abs(H.reference(amp, pre=20, dur=150, post=30, gbar=g) - t).max())
        good &= bool(worst < .05); print(f"{H.M.CHANNELS[k]:7} alone: worst gap to the exact version {worst:.4f} mV", "ok" if worst < .05 else "WRONG", flush=True)
    A = np.tile([0,70,80,90,100,110,130,150,170,190,210,300,-110], 8)/1000; G = H.GBAR[:,None]*np.repeat(np.linspace(.8, 1.2, 8), 13)
    for inj in (0, 306):
        a, b = Gpu(104, gbar=G).run(A, inj=inj), H.Engine(104, 8, 4, gbar=G).run(A, inj=inj); d = abs(a-b).max(); good &= bool(d <= 1)
        print(f"104 different neurons, input at piece {inj}: {(a==b).sum()} of 104 fire exactly as often as in assembly, biggest difference {d}", flush=True)
    try: Gpu().run(50.); good = False; print("impossible input: WRONG, not refused")
    except RuntimeError as e: print("impossible input refused:", e)
    print("ALL OK" if good else "FAILED"); return good
def bench():
    for dt, c in ((.1, 1), (.1, 1664), (.1, 13312), (.1, 106496), (.025, 13312)):
        e = Gpu(c, dt); e.run(.15, pre=0, dur=20, post=0); r = []; ms = 10 if c > 50000 else 40
        for _ in range(5):
            a = time.perf_counter(); e.run(.15, pre=0, dur=ms, post=0); r.append((time.perf_counter()-a)*1000/ms)
        r.sort(); print(f"step {dt} ms, {c} neurons: {r[2]*1000:.0f} ms per living second = {c/r[2]:.0f} neurons in real time (best {c/r[0]:.0f})", flush=True)
if __name__ == "__main__":
    import sys
    sys.exit(not check()) if "check" in sys.argv else bench()
