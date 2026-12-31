"""python bench_site.py : writes bench_site.json, every test for the site. Our numbers come from bench.json and qwen.json by program; numbers of others stand here, each with its source. ours null = not measured yet. better = "more" for all"""
import json, pathlib
H = pathlib.Path(__file__).parent; b, q = (json.loads((H/f).read_text(encoding="utf-8")) for f in ("bench.json", "qwen.json")); t = q["tests"]
LL, SG, QW = "https://arxiv.org/pdf/2309.16583", "https://preview.aclanthology.org/fix_video/W16-2501.pdf", "Qwen4-35B-A3B"
L7 = lambda v: {"name": "Llama 2, 7 billion", "value": v, "source": LL, "how": "one example shown first"}
qw = lambda k: {"name": QW, "value": t[k]["qwen"], "source": t[k]["source"], "how": t[k]["how"]}
loose = "counts when the answer stands in the sentence it says; that is easier than the usual counting"
def row(group, test, key=None, others=(), how="", unit="%", ours=None, chance=None):
    r = b.get(key, {}) if key else {}; v = ours if ours is not None else r.get("right", r.get("spearman", r.get("score")))
    return {"group": group, "test": test, "unit": unit, "ours": v, "cannot": bool(r.get("cannot")), "guessing": chance if chance is not None else r.get("chance"), "how": how, "others": list(others)}
rows = [
 row("Questions", "Questions people typed into a search box", "webquestions", how=loose), row("Questions", "Questions to Google", "nq", [L7(19.8)], loose), row("Questions", "Quiz questions", "triviaqa", [L7(61.1)], loose),
 row("Questions", "Rare facts (SimpleQA Verified)", ours=t["simpleqa_verified"]["brain"], chance=0, others=[qw("simpleqa_verified")], how=t["simpleqa_verified"]["brainHow"]),
 row("School", "School science, easy", "arc_easy", [L7(62.3)], "one of four answers"), row("School", "School science, hard", "arc_challenge", [L7(48.6)], "one of four answers"), row("School", "Science with thinking", "openbookqa", how="one of four answers"),
 row("School", "Knowledge of 57 subjects (MMLU)", ours=t["mmlu"]["brain"], chance=25, others=[qw("mmlu")], how=t["mmlu"]["brainHow"]), row("School", "Hard science (GPQA)", chance=25, others=[qw("gpqa_diamond")], how="not run yet"),
 row("School", "Good sense", "commonsenseqa", how="one of five answers"), row("School", "Yes or no about a text", "boolq", how="it cannot do this yet"), row("School", "Small stories", "babi", how="it cannot do this yet"),
 row("Words", "Which words mean the same (SimLex)", "simlex", [{"name": "word2vec", "value": .34, "source": SG, "how": "looks at the nearest words only"}], "likeness to what people say, 1 is perfect", "of 1"),
 row("Words", "Which words belong together (WordSim)", "wordsim", [{"name": "word2vec", "value": .70, "source": SG, "how": "looks at 25 words around"}], "likeness to what people say, 1 is perfect", "of 1"),
 row("Pictures and sound", "Reading handwritten numbers", "mnist", how="learned from 6,000 pictures"), row("Pictures and sound", "Telling clothes apart", "fashion", how="learned from 6,000 pictures"),
 row("Pictures and sound", "Photos of 10 kinds", ours=44.4, chance=10, how="learned from 6,000 photos"), row("Pictures and sound", "Spoken words by new voices", ours=71.7, chance=12.5, how="8 words, 1,000 recordings"),
 row("Feelings and learning", "Feelings of people", how="not measured yet"), row("Feelings and learning", "Balancing a pole", "cartpole", how="after 300 tries, 500 is the most", unit="points"),
 row("Feelings and learning", "Swinging a car up a hill", "mountaincar", how="after 300 tries; -200 is a failure", unit="points"), row("Feelings and learning", "Swinging a two-part arm up", "acrobot", how="after 300 tries; nearer to 0 is better", unit="points")]
for r in rows:
    assert r["ours"] is not None or r["cannot"] or r["how"].startswith("not "), r["test"]
    assert all(o["source"].startswith("https://") for o in r["others"]), r["test"]
(H/"bench_site.json").write_text(json.dumps({"read": q["read"], "note": "Numbers of other models are published by others, not measured here. The ways of counting differ; each row says how.", "rows": rows}, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
for r in rows: print(r["test"], "|", r["ours"], "|", [(o["name"], o["value"]) for o in r["others"]])
