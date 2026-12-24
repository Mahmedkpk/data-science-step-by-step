/* Turns the plain-text lessons in content/ into data the site can show.
   A lesson is one mod(String.raw`...`) call. Sections start with @name. See README.md for the format.
   Inside a lesson a backtick is written \` because the lesson itself sits between backticks. */
(function (g) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\uE000/g, '$');

  /* Straight quotes in the lessons become real ones. Runs after code and formulas are set aside, so those stay as typed. */
  const curl = (s) => s
    .replace(/(^|[\s(\[\u2013\u2014*])&quot;(?=[^\s.,;:!?)])/g, '$1“').replace(/&quot;/g, '”')
    .replace(/'(?=\d0s)/g, '’').replace(/(^|[\s(\[\u2013\u2014*“])'(?=[^\s.,;:!?)])/g, '$1‘').replace(/'/g, '’');

  function inline(s) {
    const keep = [];
    const hold = (h) => '\u0001' + (keep.push(h) - 1) + '\u0002';
    s = s.replace(/`([^`]+)`/g, (_, c) => hold('<code>' + esc(c) + '</code>'))
      .replace(/\$\$([^$]+)\$\$/g, (_, t) => hold('<span class="tex blk">' + esc(t.trim()) + '</span>'))
      .replace(/\$([^$\n]+)\$/g, (_, t) => hold('<span class="tex">' + esc(t) + '</span>'))
      .replace(/\{\{(.+?)::(.+?)\}\}/g, (_, t, d) => hold('<button type="button" class="term" aria-expanded="false" data-def="' + curl(esc(d.trim())) + '">' + curl(esc(t.trim())) + '</button>'));
    s = curl(esc(s))
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => '<a href="' + u + '"' + (u[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + t + '</a>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(“])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[+i]);
  }
  const code = (c) => esc(c).replace(/(^|\s)(#[^\n]*)/g, '$1<i class="cm">$2</i>');

  function md(src) {
    const out = [], lines = src.replace(/\r/g, '').split('\n');
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (l.startsWith('```')) { const b = []; i++; while (i < lines.length && !lines[i].startsWith('```')) b.push(lines[i++]); i++; out.push('<pre><code>' + code(b.join('\n')) + '</code></pre>'); continue; }
      if (l.startsWith('### ')) { out.push('<h3>' + inline(l.slice(4)) + '</h3>'); i++; continue; }
      const run = (re) => { const b = []; while (i < lines.length && re.test(lines[i])) b.push(lines[i++]); return b; };
      if (/^- /.test(l)) { out.push('<ul>' + run(/^- /).map((x) => '<li>' + inline(x.slice(2)) + '</li>').join('') + '</ul>'); continue; }
      if (/^\d+\. /.test(l)) { out.push('<ol>' + run(/^\d+\. /).map((x) => '<li>' + inline(x.replace(/^\d+\. /, '')) + '</li>').join('') + '</ol>'); continue; }
      if (l.startsWith('|')) {
        const rows = run(/^\|/).map((x) => x.replace(/^\||\|\s*$/g, '').split('|').map((c) => inline(c.trim())));
        const head = rows.shift(); if (rows[0] && /^:?-+:?$/.test(rows[0][0])) rows.shift();
        out.push('<div class="scroll"><table><thead><tr>' + head.map((c) => (c ? '<th scope="col">' + c + '</th>' : '<td></td>')).join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c, k) => (k ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>')).join('') + '</tr>').join('') + '</tbody></table></div>');
        continue;
      }
      if (l.startsWith('> ')) { out.push('<blockquote>' + run(/^> /).map((x) => inline(x.slice(2))).join(' ') + '</blockquote>'); continue; }
      const b = []; while (i < lines.length && lines[i].trim() && !/^(```|### |- |\d+\. |\||> )/.test(lines[i])) b.push(lines[i++]);
      out.push('<p>' + inline(b.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  const opts = (lines) => lines.filter((l) => /^[-+] /.test(l)).map((l) => { const [t, f] = l.slice(2).split(' :: '); return { t: t.trim(), f: (f || '').trim(), ok: l[0] === '+' }; });

  function questions(body, id) {
    return body.split(/\n(?=\? )|^(?=\? )/).filter((b) => b.trim().startsWith('? ')).map((b, k) => {
      const ls = b.trim().split('\n'); let q = ls[0].slice(2).trim(), place = false;
      if (/ !$/.test(q)) { place = true; q = q.slice(0, -2); }
      let j = 1; const extra = []; while (j < ls.length && !/^[-+] /.test(ls[j])) extra.push(ls[j++]);
      return { id: id + '/' + k, q, more: extra.join('\n').trim(), place, a: opts(ls), why: ls.filter((l) => l.startsWith('> ')).map((l) => l.slice(2)).join(' ') };
    });
  }

  function sections(text) {
    const parts = text.replace(/^\s+/, '').split(/\n@(?=[a-z]+(?:[ \n]|$))/), secs = {};
    parts.slice(1).forEach((p) => { const nl = p.indexOf('\n'), head = (nl < 0 ? p : p.slice(0, nl)).trim(), sp = head.indexOf(' '); const name = sp < 0 ? head : head.slice(0, sp); (secs[name] = secs[name] || []).push({ arg: sp < 0 ? '' : head.slice(sp + 1).trim(), body: nl < 0 ? '' : p.slice(nl + 1).replace(/\s+$/, '') }); });
    return { head: parts[0].trim(), secs };
  }

  function codeTask(s) {
    const [task, start, check, answer] = s.body.split(/^--- (?:start|check|answer)\s*$/m).map((x, i) => { const t = x.replace(/^\n+|\s+$/g, ''); return i ? t.replace(/\uE000/g, '$') : t; }); // the task is text, where a dollar sign must not start a formula; the rest is code
    return { pk: s.arg.split(/[\s,]+/).filter(Boolean), task, start: start + '\n', check, answer: answer + '\n' };
  }

  /* A figure to play with: what you see, a guess (options with - and +, a number with #, or a line to draw with ~), things to find out (=) and why it is so (>). */
  function play(s) {
    const ls = s.body.split('\n'), of = (c) => ls.filter((l) => l.startsWith(c + ' ')).map((l) => l.slice(2)), num = of('#')[0], p = { fig: s.arg, body: ls.filter((l) => !/^[-+?=>#~] /.test(l)).join('\n').trim(), q: of('?')[0] || '', a: opts(ls), draw: !!of('~').length, why: of('>').join(' ') };
    if (num) { const [lo, hi, step, truth, near, say, real] = num.split(' | '); p.num = { lo: +lo, hi: +hi, step: +step, truth: +truth, near: +near, say, real }; }
    p.finds = of('=').map((l) => { const [t, c] = l.split(' :: '); return { t, c: c.split(' & ').map((x) => { const [, k, op, v] = x.match(/^([a-z]+\d*)\s*(<=|>=|<|>|=|~)\s*(.+)$/); return { k, op, v: op === '~' ? v : +v }; }) }; });
    return p;
  }

  function mod(text) {
    const { head, secs } = sections(text), one = (n) => (secs[n] ? secs[n][0] : null);
    const [id, title] = head.split('\n')[0].split(' | ').map((x) => x.trim()), m = { id, title };
    const list = (n) => (one(n) ? one(n).body.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).split(' | ').map((x) => x.trim())) : []);
    if (one('try')) { const ls = one('try').body.split('\n'); m.try = { q: ls.filter((l) => !/^[-+] /.test(l)).join(' ').trim(), a: opts(ls) }; }
    if (one('idea')) m.idea = one('idea').body;
    if (one('intro')) m.intro = one('intro').body;
    if (one('play')) m.play = play(one('play'));
    m.watch = list('watch').map(([v, t, who, min, how]) => ({ v, t, who, min: +min || 0, link: how === 'link' }));
    m.read = list('read').map(([t, u]) => ({ t, u }));
    m.code = (secs.code || []).map(codeTask);
    m.lab = (secs.lab || []).map((s) => { const [file, t, min] = s.arg.split(' | '); return { file: file.trim(), t, min: +min || 0, body: s.body }; });
    if (one('todo')) m.todo = { t: one('todo').arg, body: one('todo').body };
    if (one('sql')) m.sql = true;
    m.quiz = one('quiz') ? questions(one('quiz').body, id) : [];
    if (one('back')) { const ls = one('back').body.split('\n'); m.back = { q: ls.filter((l) => !l.startsWith('> ')).join(' ').trim(), s: ls.filter((l) => l.startsWith('> ')).map((l) => l.slice(2)).join(' ') }; }
    if (one('more')) m.more = one('more').body;
    return m;
  }

  const C = (g.COURSE = { mods: {}, projects: {}, dirs: {}, decks: [], sql: [] });
  g.parseCourse = { md, inline, esc, code, mod, questions, sections, opts, codeTask };
  const raw = (t) => t.replace(/\\`/g, '`').replace(/\\\$/g, '\uE000'); // \` is a backtick, \$ is a dollar sign that isn't a formula
  g.mod = (t) => { const m = mod(raw(t)); C.mods[m.id] = m; };
  g.parseCourse.raw = raw;
})(typeof window === 'undefined' ? globalThis : window);
