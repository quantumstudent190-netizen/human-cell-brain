"""cells.c -> WebAssembly inside engine.js; then data.js + engine.js + page.html -> dist/index.html (one single file)."""
import base64, re, subprocess
from pathlib import Path
H = Path(__file__).parent; W = lambda f, s: (H/f).write_text(s, encoding="utf-8", newline="\n"); R = lambda f: (H/f).read_text(encoding="utf-8")
subprocess.run("zig cc -target wasm32-freestanding -mcpu=generic+simd128 -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,-z,stack-size=8192 -g0 -Wl,--strip-all -o cells.wasm cells.c", shell=True, check=True, cwd=H)
b = (H/"cells.wasm").read_bytes(); (H/"cells.wasm").unlink(); assert not re.search(rb"(?i)users|/home/|[a-z]:[\\/]", b), "a folder name of this PC is inside the engine"
W("engine.js", re.sub(r'const WASM="[^"]*"', f'const WASM="{base64.b64encode(b).decode()}"', R("engine.js"), count=1)); print(len(b), "bytes of WebAssembly")
def bench():
    """bench_site.json -> the section Tests: per row all numbers, best on top, and in words where it is behind."""
    import json, itertools
    from html import escape as E
    d = json.loads(R("bench_site.json")); rows = d["rows"]; show = lambda v, u: "%g%s" % (v, "%" if u == "%" else " " + u)
    def row(r):
        u, ours, guess, top = r["unit"], r["ours"], r["guessing"], {"%": 100, "of 1": 1}.get(r["unit"])
        assert u in ("%", "of 1", "points") and all(o["source"].startswith("https://") for o in r["others"]), r["test"]
        assert top is None or all(v is None or 0 <= v <= top for v in [ours, guess, *(o["value"] for o in r["others"])]), r["test"]
        ahead = ours is not None and any(o["value"] > ours for o in r["others"])
        state = ["It cannot do this yet."] if r["cannot"] else ["Not measured yet."] if ours is None else (["Others are ahead."] if ahead else []) + (["Not better than guessing."] if guess is not None and ours <= guess else [])
        L = [("This brain", ours, " class=us")] * (ours is not None) + [(f'<a href="{E(o["source"])}" rel="noreferrer">{E(o["name"])}</a>', o["value"], "") for o in r["others"]] + [("Guessing", guess, "")] * (guess is not None)
        bar = lambda v: f'<i style="--w:{100*v/top:.1f}%"></i>' if top else ""
        li = "".join(f"<li{c}><span>{n}</span><span class=num>{show(v, u)}</span>{bar(v)}</li>" for n, v, c in sorted(L, key=lambda x: -x[1]))
        own = [] if r["cannot"] or ours is None else ["This brain: " + r["how"] + "."]
        how = " ".join(E(x) for x in own + [f'{o["name"]}: {o["how"]}.' for o in r["others"]])
        return f'<div class="test"><div><h3>{E(r["test"])}</h3>' + "".join(f'<p class="state">{s}</p>' for s in state) + f'</div>' + (f'<ul class="bars">{li}</ul>' if li else "") + (f'<p class="how">{how}</p>' if how else "") + "</div>"
    both = [r for r in rows if r["ours"] is not None and r["others"]]; ahead = sum(any(o["value"] > r["ours"] for o in r["others"]) for r in both)
    groups = [(g, list(l)) for g, l in itertools.groupby(rows, key=lambda r: r["group"])]; assert len({g for g, _ in groups}) == len(groups), "a group stands in two places"
    return f'<section class="home" id="bench"><div class="two"><h2>Tests</h2><div><p>{len(rows)} tests. {len(both)} of them have a number of another model beside ours, and in {"all" if ahead == len(both) else ahead} of these the other model is ahead.</p><p class="soft">{E(d["note"])} Read on {E(d["read"])}.</p></div></div><div>' + "".join(f'<details class="tests"{" open" if i == 0 else ""}><summary>{E(g)}<small>{len(l)} test{"s" * (len(l) > 1)}</small></summary><div>{"".join(map(row, l))}</div></details>' for i, (g, l) in enumerate(groups)) + "</div></section>"
if (H/"page.html").exists():
    code = R("data.js")+R("human.js")+R("engine.js")+R("eye.js")+R("filters.js")+R("senses.js")+R("rules.js")+R("talk.js").replace("//MEMORY\n",R("memory.js")); assert "</script" not in code.lower()
    subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=code, encoding="utf-8", check=True)      # all parts together: no name twice
    (H/"dist").mkdir(exist_ok=True); W("dist/index.html", R("page.html").replace("<!-- BENCH -->", bench()).replace("/*ENGINE*/", code)); print((H/"dist/index.html").stat().st_size, "bytes page")
