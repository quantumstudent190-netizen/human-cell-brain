# all 43 detailed human cells: shape, strengths, channel rules (published files)
import io,json,urllib.request,zipfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
H=Path(__file__).parent; ms=[m for m in json.load(open(H/"models.json"))["msg"] if "perisomatic" in m["neuronal_model_template"]["name"]]
def one(m):
    d=H/"cells"/str(m["specimen_id"])
    if (d/"fit_parameters.json").exists(): return
    for t in range(3):
        try: z=zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(f"http://api.brain-map.org/neuronal_model/download/{m['id']}",timeout=40).read())); break
        except Exception as e:
            if t==2: raise
    d.mkdir(parents=True,exist_ok=True)
    for n in z.namelist():
        if n in("reconstruction.swc","fit_parameters.json") or n.startswith("modfiles/") and n.endswith(".mod") and n.count("/")==1 and ".." not in n: (d/n).parent.mkdir(exist_ok=True); (d/n).write_bytes(z.read(n))
list(ThreadPoolExecutor(8).map(one,ms))
import hashlib
from collections import Counter
sets=Counter(); mods={}
for d in sorted((H/"cells").iterdir()):
    f=json.loads((d/"fit_parameters.json").read_text()); s=tuple(sorted({g["mechanism"]+":"+g["section"] for g in f["genome"] if g["mechanism"]})); sets[(s,f["conditions"][0]["celsius"],json.dumps(f["conditions"][0]["erev"]))]+=1
    for p in (d/"modfiles").glob("*.mod"): mods.setdefault(p.name,set()).add(hashlib.md5(p.read_bytes().replace(b"\r",b"")).hexdigest()[:6])
for k,v in sets.items(): print(v,k)
print({k:len(v) for k,v in mods.items()})
