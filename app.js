{
const C = window.COURSE, { parseUnit, inline, block, esc } = window.BN;
const view = document.getElementById('view');
const topicById = {}, chapterOf = {}, unitOf = {};
C.chapters.forEach(ch => ch.topics.forEach(t => { topicById[t.id] = t; chapterOf[t.id] = ch; }));
C.units.forEach(u => u.topics.forEach(t => { unitOf[t] = u.n; }));
const slug = id => 'topic-' + id.replace(/[^0-9]+/g, '-').replace(/-$/, '');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
let done = new Set(store.get('bn-done-v1', []));
const markDone = id => { done.add(id); store.set('bn-done-v1', [...done]); };
const chip = id => topicById[id] ? '<a class="chip" href="#' + slug(id) + '" title="' + esc(topicById[id].title) + '">' + esc(id) + '</a>' : '<span class="chip">' + esc(id) + '</span>';
const unitDone = u => u.topics.filter(t => done.has(t)).length;
const cache = {};
async function getUnit(n) {
  if (cache[n]) return cache[n];
  const r = await fetch('content/unit-' + String(n).padStart(2, '0') + '.txt');
  if (!r.ok) throw new Error('Unit ' + n + ' could not be loaded');
  return (cache[n] = parseUnit(await r.text()));
}

/* ---------- Python status line ---------- */
const statusEls = new Set();
window.PY.onStatus(msg => statusEls.forEach(el => { if (el.isConnected) { el.textContent = msg; el.hidden = !msg; } else statusEls.delete(el); }));

/* ---------- code editor with Run / Check ---------- */
function makeEditor({ code, check, getNS, outputs, label, draftKey, onPass, solution, hint, fresh }) {
  const wrap = document.createElement('div');
  wrap.className = 'editor';
  const saved = draftKey ? store.get(draftKey, null) : null;
  wrap.innerHTML =
    (label ? '<div class="elabel">' + esc(label) + '</div>' : '') +
    '<textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code"></textarea>' +
    '<div class="ebar">' +
    '<button type="button" class="run">Run</button>' +
    (check ? '<button type="button" class="chk">Check</button>' : '') +
    (hint ? '<button type="button" class="ghost hnt">Hint</button>' : '') +
    (solution ? '<button type="button" class="ghost sol">Solution</button>' : '') +
    (draftKey ? '<button type="button" class="ghost rst">Reset</button>' : '') +
    '<span class="pystat" hidden></span></div>' +
    '<div class="hintbox" hidden></div><div class="out"></div>';
  const ta = wrap.querySelector('textarea'), out = wrap.querySelector('.out'), st = wrap.querySelector('.pystat');
  statusEls.add(st);
  ta.value = saved != null ? saved : code;
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 2, 60) + 'px'; };
  requestAnimationFrame(fit);
  ta.addEventListener('input', () => { fit(); if (draftKey) store.set(draftKey, ta.value); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(!!check); }
  });
  if (outputs && outputs.length) out.innerHTML = window.NB.outputsHTML(outputs);
  let busy = false;
  async function go(withCheck) {
    if (busy) return; busy = true;
    wrap.querySelectorAll('.ebar button').forEach(b => b.disabled = true);
    out.innerHTML = '<p class="mute">Running…</p>';
    try {
      const ns = getNS ? await getNS() : null;
      const blocks = [ta.value];
      if (withCheck) blocks.push(check);
      const r = await window.PY.run(blocks, ns);
      let html = '';
      if (r.out) html += '<pre>' + esc(r.out) + '</pre>';
      html += r.figs.map(f => '<img alt="Figure from your code" src="data:image/png;base64,' + f + '">').join('');
      if (r.err) {
        const am = r.err.match(/AssertionError:?\s*(.*)$/s);
        html += withCheck && am ? '<p class="bad">Not yet: ' + esc(am[1] || 'a check failed.') + '</p>' : '<pre class="err">' + esc(r.err) + '</pre>';
      } else if (withCheck) {
        html += '<p class="good">Correct. All checks passed.</p>';
        onPass && onPass();
      }
      out.innerHTML = html || '<p class="mute">Ran without output.</p>';
    } catch (e) {
      out.innerHTML = '<p class="bad">' + esc(e.message || String(e)) + '</p>';
    }
    busy = false;
    wrap.querySelectorAll('.ebar button').forEach(b => b.disabled = false);
  }
  wrap.querySelector('.run').onclick = () => go(false);
  if (check) wrap.querySelector('.chk').onclick = () => go(true);
  if (hint) wrap.querySelector('.hnt').onclick = () => { const h = wrap.querySelector('.hintbox'); h.hidden = !h.hidden; h.innerHTML = block(hint, chip); };
  if (solution) wrap.querySelector('.sol').onclick = () => {
    const h = wrap.querySelector('.hintbox'); h.hidden = false;
    h.innerHTML = '<p class="mute">Solution</p><pre class="code"><code>' + esc(solution) + '</code></pre><button type="button" class="ghost use">Put it in the editor</button>';
    h.querySelector('.use').onclick = () => { ta.value = solution; ta.dispatchEvent(new Event('input')); };
  };
  if (draftKey) wrap.querySelector('.rst').onclick = () => { ta.value = code; ta.dispatchEvent(new Event('input')); out.innerHTML = ''; };
  return wrap;
}

