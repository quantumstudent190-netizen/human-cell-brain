"""python web_get.py NUMBER : one file of FineWeb-Edu as JSON lines. Common Crawl has walked the open web for years, with respect for robots.txt; FineWeb-Edu is the part of it that teaches something, cleaned, with the address of every page (license ODC-By).
So the brain reads the whole web and no website is asked, slowed down or tricked."""
import json, os, re, sys, tempfile, urllib.request
from urllib.parse import urlsplit
import pyarrow.parquet as pq
UA = {"User-Agent": "HumanCellBrainBot/1.0 (https://human-cell-brain.ablit.workers.dev)"}; D = "https://huggingface.co/"; N = "HuggingFaceFW/fineweb-edu"; go = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120)
files = sorted((s["rfilename"] for s in json.load(go(f"{D}api/datasets/{N}"))["siblings"] if re.match(r"data/CC-MAIN-.*\.parquet$", s["rfilename"])), key=lambda f: (f.split("/")[2], [-int(x) for x in re.findall(r"\d+", f.split("/")[1])]))      # a piece of every year first, the newest year before the older ones
name = files[int(sys.argv[1]) % len(files)]; print(json.dumps({"file": name, "files": len(files)}), flush=True); seen = {}
with tempfile.TemporaryDirectory() as t:
    p = os.path.join(t, "f.parquet")
    with go(f"{D}datasets/{N}/resolve/main/{name}") as r, open(p, "wb") as o:
        while b := r.read(1 << 22): o.write(b)
    f = pq.ParquetFile(p)
    for b in f.iter_batches(4096, columns=["text", "url", "score", "language_score"]):
        for text, url, score, lang in zip(*(b[c].to_pylist() for c in ("text", "url", "score", "language_score"))):
            if score < 3.6 or lang < .9: continue
            h = urlsplit(url).hostname or ""; seen[h] = seen.get(h, 0)+1
            if seen[h] > 60 or "wikipedia." in h: continue      # many voices, not one loud one
            print(json.dumps({"text": text[:6000], "url": url, "score": round(score, 2)}), flush=False)
    del f
