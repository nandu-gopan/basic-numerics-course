/* Python in the browser through Pyodide. Loaded on the first Run. */
(function () {
  const URL_BASE = window.PYODIDE_BASE || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  let ready = null;
  const listeners = new Set();
  const status = msg => listeners.forEach(f => f(msg));

  const PRELUDE = `
import sys, io, base64, os
os.environ.setdefault("MPLBACKEND", "AGG")
def _bn_figs():
    if "matplotlib.pyplot" not in sys.modules:
        return []
    import matplotlib.pyplot as plt
    out = []
    for n in plt.get_fignums():
        f = plt.figure(n)
        b = io.BytesIO()
        f.savefig(b, format="png", dpi=96, bbox_inches="tight")
        out.append(base64.b64encode(b.getvalue()).decode())
    plt.close("all")
    return out
`;

  function load() {
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      status('Loading Python (about 10 MB, first run only)…');
      const s = document.createElement('script');
      s.src = URL_BASE + 'pyodide.js';
      s.onload = async () => {
        try {
          const py = await loadPyodide({ indexURL: URL_BASE });
          status('Loading numpy…');
          await py.loadPackage(['numpy']);
          await py.runPythonAsync(PRELUDE);
          status('');
          resolve(py);
        } catch (e) { ready = null; status('Python failed to load: ' + e.message); reject(e); }
      };
      s.onerror = () => { ready = null; status('Could not reach the Python runtime. Check the connection and try again.'); reject(new Error('load failed')); };
      document.head.appendChild(s);
    });
    return ready;
  }

  // Runs code blocks in order in one namespace. Returns {out, err, figs}.
  async function run(blocks, ns) {
    const py = await load();
    let out = '';
    py.setStdout({ batched: s => { out += s + '\n'; } });
    py.setStderr({ batched: s => { out += s + '\n'; } });
    const g = ns || py.globals.get('dict')();
    g.set('__name__', '__main__');
    let err = null;
    try {
      for (const code of blocks) {
        if (!code || !code.trim()) continue;
        try { await py.loadPackagesFromImports(code, { messageCallback: m => /Loading|Loaded/.test(m) && status(m) }); } catch (e) { }
        status('');
        if (/matplotlib/.test(code)) await py.runPythonAsync('import matplotlib; matplotlib.use("AGG")\nimport matplotlib.pyplot as plt\nplt.show = lambda *a, **k: None', { globals: g });
        await py.runPythonAsync(code, { globals: g });
      }
    } catch (e) {
      err = String(e.message || e).split('\n').filter(l => !/^\s+File "\/lib\/python|_pyodide|^Traceback|^\s+(await|coroutine|return|exec|eval)|pyodide\/|\^+$/.test(l)).join('\n').trim();
    }
    let figs = [];
    try { figs = py.globals.get('_bn_figs')().toJs(); } catch (e) { }
    status('');
    return { out: out.replace(/\n$/, ''), err, figs, ns: g };
  }

  window.PY = { load, run, onStatus: f => listeners.add(f), newNS: async () => (await load()).globals.get('dict')() };
})();
