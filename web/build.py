"""cells.c -> WebAssembly inside engine.js; then data.js + engine.js + page.html -> dist/index.html (one single file)."""
import base64, re, subprocess
from pathlib import Path
H = Path(__file__).parent; W = lambda f, s: (H/f).write_text(s, encoding="utf-8", newline="\n"); R = lambda f: (H/f).read_text(encoding="utf-8")
subprocess.run("zig cc -target wasm32-freestanding -mcpu=generic+simd128 -O3 -ffast-math -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,-z,stack-size=8192 -g0 -Wl,--strip-all -o cells.wasm cells.c", shell=True, check=True, cwd=H)
b = (H/"cells.wasm").read_bytes(); (H/"cells.wasm").unlink(); assert not re.search(rb"(?i)users|/home/|[a-z]:[\\/]", b), "a folder name of this PC is inside the engine"
W("engine.js", re.sub(r'const WASM="[^"]*"', f'const WASM="{base64.b64encode(b).decode()}"', R("engine.js"), count=1)); print(len(b), "bytes of WebAssembly")
if (H/"page.html").exists():
    code = R("data.js")+R("human.js")+R("engine.js")+R("talk.js").replace("//MEMORY\n",R("memory.js")); assert "</script" not in code.lower()
    (H/"dist").mkdir(exist_ok=True); W("dist/index.html", R("page.html").replace("/*ENGINE*/", code)); print((H/"dist/index.html").stat().st_size, "bytes page")