/* ---------- exercises ---------- */
function exerciseCard(ex, unitN) {
  const t = topicById[ex.topic] || { title: '' };
  const card = document.createElement('section');
  card.className = 'ex';
  card.id = slug(ex.topic);
  const head = () => '<div class="exhead"><span class="exk">Exercise ' + esc(ex.topic) + '</span>' + (done.has(ex.topic) ? '<span class="tick">Done</span>' : '') + '</div>';
  card.innerHTML = head() + '<h3>' + esc(ex.title || t.title) + '</h3>';
  const pass = () => { markDone(ex.topic); card.querySelector('.exhead').outerHTML = head(); };
  if (ex.kind === 'quiz') {
    const name = 'q' + ex.topic.replace(/\W/g, '_');
    card.insertAdjacentHTML('beforeend', '<div class="prompt">' + block(ex.question || '', chip) + '</div>' +
      '<fieldset><legend class="sr">Choose one answer</legend>' + ex.options.map((o, i) => '<label class="opt"><input type="radio" name="' + name + '" id="' + name + '_' + i + '" value="' + i + '"><span>' + inline(o.text, chip) + '</span></label>').join('') + '</fieldset>' +
      '<div class="ebar"><button type="button" class="qchk">Check answer</button></div><div class="out"></div>');
    card.querySelector('.qchk').onclick = () => {
      const sel = card.querySelector('input:checked'), out = card.querySelector('.out');
      if (!sel) { out.innerHTML = '<p class="mute">Pick an answer first.</p>'; return; }
      const ok = ex.options[+sel.value].ok;
      out.innerHTML = (ok ? '<p class="good">Correct.</p>' : '<p class="bad">Not quite. Try another option, or read the explanation.</p>') + (ok ? '<div class="explain">' + block(ex.explain || '', chip) + '</div>' : '<details><summary>Show the explanation</summary>' + block(ex.explain || '', chip) + '</details>');
      if (ok) pass();
    };
  } else {
    card.insertAdjacentHTML('beforeend', '<div class="prompt">' + block(ex.prompt || '', chip) + '</div>');
    card.appendChild(makeEditor({ code: ex.starter || '', check: ex.check, solution: ex.solution, hint: ex.hint, draftKey: 'bn-draft-' + ex.topic, onPass: pass }));
  }
  return card;
}

