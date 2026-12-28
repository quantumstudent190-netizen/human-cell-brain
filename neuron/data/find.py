# run find.py, pick.py and fetch43.py inside this folder, in this order: list of human models, measurements, the 43 detailed cells
import json,urllib.request,urllib.parse
def q(s):
    u="http://api.brain-map.org/api/v2/data/query.json?criteria="+urllib.parse.quote(s,safe="")
    return json.load(urllib.request.urlopen(u,timeout=50))
r=q("model::NeuronalModel,rma::criteria,specimen(donor(organism[name$il'*Homo*'])),rma::include,neuronal_model_template,specimen(ephys_features,structure),well_known_files,rma::options[num_rows$eq2000]")
json.dump(r,open("models.json","w"))
print(r.get("success"),r.get("total_rows"),str(r["msg"])[:300] if not r.get("success") else "")
from collections import Counter
if r["success"]:
    print(Counter(m["neuronal_model_template"]["name"] for m in r["msg"]))
    for m in r["msg"]:
        if "iophys" in m["neuronal_model_template"]["name"]:
            f=(m["specimen"].get("ephys_features") or [{}])[0]
            print(m["id"],m["specimen_id"],m["name"][:70],m["neuronal_model_template"]["name"][:30],f.get("vrest"),f.get("tau"),f.get("ri"))
