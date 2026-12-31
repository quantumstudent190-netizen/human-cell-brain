"""python filters.py : what the eye for photos has learned before birth. Public domain photos (Wikimedia Commons, licence CC0, list in bench/cc0/list.json) are cut into tiny pieces, and 160 typical pieces are kept, as the first area of seeing does (Olshausen & Field 1996; Coates & Ng 2011). Writes filters.js"""
import json, os, io, time, base64, urllib.request, urllib.parse, numpy as np
from PIL import Image
D = "bench/cc0"; UA = {"User-Agent": "HumanCellBrain/1.0 (https://human-cell-brain.ablit.workers.dev)"}; get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read()
L = json.load(open(D+"/list.json")) if os.path.exists(D+"/list.json") else []
if not L:
    for w in ["animal", "bird", "dog", "cat", "horse", "car", "truck", "ship", "aircraft", "forest", "street", "fruit", "flower", "beach", "building", "person"]:
        r = json.loads(get("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{w} filetype:bitmap incategory:CC-Zero", "gsrnamespace": 6, "gsrlimit": 9, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 330})))
        for p in r.get("query", {}).get("pages", {}).values():
            i = p["imageinfo"][0]
            if i["extmetadata"].get("LicenseShortName", {}).get("value") in ("CC0", "Public domain") and i.get("thumburl"): L.append([p["title"], i["descriptionurl"], i["thumburl"]])
        time.sleep(.5)
    json.dump(L, open(D+"/list.json", "w"), indent=0)
P = []
for k, (t, _, u) in enumerate(L):
    f = f"{D}/{k}.img"
    if not os.path.exists(f):
        try: open(f, "wb").write(get(u)); time.sleep(.3)
        except Exception as e: print("no", k, e); continue
    try: im = Image.open(f).convert("RGB")
    except Exception: continue
    for s in (32, 48, 72):
        a = np.asarray(im.resize((s, max(8, round(s*im.height/im.width))), Image.BOX), dtype=np.float32); g = np.random.RandomState(k*100+s)
        for _ in range(300): y, x = g.randint(a.shape[0]-5), g.randint(a.shape[1]-5); P.append(a[y:y+6, x:x+6].ravel())
X = np.array(P); X = X-X.mean(1, keepdims=True); X = X/np.sqrt(X.var(1, keepdims=True)+10); C = np.cov(X.T); v, U = np.linalg.eigh(C); W = U@np.diag(1/np.sqrt(np.maximum(v, 0)+.1))@U.T; Z = X@W; K = 160
g = np.random.RandomState(1); c = Z[g.choice(len(Z), K, False)]; c /= np.linalg.norm(c, axis=1, keepdims=True)
for _ in range(25): s = Z@c.T; j = s.argmax(1); n = np.zeros_like(c); np.add.at(n, j, Z*s[np.arange(len(Z)), j][:, None]); n += .1*c; c = n/np.linalg.norm(n, axis=1, keepdims=True)
F = c@W; q = np.round(F/np.abs(F).max()*127).astype(np.int8); scale = float(np.abs(F).max()/127)
open("filters.js", "w", newline="\n").write(f'// made by filters.py from {len(L)} photos in the public domain: {K} small pieces of 6 x 6 points that photos are made of\nconst PIECES={K},PIECE="{base64.b64encode(q.tobytes()).decode()}",GRAIN={scale:.6g};\n'); print(len(L), "photos", len(X), "pieces", os.path.getsize("filters.js"), "bytes")
