"""python words.py TEXTFILE : how words belong together, learned only from reading: which words stand near each other (counts), pressed into 100 numbers each. Writes dist/words.bin
layout: uint32 count, uint32 dims, then for each word: uint8 length, letters; then count*dims int8"""
import collections, re, struct, sys, unicodedata, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import svds
V, D, WIN = 30000, 100, 4
text = open(sys.argv[1], encoding="utf-8").read(); text = unicodedata.normalize("NFKD", text.lower()); text = re.sub(r"[\u0300-\u036f'’]", "", text)
sents = [re.findall(r"[a-z]+", s) for s in re.split(r"[.!?\n]", text)]; cnt = collections.Counter(w for s in sents for w in s)
vocab = [w for w, _ in cnt.most_common(V)]; ix = {w: i for i, w in enumerate(vocab)}; flat = []
for s in sents: flat += [ix.get(w, -1) for w in s]; flat += [-1]*WIN
a = np.array(flat, np.int32); N = len(a); f = np.bincount(a[a >= 0], minlength=V)/max(1, (a >= 0).sum()); rng = np.random.default_rng(1)
keep = np.ones(N, bool); m = a >= 0; keep[m] = rng.random(m.sum()) < np.minimum(1, np.sqrt(1e-4/f[a[m]])); a = np.where(keep, a, -1)      # very common words say little
C = sp.csr_matrix((V, V), dtype=np.float64)
for d in range(1, WIN+1):
    x, y = a[:-d], a[d:]; ok = (x >= 0) & (y >= 0); m1 = sp.csr_matrix((np.full(ok.sum(), 1/d), (x[ok], y[ok])), shape=(V, V)); C = C + m1 + m1.T
C = C.tocoo(); tot = C.sum(); r = np.asarray(C.tocsr().sum(1)).ravel(); c = r**.75; c = c/c.sum(); v = np.log(np.maximum(C.data*1.0/(r[C.row]*c[C.col]+1e-12), 1e-12)); ok = v > 0
P = sp.csr_matrix((v[ok].astype(np.float32), (C.row[ok], C.col[ok])), shape=(V, V)); U, S, _ = svds(P, k=D, random_state=1); W = U*np.sqrt(S); W /= np.linalg.norm(W, axis=1, keepdims=True)+1e-9
W = W-W.mean(0); W /= np.linalg.norm(W, axis=1, keepdims=True)+1e-9; B = np.clip(np.round(W*300), -127, 127).astype(np.int8)
with open("dist/words.bin", "wb") as o:
    o.write(struct.pack("<II", V, D)); [o.write(bytes([len(w[:60])])+w[:60].encode()) for w in vocab]; o.write(B.tobytes())
print(V, D, P.nnz, "words near each other"); 
for w in ("big", "king", "dog", "water", "invented"): print(w, [vocab[i] for i in np.argsort(-W@W[ix[w]])[1:8]])
import json
from scipy.stats import spearmanr
for n in ("simlex", "wordsim"): J = [j for j in json.load(open(f"bench/{n}.json")) if j[0] in ix and j[1] in ix]; print(n, len(J), spearmanr([W[ix[a]]@W[ix[b]] for a, b, _ in J], [s for *_, s in J])[0])