/* ---------- views ---------- */
function setActive(r) { document.querySelectorAll('nav [data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === r)); }

function numberLine() {
  // machine numbers of M(2,3,2): mantissas 4/8..7/8 times 2^E, E = -3..3
  const xs = [];
  for (let E = -3; E <= 3; E++) for (let m = 4; m <= 7; m++) xs.push(m / 8 * 2 ** E);
  return xs;
}
function drawLine(svg) {
  const w = svg.clientWidth || 600, h = 150, pad = 18, xs = numberLine(), max = 7;
  const X = v => pad + (w - 2 * pad) * v / max;
  let s = '<line x1="' + pad + '" x2="' + (w - pad) + '" y1="90" y2="90" stroke="currentColor" stroke-width="1.5"/>';
  xs.forEach(v => { s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="70" y2="110" stroke="var(--acc)" stroke-width="2.5"/>'; });
  s += '<line x1="' + X(0) + '" x2="' + X(0) + '" y1="62" y2="118" stroke="currentColor" stroke-width="2"/>';
  [0, 1, 2, 3, 4, 5, 6, 7].forEach(v => { s += '<text x="' + X(v) + '" y="138" text-anchor="middle" font-size="13" fill="currentColor">' + v + '</text>'; });
  s += '<text x="' + X(0.2) + '" y="48" font-size="13" fill="currentColor">crowded near 0</text>';
  s += '<text x="' + X(7) + '" y="48" font-size="13" text-anchor="end" fill="currentColor">gaps of 1 near the top</text>';
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.innerHTML = s;
}

function home() {
  setActive('home');
  const total = C.chapters.reduce((a, c) => a + c.topics.length, 0);
  view.innerHTML = `
  <section class="band hero"><div class="wrap herogrid">
    <div class="herotext">
      <h1>Basic Numerics</h1>
      <p class="lede">A course in conversation. A student brings a puzzle, a teacher answers with the next idea, and you try it yourself in Python, right in the page.</p>
      <p class="stats"><span><b>14</b> dialogues</span><span><b>${total}</b> topics</span><span><b>${total}</b> exercises</span><span><b>11</b> notebooks</span></p>
      <p class="cta"><a class="btn" href="#unit-1">Start with Unit 1</a><a class="btn ghost" href="#topics">Browse all topics</a></p>
    </div>
    <figure class="heropic">
      <div class="say student"><span class="who">Student</span><div class="txt"><p>I typed <code>0.1 + 0.2</code> and got <code>0.30000000000000004</code>. Is Python broken?</p></div></div>
      <div class="say teacher"><span class="who">Teacher</span><div class="txt"><p>A computer holds only finitely many numbers. Here are all the positive ones in a toy machine with a 3-digit binary mantissa. Look at the gaps.</p></div></div>
      <svg id="nline" role="img" aria-label="The 28 positive machine numbers of M(2,3,2) on a line from 0 to 7, packed near zero and spaced 1 apart near 7"></svg>
      <figcaption>Every positive number of the machine M(2, 3, 2), from Unit 1</figcaption>
    </figure>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Fourteen conversations, in teaching order</h2>
    <p class="mute">Two changes to the book's order: root finding comes before linear systems, and differentiation before integration. Each unit explains why.</p>
    <ol class="map">${C.units.map(u => {
      const d = unitDone(u), n = u.topics.length;
      return `<li><a href="#unit-${u.n}">
        <span class="un">${u.n}</span>
        <span class="ut"><b>${esc(u.title)}</b><span class="mute">${esc(u.ref)} · ${n} topics${u.notebook ? ' · Notebook ' + u.notebook : ''}${u.lab ? ' · ' + esc(C.labs[u.lab]) : ''}</span></span>
        <span class="ubar" aria-label="${d} of ${n} exercises done"><i style="width:${100 * d / n}%"></i></span>
      </a></li>`;
    }).join('')}</ol>
  </div></section>`;
  const svg = document.getElementById('nline');
  const ro = new ResizeObserver(() => drawLine(svg)); ro.observe(svg);
}

async function unitView(n, focus) {
  const u = C.units.find(x => x.n === n);
  if (!u) return notFound();
  setActive('home');
  view.innerHTML = `<section class="band unithead"><div class="wrap">
    <p class="crumb"><a href="#home">Course</a> · Unit ${n} of 14 · ${esc(u.ref)}</p>
    <h1>${esc(u.title)}</h1>
    <p class="chips">${u.topics.map(chip).join(' ')}</p>
  </div></section>
  <section class="band"><div class="wrap unitgrid"><article id="dlg"><p class="mute">Loading the conversation…</p></article>
  <aside class="side"><h3>In this unit</h3><ol class="toc">${u.topics.map(t => `<li><a href="#${slug(t)}">${esc(t)} ${esc(topicById[t].title)}</a>${done.has(t) ? ' <span class="tick">Done</span>' : ''}</li>`).join('')}</ol>
  ${u.lab ? `<p><a class="btn ghost" href="#lab-${u.lab}">Open the ${esc(C.labs[u.lab])}</a></p>` : ''}
  </aside></div></section>
  <section class="band pager"><div class="wrap">${n > 1 ? `<a href="#unit-${n - 1}">← Unit ${n - 1}: ${esc(C.units[n - 2].title)}</a>` : '<span></span>'}${n < 14 ? `<a href="#unit-${n + 1}">Unit ${n + 1}: ${esc(C.units[n].title)} →</a>` : ''}</div></section>`;
  let data;
  try { data = await getUnit(n); } catch (e) { document.getElementById('dlg').innerHTML = '<p class="bad">' + esc(e.message) + '</p>'; return; }
  const dlg = document.getElementById('dlg');
  dlg.innerHTML = data.head.intro ? '<p class="intro">' + inline(data.head.intro, chip) + '</p>' : '';
  for (const it of data.items) {
    if (it.type === 'say') {
      const d = document.createElement('div');
      d.className = it.who === 'N' ? 'narr' : 'say ' + (it.who === 'T' ? 'teacher' : 'student') + (it.cont ? ' cont' : '');
      d.innerHTML = (it.who !== 'N' && !it.cont ? '<span class="who">' + (it.who === 'T' ? 'Teacher' : 'Student') + '</span>' : '') + '<div class="txt">' + block(it.text, chip) + '</div>';
      dlg.appendChild(d);
    } else if (it.type === 'ex') dlg.appendChild(exerciseCard(it, n));
    else if (it.type === 'lab') dlg.insertAdjacentHTML('beforeend', `<a class="callout" href="#lab-${esc(it.ref)}"><b>Playground: ${esc(C.labs[it.ref] || it.ref)}</b><span>Change the inputs and watch the method work, then come back.</span></a>`);
    else if (it.type === 'notebook') {
      const nb = C.notebooks.find(x => x.n === +it.ref);
      if (nb) dlg.insertAdjacentHTML('beforeend', `<a class="callout nbc" href="#notebook-${nb.n}"><b>Exercise checkpoint: Notebook ${nb.n}, ${esc(nb.title)}</b><span>${esc(nb.task)}</span></a>`);
    }
  }
  if (focus) { const el = document.getElementById(focus); if (el) el.scrollIntoView(); }
}

function topicsView() {
  setActive('topics');
  view.innerHTML = `<section class="band"><div class="wrap">
    <h1>All ${Object.keys(topicById).length} topics</h1>
    <p class="mute">What a student should be able to do after each topic. Numbers are the sections of the lecture notes. Open a topic to jump to its place in the conversation and its exercise.</p>
    <p><label class="sr" for="tq">Search topics</label><input id="tq" type="search" placeholder="Search topics, for example Newton or spline"></p>
    <div id="tl"></div></div></section>`;
  const draw = q => {
    q = q.trim().toLowerCase();
    document.getElementById('tl').innerHTML = C.chapters.map(ch => {
      const ts = ch.topics.filter(t => !q || (t.id + ' ' + t.title + ' ' + t.can).toLowerCase().includes(q));
      if (!ts.length) return '';
      return `<h2 class="ch">Ch. ${ch.n} ${esc(ch.title)}</h2><table class="stack tt"><thead><tr><th>Topic</th><th>The student can</th><th>Unit</th></tr></thead><tbody>${ts.map(t =>
        `<tr><td><a href="#${slug(t.id)}"><b>${esc(t.id)}</b> ${esc(t.title)}</a>${done.has(t.id) ? ' <span class="tick">Done</span>' : ''}</td><td>${esc(t.can)}</td><td><a href="#unit-${unitOf[t.id]}">Unit ${unitOf[t.id]}</a></td></tr>`).join('')}</tbody></table>`;
    }).join('') || '<p class="mute">No topic matches.</p>';
  };
  const q = document.getElementById('tq');
  q.addEventListener('input', () => draw(q.value));
  draw('');
}

/* ---------- notebooks ---------- */
let bundled = null;
async function getBundled() {
  if (bundled) return bundled;
  bundled = [];
  try {
    const r = await fetch('notebooks/manifest.json');
    if (r.ok) for (const f of await r.json()) {
      try { const j = await (await fetch('notebooks/' + f.file)).json(); const nb = window.NB.fromIpynb(j, f.file); nb.id = 'b-' + f.file.replace(/[^a-z0-9]+/gi, '-').toLowerCase(); nb.bundled = true; if (f.notebook) nb.slot = f.notebook; bundled.push(nb); } catch (e) { }
    }
  } catch (e) { }
  return bundled;
}
async function allNotebooks() { return [...await getBundled(), ...window.NB.loadAll()]; }

function importer(defaultSlot) {
  return `<div class="import" id="drop">
    <h3>Import a Jupyter notebook</h3>
    <p>Choose a <code>.ipynb</code> file or drop it here. Markdown cells tagged <code>teacher</code> or <code>student</code> show as dialogue, cells tagged <code>exercise</code> as tasks, and cells tagged <code>solution</code> stay hidden until asked. Code cells run in the page.</p>
    <div class="row">
      <label for="nbslot">Notebook slot</label>
      <select id="nbslot"><option value="auto">From the notebook's metadata</option>${C.notebooks.map(n => `<option value="${n.n}" ${defaultSlot === n.n ? 'selected' : ''}>Notebook ${n.n}: ${esc(n.title)}</option>`).join('')}<option value="none">No slot</option></select>
      <label class="btn" for="nbfile">Choose file</label><input id="nbfile" type="file" accept=".ipynb,application/json" multiple hidden>
    </div>
    <p id="nbmsg" class="mute" aria-live="polite">Imported notebooks are kept in this browser only.</p>
  </div>`;
}
function wireImporter(after) {
  const inp = document.getElementById('nbfile'), drop = document.getElementById('drop'), msg = document.getElementById('nbmsg');
  const take = async files => {
    const list = window.NB.loadAll(), names = [];
    for (const f of files) {
      try {
        const nb = window.NB.fromIpynb(await f.text(), f.name);
        const sv = document.getElementById('nbslot').value;
        if (sv === 'none') nb.slot = null; else if (sv !== 'auto') nb.slot = +sv;
        list.push(nb); names.push(nb);
      } catch (e) { msg.textContent = f.name + ': ' + (e.message || 'could not be read'); msg.className = 'bad'; return; }
    }
    const ok = window.NB.saveAll(list);
    msg.className = ok ? 'good' : 'bad';
    msg.textContent = !ok ? 'This browser could not store the notebook (storage is full or blocked). It will open now but will not be kept.' :
      'Imported ' + names.map(n => n.title).join(', ') + (ok === 'trimmed' ? '. Stored outputs were dropped to fit in storage.' : '.');
    if (!ok) { tempNB = names[0]; location.hash = 'nb-' + names[0].id; return; }
    after(names);
  };
  inp.onchange = () => take([...inp.files]);
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); take([...e.dataTransfer.files]); });
}
let tempNB = null;

async function notebooksView() {
  setActive('notebooks');
  const nbs = await allNotebooks();
  view.innerHTML = `<section class="band"><div class="wrap">
    <h1>Exercise notebooks</h1>
    <p class="mute">Eleven checkpoints close the units. Each slot lists the topics it must exercise. Until a notebook is imported, the slot gathers the built-in exercises for those topics.</p>
    ${importer(null)}
    <ol class="nbs">${C.notebooks.map(n => {
      const mine = nbs.filter(x => x.slot === n.n);
      return `<li><a href="#notebook-${n.n}"><span class="un">${n.n}</span><span class="ut"><b>${esc(n.title)}</b><span class="mute">After unit ${n.unit} · topics ${esc(n.ref)}${n.lab ? ' · ' + esc(C.labs[n.lab]) : ''}</span></span><span class="nbst ${mine.length ? 'has' : ''}">${mine.length ? mine.length + ' imported' : 'Built-in exercises'}</span></a></li>`;
    }).join('')}</ol>
    ${nbs.filter(x => !x.slot).length ? '<h2>Notebooks without a slot</h2><ul class="plain">' + nbs.filter(x => !x.slot).map(x => `<li><a href="#nb-${esc(x.id)}">${esc(x.title)}</a></li>`).join('') + '</ul>' : ''}
  </div></section>`;
  wireImporter(names => { location.hash = 'nb-' + names[0].id; });
}

async function slotView(n) {
  const nb = C.notebooks.find(x => x.n === n);
  if (!nb) return notFound();
  setActive('notebooks');
  const mine = (await allNotebooks()).filter(x => x.slot === n);
  view.innerHTML = `<section class="band unithead"><div class="wrap">
    <p class="crumb"><a href="#notebooks">Notebooks</a> · after <a href="#unit-${nb.unit}">Unit ${nb.unit}</a></p>
    <h1>Notebook ${n}: ${esc(nb.title)}</h1>
    <p>${esc(nb.task)}</p>
    <p class="chips">${nb.topics.map(chip).join(' ')}</p>
  </div></section>
  <section class="band"><div class="wrap">
    ${mine.length ? '<h2>Imported</h2><ul class="plain">' + mine.map(x => `<li><a href="#nb-${esc(x.id)}">${esc(x.title)}</a> <span class="mute">${x.bundled ? 'part of the course' : 'imported ' + esc(x.added)}</span></li>`).join('') + '</ul>' : ''}
    ${importer(n)}
    <h2>Built-in exercises for these topics</h2>
    <ol class="toc wide">${nb.topics.map(t => `<li><a href="#${slug(t)}">${esc(t)} ${esc(topicById[t].title)}</a> <span class="mute">Unit ${unitOf[t]}</span>${done.has(t) ? ' <span class="tick">Done</span>' : ''}</li>`).join('')}</ol>
    ${nb.lab ? `<p><a class="btn ghost" href="#lab-${nb.lab}">Open the ${esc(C.labs[nb.lab])}</a></p>` : ''}
  </div></section>`;
  wireImporter(names => { location.hash = 'nb-' + names[0].id; });
}

async function nbView(id) {
  setActive('notebooks');
  const nb = (await allNotebooks()).find(x => x.id === id) || (tempNB && tempNB.id === id ? tempNB : null);
  if (!nb) return notFound('That notebook is not stored in this browser.');
  view.innerHTML = `<section class="band unithead"><div class="wrap">
    <p class="crumb"><a href="#notebooks">Notebooks</a>${nb.slot ? ` · <a href="#notebook-${nb.slot}">Notebook ${nb.slot}</a>` : ''}${nb.unit ? ` · <a href="#unit-${nb.unit}">Unit ${nb.unit}</a>` : ''}</p>
    <h1>${esc(nb.title)}</h1>
    ${nb.topics.length ? '<p class="chips">' + nb.topics.map(chip).join(' ') + '</p>' : ''}
    <p class="row">${nb.lab ? `<a class="btn ghost" href="#lab-${esc(nb.lab)}">Open the ${esc(C.labs[nb.lab] || nb.lab)}</a>` : ''}
    ${nb.bundled ? '' : '<button type="button" class="ghost" id="nbdel">Remove from this browser</button>'}</p>
    <p class="mute">Code cells share one Python session, so run them from the top.</p>
  </div></section>
  <section class="band"><div class="wrap nbwrap" id="nbbody"></div></section>`;
  window.NB.render(document.getElementById('nbbody'), nb, opts => makeEditor({ ...opts, solution: null }));
  const del = document.getElementById('nbdel');
  if (del) del.onclick = () => {
    if (del.dataset.armed) { window.NB.saveAll(window.NB.loadAll().filter(x => x.id !== id)); location.hash = nb.slot ? 'notebook-' + nb.slot : 'notebooks'; }
    else { del.dataset.armed = 1; del.textContent = 'Click again to remove'; }
  };
}

/* ---------- labs ---------- */
function labsView() {
  setActive('labs');
  view.innerHTML = `<section class="band"><div class="wrap"><h1>Playground labs</h1>
  <p class="mute">Five interactive labs. Change a function, a step size or a method and watch the error curves update.</p>
  <ol class="map">${Object.entries(C.labs).map(([k, v]) => `<li><a href="#lab-${k}"><span class="ut"><b>${esc(v)}</b><span class="mute">Used in ${C.units.filter(u => u.lab === k).map(u => 'Unit ' + u.n).join(', ')}</span></span></a></li>`).join('')}</ol></div></section>`;
}
function labView(k) {
  if (!C.labs[k]) return notFound();
  setActive('labs');
  view.innerHTML = `<section class="band labhead"><div class="wrap"><p class="crumb"><a href="#labs">Labs</a> · ${esc(C.labs[k])} · used in ${C.units.filter(u => u.lab === k).map(u => `<a href="#unit-${u.n}">Unit ${u.n}</a>`).join(', ')}</p></div></section>
  <iframe class="lab" title="${esc(C.labs[k])}" src="playground.html#${esc(k)}"></iframe>`;
}

function notFound(msg) {
  view.innerHTML = `<section class="band"><div class="wrap"><h1>Not found</h1><p>${esc(msg || 'This page does not exist.')}</p><p><a class="btn" href="#home">Back to the course</a></p></div></section>`;
}

/* ---------- router ---------- */
function route() {
  const h = location.hash.slice(1) || 'home';
  let m;
  window.scrollTo(0, 0);
  if (h === 'home') home();
  else if ((m = h.match(/^unit-(\d+)$/))) unitView(+m[1]);
  else if (h.startsWith('topic-')) {
    const id = Object.keys(topicById).find(t => slug(t) === h);
    if (id) unitView(unitOf[id], h); else notFound();
  }
  else if (h === 'topics') topicsView();
  else if (h === 'notebooks') notebooksView();
  else if ((m = h.match(/^notebook-(\d+)$/))) slotView(+m[1]);
  else if ((m = h.match(/^nb-(.+)$/))) nbView(m[1]);
  else if (h === 'labs') labsView();
  else if ((m = h.match(/^lab-(.+)$/))) labView(m[1]);
  else notFound();
}
addEventListener('hashchange', route);
addEventListener('claude:export', e => {
  if (location.hash.slice(1) === 'topics') e.detail.setRows('#tl', C.chapters.flatMap(ch => ch.topics.map(t => ({ Chapter: ch.n + ' ' + ch.title, Topic: t.id + ' ' + t.title, 'The student can': t.can, Unit: 'Unit ' + unitOf[t.id], Done: done.has(t.id) ? 'yes' : '' }))));
});
route();
}
