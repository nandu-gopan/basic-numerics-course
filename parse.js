/* Parser for the unit files in content/unit-NN.txt.

Format
  Header lines "key: value" until the first blank line (title, intro).
  Dialogue paragraphs start with "S:" (student), "T:" (teacher) or "N:" (narration).
  A paragraph without a prefix continues the previous speaker.
  "```" fences inside a paragraph give a code block.
  ":: lab <id>" and ":: notebook <n>" place a lab link or a notebook checkpoint.
  "@ex <topic> code|quiz" ... "@end" is an exercise. Inside it, a line that is
  exactly one of prompt:, starter:, check:, solution:, hint:, question:, options:, explain:
  starts that section; "title: ..." sets the title. Options: "* right", "- wrong".
*/
(function (root) {
  const SECTIONS = ['prompt', 'starter', 'check', 'solution', 'hint', 'question', 'options', 'explain'];

  function parseUnit(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    const unit = { head: {}, items: [] };
    let i = 0;
    for (; i < lines.length && lines[i].trim() !== ''; i++) {
      const m = lines[i].match(/^(\w+):\s*(.*)$/);
      if (m) unit.head[m[1]] = m[2];
    }
    let para = null, lastSpeaker = 'T', inFence = false;
    const flush = () => { if (para) { para.text = para.lines.join('\n').trim(); delete para.lines; unit.items.push(para); para = null; } };
    for (; i < lines.length; i++) {
      const l = lines[i];
      if (inFence) { para.lines.push(l); if (/^```\s*$/.test(l)) inFence = false; continue; }
      if (/^@ex\s/.test(l)) {
        flush();
        const [, topic, kind] = l.match(/^@ex\s+(\S+)\s+(\w+)/);
        const ex = { type: 'ex', topic, kind, title: '' };
        let sec = null, buf = [];
        const close = () => { if (sec) ex[sec] = buf.join('\n').replace(/^\n+|\s+$/g, ''); buf = []; };
        for (i++; i < lines.length && !/^@end\s*$/.test(lines[i]); i++) {
          const s = lines[i];
          const tm = s.match(/^title:\s*(.+)$/);
          if (tm && sec === null) { ex.title = tm[1]; continue; }
          const sm = s.match(/^(\w+):\s*$/);
          if (sm && SECTIONS.includes(sm[1])) { close(); sec = sm[1]; continue; }
          buf.push(s);
        }
        close();
        if (ex.options) ex.options = ex.options.split('\n').filter(Boolean).map(o => ({ ok: o[0] === '*', text: o.slice(1).trim() }));
        unit.items.push(ex);
        continue;
      }
      const mk = l.match(/^::\s*(lab|notebook)\s+(\S+)/);
      if (mk) { flush(); unit.items.push({ type: mk[1], ref: mk[2] }); continue; }
      if (l.trim() === '') { flush(); continue; }
      const sp = l.match(/^([STN]):\s?(.*)$/);
      if (!para) {
        if (sp) { lastSpeaker = sp[1]; para = { type: 'say', who: sp[1], cont: false, lines: [sp[2]] }; }
        else para = { type: 'say', who: lastSpeaker, cont: true, lines: [l] };
      } else para.lines.push(l);
      if (/^```/.test(sp ? sp[2] : l) && !/^```.*```/.test(l)) inFence = true;
    }
    flush();
    return unit;
  }

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function tex(src, display) {
    if (root.katex) {
      try { return root.katex.renderToString(src, { displayMode: display, throwOnError: false, output: 'html' }); } catch (e) { }
    }
    return '<span class="tex">' + esc(src) + '</span>';
  }

  // inline: $math$, $$display$$, `code`, **bold**, *em*, [1.2.3] topic chips
  function inline(s, chip) {
    const parts = String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|`[^`\n]+`)/);
    return parts.map((part, k) => {
      if (k % 2) {
        // keep punctuation right after inline math on the same line
        const m = part[0] === '$' && !part.startsWith('$$') ? (parts[k + 1] || '').match(/^[.,;:!?)]+/) : null;
        if (m) parts[k + 1] = parts[k + 1].slice(m[0].length);
        if (part.startsWith('$$')) return tex(part.slice(2, -2), true);
        if (part[0] === '$') return m ? '<span class="nw">' + tex(part.slice(1, -1), false) + esc(m[0]) + '</span>' : tex(part.slice(1, -1), false);
        return '<code>' + esc(part.slice(1, -1)) + '</code>';
      }
      return esc(part)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
        .replace(/\[(\d+(?:\.\d+)*(?:–[\d.]+)?(?:,\s*\d+(?:\.\d+)*(?:–[\d.]+)?)*)\]/g, (m, ids) => chip ? ids.split(/,\s*/).map(chip).join(' ') : m);
    }).join('');
  }

  // block text: paragraphs, ``` code fences, "- " bullet lists
  function block(s, chip) {
    const out = [];
    const lines = String(s).split('\n');
    let buf = [], code = null, list = null;
    const fp = () => { if (buf.length) { out.push('<p>' + inline(buf.join(' '), chip) + '</p>'); buf = []; } };
    const fl = () => { if (list) { out.push('<ul>' + list.map(x => '<li>' + inline(x, chip) + '</li>').join('') + '</ul>'); list = null; } };
    for (const l of lines) {
      if (code !== null) {
        if (/^```\s*$/.test(l)) { out.push('<pre class="code"><code>' + esc(code.join('\n')) + '</code></pre>'); code = null; }
        else code.push(l);
        continue;
      }
      if (/^```/.test(l)) { fp(); fl(); code = []; continue; }
      if (/^\s*$/.test(l)) { fp(); fl(); continue; }
      const li = l.match(/^\s*[-•]\s+(.*)$/);
      if (li) { fp(); (list = list || []).push(li[1]); continue; }
      if (list) { list[list.length - 1] += ' ' + l.trim(); continue; }
      if (/^\$\$/.test(l.trim()) && /\$\$$/.test(l.trim())) { fp(); out.push('<div class="disp">' + tex(l.trim().slice(2, -2), true) + '</div>'); continue; }
      buf.push(l);
    }
    if (code) out.push('<pre class="code"><code>' + esc(code.join('\n')) + '</code></pre>');
    fp(); fl();
    return out.join('');
  }

  const api = { parseUnit, inline, block, esc, tex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BN = api;
})(typeof window !== 'undefined' ? window : globalThis);
