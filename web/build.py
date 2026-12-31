"""cells.c -> WebAssembly inside engine.js; then data.js + engine.js + page.html -> dist/index.html (one single file)."""
import base64, re, subprocess
from pathlib import Path
H = Path(__file__).parent; W = lambda f, s: (H/f).write_text(s, encoding="utf-8", newline="\n"); R = lambda f: (H/f).read_text(encoding="utf-8")
subprocess.run("zig cc -target wasm32-freestanding -mcpu=generic+simd128 -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,-z,stack-size=8192 -g0 -Wl,--strip-all -o cells.wasm cells.c", shell=True, check=True, cwd=H)
b = (H/"cells.wasm").read_bytes(); (H/"cells.wasm").unlink(); assert not re.search(rb"(?i)users|/home/|[a-z]:[\\/]", b), "a folder name of this PC is inside the engine"
W("engine.js", re.sub(r'const WASM="[^"]*"', f'const WASM="{base64.b64encode(b).decode()}"', R("engine.js"), count=1)); print(len(b), "bytes of WebAssembly")
def scores():
    import json
    a, b = (json.loads(R(f)) if (H/f).exists() else {} for f in ("bench.json", "bench_before.json")); a = a or b
    names = {"webquestions": "Questions people typed into a search box", "nq": "Questions to Google", "triviaqa": "Quiz questions", "arc_easy": "School science, easy", "arc_challenge": "School science, hard", "openbookqa": "Science with thinking", "commonsenseqa": "Good sense", "boolq": "Yes or no about a text", "babi": "Small stories", "simlex": "Which words mean the same", "wordsim": "Which words belong together", "mnist": "Reading handwritten numbers", "fashion": "Telling clothes apart", "cartpole": "Balancing a pole", "mountaincar": "Swinging a car up a hill", "acrobot": "Swinging a two-part arm up"}
    def cell(r): return "cannot" if not r or r.get("cannot") or r.get("fault") else f"{r['right']}%" if "right" in r else f"{r['spearman']:.2f} of 1" if "spearman" in r else f"{r['score']:g} points"
    guess = lambda r: f"{r['chance']}%" if "right" in r else "0" if "spearman" in r else f"{r['chance']:g} points"
    return "<p>Not smart like a big AI. Known public tests, asked on questions it never saw:</p><table><thead><tr><td>Test</td><td>It</td><td>Guessing</td></tr></thead><tbody>"+"".join(f"<tr><td>{n}</td><td>{cell(a[k])}</td><td>{guess(a[k])}</td></tr>" for k, n in names.items() if k in a)+"</tbody></table><p>In the first three it counts as right when the answer stands in the sentence it says.</p>"
if (H/"page.html").exists():
    code = R("data.js")+R("human.js")+R("engine.js")+R("eye.js")+R("filters.js")+R("senses.js")+R("make.js")+R("rules.js")+R("talk.js").replace("//MEMORY\n",R("memory.js")); assert "</script" not in code.lower()
    subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=code, encoding="utf-8", check=True)      # all parts together: no name twice
    (H/"dist").mkdir(exist_ok=True); W("dist/index.html", R("page.html").replace("<!-- SCORES -->", scores()).replace("/*ENGINE*/", code)); print((H/"dist/index.html").stat().st_size, "bytes page")
