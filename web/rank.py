"""python rank.py : learns from questions of the training part (rank_dump.mjs) which sentence is the answer. Writes the small net into memory.js. Four fifths to learn, one fifth to check."""
import glob, json, re, torch
D = []
for f in sorted(glob.glob("bench/rank.*.jsonl")):
    for l in open(f):
        x, y = json.loads(l)
        if any(y) and not all(y): D.append((torch.tensor(x), torch.tensor(y, dtype=torch.float32), "meaning" in f))
torch.manual_seed(1); torch.set_num_threads(4); F = D[0][0].shape[1]; idx = torch.randperm(len(D)).tolist(); cut = len(D)//5; te, tr = [D[i] for i in idx[:cut]], [D[i] for i in idx[cut:]]; n = 400
def pack(S):      # the 400 best looking sentences of each question are enough
    X = torch.zeros(len(S), n, F); Y = torch.zeros(len(S), n); M = torch.full((len(S), n), -1e9)
    for i, (x, y, _) in enumerate(S): k = (x[:, 0]+x[:, 3]+y*9).argsort(descending=True)[:n]; X[i, :len(k)] = x[k]; Y[i, :len(k)] = y[k]; M[i, :len(k)] = 0
    return X, Y, M
A, B = pack(tr), pack(te); mean = torch.tensor([d[2] for d in te]); best = (0, None)
for H, wd in ((10, .01), (16, .03)):
    m = torch.nn.Sequential(torch.nn.Linear(F, H), torch.nn.Tanh(), torch.nn.Linear(H, 1)); o = torch.optim.AdamW(m.parameters(), .008, weight_decay=wd)
    for ep in range(20):
        for b in torch.randperm(len(tr)).split(64):
            X, Y, M = (t[b] for t in A); s = m(X).squeeze(-1)+M; loss = (torch.logsumexp(s, 1)-torch.logsumexp(s+torch.log(Y+1e-9), 1)).mean(); o.zero_grad(); loss.backward(); o.step()
        with torch.no_grad(): h = B[1].gather(1, (m(B[0]).squeeze(-1)+B[2]).argmax(1, keepdim=True)).squeeze(1)
        v = (h[~mean].mean()+.5*h[mean].mean()).item()
        if v > best[0]: best = (v, {k: t.clone() for k, t in m.state_dict().items()}, H, ep, h[~mean].mean().item(), h[mean].mean().item())
    print(H, "best so far", best[2:], flush=True)
S = best[1]; r = lambda t: [round(x, 3) for x in t.tolist()]
s = open("memory.js", encoding="utf-8").read(); t = json.dumps([r(w) for w in S["0.weight"]], separators=(",", ":")); s, k = re.subn(r"w:\[\[.*?\]\],b:\[.*?\],o:\[.*?\]\}", lambda _: f'w:{t},b:{json.dumps(r(S["0.bias"]), separators=(",", ":"))},o:{json.dumps(r(S["2.weight"][0]), separators=(",", ":"))}}}', s, count=1); assert k == 1
open("memory.js", "w", encoding="utf-8", newline="\n").write(s); print("questions", len(D), "learned", len(tr))
