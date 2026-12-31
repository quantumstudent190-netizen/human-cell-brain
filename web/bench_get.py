"""python bench_get.py : fetches the public benchmarks into bench/ (never committed; each keeps the license of its makers) in one simple shape.
test = the split a paper reports on; dev = a piece of the training split, the only one looked at while the brain is improved."""
import gzip, io, json, random, re, urllib.request, zipfile
from pathlib import Path
import pandas as pd
H = Path(__file__).parent/"bench"; H.mkdir(exist_ok=True); UA = {"User-Agent": "HumanCellBrainBot/1.0 (https://human-cell-brain.ablit.workers.dev)"}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
def hf(d, config, split):
    urls = [f["url"] for f in json.loads(get(f"https://datasets-server.huggingface.co/parquet?dataset={d}"))["parquet_files"] if f["config"] == config and f["split"] == split]; assert urls, (d, config, split)
    return pd.concat([pd.read_parquet(io.BytesIO(get(u))) for u in urls]).to_dict("records")
def save(name, test, dev, n=1000):
    for s, rows in (("test", test), ("dev", dev)):
        rows = list(rows); random.Random(7).shuffle(rows); (H/f"{name}.{s}.json").write_text(json.dumps(rows[:n], ensure_ascii=False), encoding="utf-8"); print(name, s, len(rows), "->", min(n, len(rows)))
def tryit(f):
    try: f()
    except Exception as e: print("NOT FETCHED", f.__name__, repr(e)[:200])
def webquestions(): r = lambda s: [{"q": x["question"], "a": list(x["answers"])} for x in hf("stanfordnlp/web_questions", "default", s)]; save("webquestions", r("test"), r("train"))
def nq(): r = lambda s: [{"q": x["question"], "a": list(x["answer"])} for x in hf("google-research-datasets/nq_open", "nq_open", s)]; save("nq", r("validation"), r("train"))
def triviaqa(): r = lambda s: [{"q": x["question"], "a": list(x["answer"]["aliases"])+[x["answer"]["value"]]} for x in hf("mandarjoshi/trivia_qa", "unfiltered.nocontext", s)]; save("triviaqa", r("validation"), r("train"))
def choice(d, config, name, test="test"):
    def r(s): return [{"q": x.get("question_stem") or x["question"], "o": list(x["choices"]["text"]), "k": list(x["choices"]["label"]).index(x["answerKey"])} for x in hf(d, config, s) if x["answerKey"] in list(x["choices"]["label"])]
    save(name, r(test), r("train"), 2000)
def arc_easy(): choice("allenai/ai2_arc", "ARC-Easy", "arc_easy")
def arc_challenge(): choice("allenai/ai2_arc", "ARC-Challenge", "arc_challenge")
def openbookqa(): choice("allenai/openbookqa", "main", "openbookqa")
def commonsenseqa(): choice("tau/commonsense_qa", "default", "commonsenseqa", "validation")      # its test answers are secret, papers report validation
def boolq(): r = lambda s: [{"q": x["question"], "p": x["passage"], "k": int(x["answer"])} for x in hf("google/boolq", "default", s)]; save("boolq", r("validation"), r("train"))
def babi():
    r = lambda s: [{"p": x["passage"], "q": x["question"], "a": x["answer"], "t": int(x["task"])} for x in hf("Muennighoff/babi", "default", s)]
    te, tr = r("test"), r("train"); random.Random(7).shuffle(te); random.Random(7).shuffle(tr); pick = lambda rows, n: [x for t in range(1, 21) for x in [y for y in rows if y["t"] == t][:n]]
    save("babi", pick(te, 100), pick(tr, 100), 2000)
def simpleqa():      # kept in the order of its makers: questions 0 to 199 are used to improve the looking up, 200 to 999 only to measure
    rows = hf("google/simpleqa-verified", "simpleqa_verified", "eval"); assert len(rows) == 1000
    (H/"simpleqa.test.json").write_text(json.dumps([{"q": r["problem"], "a": [r["answer"]]+[x for x in [re.sub(r"\s*\([^)]*\)", "", r["answer"]).strip(" .")] if x and x != r["answer"]], "t": r["answer_type"]} for r in rows], ensure_ascii=False), encoding="utf-8"); print("simpleqa", len(rows))
def mmlu():
    for s, n in (("test", "test"), ("validation", "dev")):
        t = hf("cais/mmlu", "all", s); random.Random(1).shuffle(t); t = [{"q": r["question"], "o": list(r["choices"]), "k": int(r["answer"]), "s": r["subject"]} for r in t]
        (H/f"mmlu.{n}.json").write_text(json.dumps(t, ensure_ascii=False), encoding="utf-8"); print("mmlu", n, len(t))
        if n == "test": (H/"mmlu1000.test.json").write_text(json.dumps(t[:1000], ensure_ascii=False), encoding="utf-8")
def simlex():
    z = zipfile.ZipFile(io.BytesIO(get("https://fh295.github.io/SimLex-999.zip"))); t = z.read("SimLex-999/SimLex-999.txt").decode().splitlines(); (H/"simlex.json").write_text(json.dumps([[l.split("\t")[0], l.split("\t")[1], float(l.split("\t")[3])] for l in t[1:]])); print("simlex", len(t)-1)
def wordsim():
    z = zipfile.ZipFile(io.BytesIO(get("http://www.gabrilovich.com/resources/data/wordsim353/wordsim353.zip"))); t = z.read("combined.csv").decode().splitlines(); (H/"wordsim.json").write_text(json.dumps([[l.split(",")[0].lower(), l.split(",")[1].lower(), float(l.split(",")[2])] for l in t[1:]])); print("wordsim", len(t)-1)
def pictures():
    for n, b in (("mnist", "https://storage.googleapis.com/cvdf-datasets/mnist/"), ("fashion", "https://raw.githubusercontent.com/zalandoresearch/fashion-mnist/master/data/fashion/")):
        for f in ("train-images-idx3-ubyte", "train-labels-idx1-ubyte", "t10k-images-idx3-ubyte", "t10k-labels-idx1-ubyte"): (H/f"{n}-{f}").write_bytes(gzip.decompress(get(b+f+".gz")))
        print(n, "whole")
for f in (webquestions, nq, triviaqa, arc_easy, arc_challenge, openbookqa, commonsenseqa, boolq, simpleqa, mmlu, babi, simlex, wordsim, pictures): tryit(f)
