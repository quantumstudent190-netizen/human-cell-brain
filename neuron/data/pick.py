import json,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
def q(s):
    u="http://api.brain-map.org/api/v2/data/query.json?criteria="+urllib.parse.quote(s,safe="")
    return json.load(urllib.request.urlopen(u,timeout=50))["msg"]
ms=[m for m in json.load(open("models.json"))["msg"] if "perisomatic" in m["neuronal_model_template"]["name"]]
def one(m):
    s=m["specimen_id"]
    sw=q(f"model::EphysSweep,rma::criteria,[specimen_id$eq{s}],rma::options[num_rows$eq500]")
    sp=q(f"model::Specimen,rma::criteria,[id$eq{s}],rma::include,structure,donor,specimen_tags,neuron_reconstructions,rma::options[num_rows$eq5]")
    return m,sw,sp[0]
out=list(ThreadPoolExecutor(8).map(one,ms))
json.dump(out,open("cells.json","w"))
for m,sw,sp in out:
    fi=sorted({(round(x["stimulus_absolute_amplitude"] or 0),x["num_spikes"] or 0) for x in sw if x["stimulus_name"]=="Long Square"})
    tags=[t["name"].split(" - ")[-1] for t in sp["specimen_tags"]]
    print(m["id"],sp["id"],(sp.get("structure") or {}).get("acronym"),tags,"fkeys",len(m["well_known_files"]),fi[-1:],sum(1 for a in fi if a[1]>0))
print([k for k in sw[0]]); print(m["well_known_files"][:2])
