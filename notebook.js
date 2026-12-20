/* Jupyter notebook importer and renderer.

Notebook conventions (all optional):
  metadata.basic_numerics = {"notebook": 2, "unit": 3, "topics": ["4.1", ...], "lab": "roots"}
  cell tags: "teacher" / "student" render a markdown cell as a dialogue bubble,
             "exercise" marks a task, "solution" hides a cell behind a Show solution button,
             "check" runs after the cell above it and is hidden.
Without metadata the person picks the notebook slot when importing.
*/
(function () {
  const KEY = 'bn-notebooks-v1';
  const { esc, tex } = window.BN;

  function loadAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function saveAll(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) {
      // too big: keep sources, drop stored outputs
      try {
        localStorage.setItem(KEY, JSON.stringify(list.map(n => ({ ...n, cells: n.cells.map(c => ({ ...c, outputs: [] })) }))));
        return 'trimmed';
      } catch (e2) { return false; }
    }
  }

  const src = s => Array.isArray(s) ? s.join('') : String(s || '');

  // Turn .ipynb JSON into our small format
  function fromIpynb(json, filename) {
    const nb = typeof json === 'string' ? JSON.parse(json) : json;
    if (!nb || !Array.isArray(nb.cells)) throw new Error('This file has no notebook cells. Is it a .ipynb file?');
    const meta = (nb.metadata && (nb.metadata.basic_numerics || nb.metadata.basicNumerics)) || {};
    const cells = nb.cells.map(c => {
      const tags = ((c.metadata && c.metadata.tags) || []).map(t => String(t).toLowerCase());
      const outputs = (c.outputs || []).slice(0, 20).map(o => {
        if (o.output_type === 'stream') return { t: 'text', v: src(o.text).slice(0, 20000) };
        if (o.output_type === 'error') return { t: 'err', v: (o.ename || 'Error') + ': ' + (o.evalue || '') };
        const d = o.data || {};
        if (d['image/png']) return { t: 'png', v: src(d['image/png']).replace(/\s/g, '') };
        if (d['text/plain']) return { t: 'text', v: src(d['text/plain']).slice(0, 20000) };
        return null;
      }).filter(Boolean);
      return { type: c.cell_type, src: src(c.source), tags, outputs };
    });
    let title = (meta.title || '').trim();
    if (!title) {
      const h = cells.find(c => c.type === 'markdown' && /^#\s+/m.test(c.src));
      title = h ? h.src.match(/^#\s+(.+)$/m)[1].trim() : (filename || 'Imported notebook').replace(/\.ipynb$/i, '');
    }
    return {
      id: 'nb' + Date.now().toString(36),
      title,
      file: filename || '',
      slot: meta.notebook ? Number(meta.notebook) : null,
      unit: meta.unit ? Number(meta.unit) : null,
      topics: Array.isArray(meta.topics) ? meta.topics.map(String) : [],
      lab: meta.lab || null,
      added: new Date().toLocaleDateString(),
      cells
    };
  }

  // Markdown with math: protect $..$ before marked, then render with KaTeX
  function md(s) {
    const maths = [];
    const keep = s.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, d, i) => { maths.push(d != null ? tex(d, true) : tex(i, false)); return 'BNMATH' + (maths.length - 1) + 'X'; });
    let html = window.marked ? window.marked.parse(keep) : '<p>' + esc(keep) + '</p>';
    html = window.DOMPurify ? window.DOMPurify.sanitize(html) : esc(keep);
    return html.replace(/BNMATH(\d+)X/g, (m, k) => maths[k]);
  }

  function outputsHTML(outs) {
    return outs.map(o => o.t === 'png' ? '<img alt="Cell output figure" src="data:image/png;base64,' + esc(o.v) + '">'
      : '<pre class="' + (o.t === 'err' ? 'err' : '') + '">' + esc(o.v) + '</pre>').join('');
  }

  // Render a stored notebook into el. Code cells become runnable editors that share one namespace.
  function render(el, nb, makeEditor) {
    let ns = null;
    const getNS = async () => ns || (ns = await window.PY.newNS());
    el.innerHTML = '';
    nb.cells.forEach((c, k) => {
      const tags = c.tags || [];
      if (tags.includes('check')) return; // runs with the cell before it
      const box = document.createElement('div');
      if (c.type === 'markdown' || c.type === 'raw') {
        const who = tags.includes('teacher') ? 'T' : tags.includes('student') ? 'S' : null;
        box.className = who ? 'say ' + (who === 'T' ? 'teacher' : 'student') : 'nbmd' + (tags.includes('exercise') ? ' task' : '');
        box.innerHTML = (who ? '<span class="who">' + (who === 'T' ? 'Teacher' : 'Student') + '</span>' : '') + '<div class="txt">' + md(c.src) + '</div>';
      } else if (c.type === 'code') {
        const check = nb.cells[k + 1] && (nb.cells[k + 1].tags || []).includes('check') ? nb.cells[k + 1].src : null;
        const solution = tags.includes('solution');
        box.className = 'nbcode' + (tags.includes('exercise') ? ' task' : '');
        if (solution) {
          box.innerHTML = '<button class="ghost reveal" type="button">Show solution</button>';
          box.querySelector('button').onclick = () => { box.innerHTML = ''; box.appendChild(makeEditor({ code: c.src, check, getNS, outputs: c.outputs, label: 'Solution' })); };
        } else box.appendChild(makeEditor({ code: c.src, check, getNS, outputs: c.outputs, label: tags.includes('exercise') ? 'Your turn' : '' }));
      }
      el.appendChild(box);
    });
  }

  window.NB = { loadAll, saveAll, fromIpynb, render, md, outputsHTML };
})();
