/* Pages, progress and reviews. No framework: each page is a function that returns its HTML, plus an optional
   function that wires it up. Shared parts (icons, messages, options) are in ui.js, the lesson format in parse.js. */
(function () {
  const O = window.OUTLINE, C = window.COURSE, { md, inline, esc } = window.parseCourse;
  const { $, $$, icon, vh, announce, toast, closeTerm, closeTip, segs, boxes } = window.UI, main = $('#main');
  const SITE = 'Data science, step by step', BOXED = 'claude' in window || /claude/.test(location.hostname); // inside Claude, pages can't download files or show other sites
  const BR = Object.fromEntries(O.branches.map(([k, n, f]) => [k, { n, f }]));
  const MODS = {}; O.stages.forEach((s) => s.mods.forEach(([id, title, can, br, tag, cls]) => { MODS[id] = { id, title, can, br, tag, cls, stage: s, ...(C.mods[id] || {}), title }; }));
  const PROJ = Object.fromEntries(Object.entries(O.projects).map(([k, v]) => [k, { id: k, ...v, ...(C.projects[k] || {}) }]));
  /* A project's id starts with its place in the route: 1, 1e and 1h all sit in place 1. The stream you pick says which one you see. */
  Object.values(PROJ).forEach((p) => { p.at = p.id[0]; p.stage = O.stages.find((s) => s.project === p.at); });
  const STREAMS = Object.fromEntries(O.streams.map(([id, name, say, has, dir]) => [id, { id, name, say, has, dir }]));
  O.streams.forEach(([id, , , has]) => Object.values(has).forEach((k) => { PROJ[k].stream = id; }));
  const STEPS = [['try', 'Try first'], ['play', 'Play'], ['idea', 'The idea'], ['watch', 'Watch'], ['build', 'Build'], ['quiz', 'Check yourself'], ['back', 'Explain it back']];
  const DAY = 864e5, today = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const slug = (id) => (/^P\d$/.test(id) ? '#p' + id[1] : /^P/.test(id) ? `#p${id[1]}-${PROJ[id.slice(1)].stream}` : id === 'C' ? '#capstone' : id === '0.1' ? '#placement' : '#m' + id.replace('.', '-'));
  const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
  const date = (t, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(t).toLocaleDateString(undefined, o);
  const setState = (more, url) => { try { history.replaceState({ ...history.state, ...more }, '', url); } catch (e) { /* some places don't allow it; the page works without */ } };
  const ytUrl = (v) => (/^[\w-]{11}$/.test(v) ? 'https://www.youtube.com/watch?v=' + v : v);
  const OUT = ' target="_blank" rel="noopener"', NEWTAB = vh(' (opens in a new tab)');

  /* ---------- progress, kept in this browser ---------- */
  const KEY = 'dss-progress', KEPT = 'dss-kept';
  const blank = () => ({ v: 1, mods: {}, q: {}, proj: {}, notes: {}, code: {}, mine: {}, sql: {}, place: {}, path: 'full', log: {}, guess: {} });
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window: progress lasts until the tab closes */ } };
  const KEEPS = (() => { try { localStorage.setItem('dss-try', '1'); localStorage.removeItem('dss-try'); return true; } catch (e) { return false; } })();
  let stepped = null; // the lesson on screen, if it shows one step at a time
  let S = Object.assign(blank(), read(KEY));
  addEventListener('storage', (e) => { if (e.key === KEY) { S = Object.assign(blank(), read(KEY)); badge(); } }); // another tab saved: go on from there
  const save = () => { write(KEY, S); badge(); };
  const R = (id) => (S.proj[id] = S.proj[id] || { t: {}, score: {} });
  const M = (id) => (S.mods[id] = S.mods[id] || { s: {} });
  const handed = (k) => !!(S.proj[k] || {}).done, stream = () => STREAMS[S.stream];
  const isDone = (id) => (/^P\d$/.test(id) ? Object.keys(PROJ).some((k) => k[0] === id[1] && handed(k)) : id === 'C' ? handed('C') : !!(S.mods[id] || {}).done);
  /* Which project fills a place: the one in your stream. If you finished another one there, that one stays, so changing streams never costs you a tick. */
  const fills = (n) => { const k = /[6C]/.test(n) ? n : stream() && stream().has[n]; return k && handed(k) ? k : Object.keys(PROJ).find((x) => x[0] === n && handed(x)) || k; };
  const inPlace = (n) => PROJ[fills(n)], NOSTREAM = 'Pick a stream to see it';
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const count = () => { const k = dayKey(); S.log[k] = (S.log[k] || 0) + 1; };
  function tick(id, step, on = true) {
    const m = M(id); if (!!m.s[step] === on) return;
    m.s[step] = on ? 1 : 0; if (on) count(); save();
    const b = $(`[data-tick="${step}"]`); if (b) b.checked = on;
    const li = $(`.steps [data-st="${step}"]`); if (li) { li.classList.toggle('d', on); $('.vh', li).textContent = on ? ', done' : ''; }
    S.last = id; save(); if (stepped) stepped.foot();
  }
  /* Everything that replaces your progress puts the old one aside first, so it can come back. */
  function swap(next, why) { write(KEPT, { at: Date.now(), why, s: S }); S = Object.assign(blank(), next); save(); }
  function bringBack() { const k = read(KEPT); if (!k) return; S = Object.assign(blank(), k.s); write(KEPT, null); save(); if (find(location.hash).page === 'progress') refresh('#rs'); else location.hash = '#progress'; toast('Your progress is back'); }

  /* Your own code is put aside before an answer or the starter code takes its place. */
  const own = {
    keep(key, text, given) { const t = text.trim(); if (!t || given.some((x) => (x || '').trim() === t)) return; const l = (S.mine[key] = S.mine[key] || []); if (l[l.length - 1] !== text) l.push(text); if (l.length > 5) l.shift(); },
    has: (key) => !!(S.mine[key] || []).length,
    back(key) { const t = S.mine[key].pop(); if (!S.mine[key].length) delete S.mine[key]; return t; },
  };

  /* ---------- time, worked out from what is in the lesson ---------- */
  const buildMin = (m) => m.code.length * 30 + (m.sql ? 240 : 0) + m.lab.reduce((a, l) => a + l.min, 0) + (m.todo ? 60 : 0);
  const watchMin = (m) => m.watch.reduce((a, v) => a + v.min, 0);
  const readMin = (m) => Math.max(5, Math.round((m.idea || '').split(/\s+/).length / 40 / 5) * 5); // slow, with formulas and tables
  const mins = (m) => (m.idea ? 5 + readMin(m) + watchMin(m) + (m.play ? 15 : 0) + buildMin(m) + m.quiz.length * 3 + (m.back ? 10 : 0) : 60);
  const hrs = (min) => { const h = Math.round(min / 30) / 2; return h < 1 ? Math.round(min / 5) * 5 + '\u00a0min' : (h % 1 ? Math.floor(h) + '½' : h) + '\u00a0h'; };
  const stageMin = (s) => s.mods.reduce((a, m) => a + mins(MODS[m[0]]), 0) + (s.project ? PROJ[s.project].h * 60 : 0) + (s.n === 8 ? 1200 : 0);
  const total = () => O.stages.reduce((a, s) => a + stageMin(s), 0);
  function byBranch() {
    const H = {}; O.branches.forEach(([k]) => { H[k] = { t: 0, d: 0 }; });
    Object.values(MODS).forEach((m) => { if (H[m.br]) { H[m.br].t += mins(m); if (isDone(m.id)) H[m.br].d += mins(m); } });
    [1, 2, 3, 4, 5, 6].forEach((n) => { const p = PROJ[n]; p.br.forEach((b) => { const t = p.h * 60 / p.br.length; H[b].t += t; if (isDone('P' + p.id)) H[b].d += t; }); });
    return H;
  }

  /* ---------- the order ---------- */
  const usual = O.stages.flatMap((s) => [...s.mods.map((m) => m[0]), ...(s.project ? [s.project === 'C' ? 'C' : 'P' + s.project] : [])]);
  const order = () => (S.path === 'ml' ? [...O.mlFirst, ...usual.filter((x) => !O.mlFirst.includes(x))] : usual);
  const nextUp = () => order().find((x) => x !== '0.1' && !isDone(x));
  const after = (id) => { const o = order(), i = o.indexOf(id); return o.slice(i + 1).find((x) => !isDone(x)) || o.find((x) => !isDone(x) && x !== id); };
  const before = (id) => { const o = order(); return o[o.indexOf(id) - 1]; };
  const nameOf = (x) => (/^P/.test(x) ? 'Project ' + x[1] + (inPlace(x[1]) ? ': ' + inPlace(x[1]).title : '') : x === 'C' ? PROJ.C.title : x + ' ' + MODS[x].title);

  /* ---------- questions that come back ---------- */
  const findQ = (qid) => { const [id, k] = qid.split('/'), src = MODS[id] || C.dirs[id.split(':')[0]]?.mods.find((m) => m.id === id); return src && src.quiz ? src.quiz[+k] : null; };
  const due = () => Object.entries(S.q).filter(([, v]) => v.due && v.due <= today()).map(([k]) => k).filter((k) => findQ(k));
  const nextDue = () => Object.values(S.q).filter((v) => v.due && v.due > today()).sort((a, b) => a.due - b.due)[0];
  function badge() { const n = due().length; $$('[data-due]').forEach((b) => { b.hidden = !n; b.innerHTML = n ? n + vh(n === 1 ? ' question due' : ' questions due') : ''; }); }
  function record(q, right) {
    const r = S.q[q.id] || {}, gap = [1, 7, 30];
    if (!right) S.q[q.id] = { box: 0, due: today() + DAY };
    else if (r.due) { const box = (r.box || 0) + 1; S.q[q.id] = box >= gap.length ? { ok: 1 } : { box, due: today() + gap[box] * DAY }; } else S.q[q.id] = { ok: 1 };
    count(); save();
  }

  /* ---------- pieces ---------- */
  const math = (r) => { if (window.katex) $$('.tex', r).forEach((t) => { if (!t.dataset.k) { t.dataset.k = 1; window.katex.render(t.textContent, t, { displayMode: t.classList.contains('blk'), throwOnError: false }); } }); };
  /* which branch something belongs to: a stop in its colour, with or without its name */
  window.courseMath = (r) => math(r); // the guess layer shows formulas too
  const stop = (br, cls = 'd') => `<i class="st-dot ${cls}"${BR[br] ? ` data-fam="${BR[br].f}"` : ''}></i>`, fam = (br, more = '') => (BR[br] ? `<span class="fam" data-fam="${BR[br].f}">${stop(br)}${BR[br].n}${more}</span>` : '');
  const DONE = `<span class="done">${icon('check')}Done</span>`;
  const chip = (m) => (m.tag === 'gap' ? '<span class="chip gap">Fills a gap</span>' : m.tag === 'review' ? `<span class="chip">Review, DATA ${m.cls}</span>` : m.cls ? `<span class="chip">DATA ${m.cls}</span>` : '');
  const W = (h, more = '') => `<div class="w"${more}>${h}</div>`;
  const head = (title, lead = '', { crumbs = '', up = '', extra = '' } = {}) => `<header class="head">${crumbs}${up ? `<p class="up">${up}</p>` : ''}<h1 tabindex="-1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</header>`;
  /* where a page sits; phones show only the level above */
  const crumbs = (...path) => `<nav class="crumbs" aria-label="You are here"><ol>${path.map(([t, href], i) => (href ? `<li${i === path.length - 2 ? ' class="back"' : ''}><a href="${href}">${icon('left')}${t}</a></li>` : `<li aria-current="page">${t}</li>`)).join('')}</ol></nav>`;

  /* One question. The buttons stay in place after answering, so the keyboard keeps its place. */
  const options = (list, cls = '') => `<div class="opts ${cls}">${list.map((a, i) => `<button type="button" class="opt" data-i="${i}"><span>${inline(a.t)}</span></button>`).join('')}</div>`;
  const question = (q, n, from = '') => `<div class="q" role="group" aria-labelledby="q-${q.id}" data-q="${q.id}">${from}<p class="ask" id="q-${q.id}">${n ? n + '. ' : ''}${inline(q.q)}</p>${q.more ? `<div class="prose short">${md(q.more)}</div>` : ''}${options(q.a)}<div class="says" role="status"></div></div>`;
  function reveal(box, list, picked) {
    $$('.opt', box).forEach((b, i) => {
      b.setAttribute('aria-disabled', 'true');
      if (list[i].ok) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', icon('check') + vh(i === picked ? ', your answer, right' : ', the right answer')); }
      else if (i === picked) { b.classList.add('pick'); b.insertAdjacentHTML('beforeend', icon('x') + vh(', your answer, not right')); }
    });
  }
  const verdict = (right, words) => `<p class="say"><b class="${right ? 'ok' : 'no'}">${right ? 'Right.' : 'Not this one.'}</b> ${inline(words.filter(Boolean).join(' '))}</p>`;
  function wireQ(box, onAnswer) {
    box.addEventListener('click', (e) => {
      const b = e.target.closest('.opt'), el = b && b.closest('[data-q]'); if (!el || b.getAttribute('aria-disabled')) return;
      const q = findQ(el.dataset.q), i = +b.dataset.i, right = q.a[i].ok;
      reveal(el, q.a, i); $('.says', el).innerHTML = verdict(right, [q.a[i].f, q.why]); math(el); onAnswer(q, right);
    });
  }

  const vids = (list) => `<ul class="vids">${list.map((v) => {
    const yt = /^[\w-]{11}$/.test(v.v), here = yt && !v.link && !BOXED;
    return `<li><a class="vid" href="${ytUrl(v.v)}"${OUT}${yt && !v.link ? ` data-yt="${v.v}"` : ''}><span class="pic">${yt && !BOXED ? `<img src="https://i.ytimg.com/vi/${v.v}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy">` : ''}<span class="go">${icon('play')}</span></span><b>${esc(v.t)}</b><small>${esc(v.who || '')}${v.min ? ', ' + v.min + '\u00a0min' : ''}${here ? '' : NEWTAB}</small></a></li>`;
  }).join('')}</ul>`;
  const reads = (list, tag = 'h3') => (list.length ? `<div class="reads"><${tag} class="h3">Rather read, or want more?</${tag}><ul>${list.map((r) => `<li><a href="${r.u}"${r.u[0] === '#' ? '' : OUT}>${esc(r.t)}</a></li>`).join('')}</ul></div>` : '');
  function wireVids(box) { // videos play in place; from a file or inside Claude the link opens YouTube
    box.addEventListener('click', (e) => {
      const v = e.target.closest('[data-yt]'); if (!v || BOXED || location.protocol === 'file:' || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.yt + '?autoplay=1&rel=0'; f.title = $('b', v).textContent; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      v.replaceWith(f); f.focus();
    });
  }

  const NOPY = O.python === false, MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const KEYS = 'Tab indents. To leave the box by keyboard, press Esc, then Tab.' + (NOPY ? '' : ` ${MAC ? '⌘' : 'Ctrl'} and Enter runs it.`);
  const colab = (f) => `https://colab.research.google.com/github/${O.repo}/blob/main/labs/${f}`;
  const notYet = (f, what = 'These two links work') => (O.online === false ? `<p class="sm">${what} once your copy is on GitHub. Until then, take <code>labs/${f}</code> from the zip and open it in Colab with File, Upload notebook.</p>` : '');
  const labBox = (l) => `<div class="lab"><h3>${inline(l.t)}</h3><div class="prose">${md(l.body)}</div><div class="row far"><a class="btn soft" href="${colab(l.file)}"${OUT}>Open in Colab${icon('out')}${NEWTAB}</a><a href="https://github.com/${O.repo}/blob/main/labs/${l.file}"${OUT}>See it on GitHub</a><span class="mut">About ${hrs(l.min)}</span></div>${notYet(l.file)}</div>`;
  const codeBox = (c, key, k) => `<div class="code" data-code="${key}" data-k="${k}"><div class="prose">${md(c.task)}</div>
    <div class="field"><label for="c-${key}">Your code</label><textarea class="codein" id="c-${key}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="k-${key}">${esc(S.code[key] || c.start)}</textarea><p class="help keys" id="k-${key}">${KEYS}</p></div>
    <div class="row">${NOPY ? '' : `<button type="button" class="btn soft" data-do="run">${icon('play')}Run and check</button><button type="button" class="btn" data-do="stop" hidden>${icon('stop')}Stop the run</button>`}<button type="button" class="btn quiet" data-do="show">Show the answer</button><button type="button" class="btn quiet" data-do="reset">Start over</button><button type="button" class="btn quiet" data-do="mine"${own.has(key) ? '' : ' hidden'}>${icon('undo')}Back to my code</button></div>
    <p class="help status" role="status">${NOPY ? 'Python can’t run inside Claude. On your own site this box runs and checks your code. Here, write your version and compare it with the answer.' : ''}</p><div class="out"></div><ul class="checks"></ul></div>`;
  function wireCode(box, get, onPass) {
    $$('.code', box).forEach((el) => {
      const ta = $('textarea', el), key = el.dataset.code, c = get(+el.dataset.k), st = $('.status', el), out = $('.out', el), ch = $('.checks', el), b = (d) => $(`[data-do=${d}]`, el), run = b('run'), stop = b('stop');
      let leave = false;
      const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 4, 620) + 'px'; }; fit();
      const put = (text, words = '') => { ta.value = text; if (text === c.start) delete S.code[key]; else S.code[key] = text; save(); fit(); out.textContent = ''; ch.innerHTML = ''; b('mine').hidden = !own.has(key); if (!NOPY || words) st.textContent = words; };
      const busy = (on) => { run.setAttribute('aria-busy', on); stop.hidden = !on; ['show', 'reset'].forEach((d) => { b(d).hidden = on; }); b('mine').hidden = on || !own.has(key); };
      ta.addEventListener('input', () => { S.code[key] = ta.value; save(); fit(); leave = false; });
      ta.addEventListener('blur', () => { leave = false; });
      ta.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') leave = true;
        else if (e.key === 'Tab' && !e.shiftKey && !leave) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
        else if (e.key === 'Enter') {
          const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(), pad = l.match(/^ */)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : '');
          if (e.ctrlKey || e.metaKey) { e.preventDefault(); if (run) run.click(); } else if (pad) { e.preventDefault(); ta.setRangeText('\n' + pad, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
        }
      });
      el.addEventListener('click', async (e) => {
        const t = e.target.closest('[data-do]'), d = t && t.dataset.do; if (!d) return;
        if (d === 'reset') { own.keep(key, ta.value, [c.start, c.answer]); put(c.start, own.has(key) ? 'Back to the starting code. Yours is kept.' : 'Back to the starting code.'); }
        if (d === 'show') { own.keep(key, ta.value, [c.start, c.answer]); put(c.answer, (NOPY ? 'This is one good answer.' : 'This is one good answer. Read it, then run it.') + (own.has(key) ? ' Your code is kept.' : '')); }
        if (d === 'mine') { const back = own.back(key); own.keep(key, ta.value, [c.start, c.answer]); put(back, 'Your code is back.'); ta.focus(); }
        if (d === 'stop') { window.stopPy(); run.focus(); }
        if (d === 'run' && run.getAttribute('aria-busy') !== 'true') {
          busy(true); out.textContent = ''; out.classList.remove('bad'); ch.innerHTML = '';
          const r = await window.runPy(ta.value, c.check, c.pk, (s) => { st.textContent = s; }), res = r.res || [], good = res.filter((x) => x[0]).length;
          busy(false); out.textContent = (r.out || '') + (r.err || ''); out.classList.toggle('bad', !!r.err);
          ch.innerHTML = res.map(([ok, m]) => `<li class="${ok ? '' : 'no'}">${icon(ok ? 'check' : 'x')}<span>${vh(ok ? 'Passed: ' : 'Not yet: ')}${esc(m)}</span></li>`).join('');
          const all = res.length > 0 && good === res.length; st.textContent = r.err ? 'It stopped with an error.' : all ? 'All checks pass.' : res.length ? `${good} of ${many(res.length, 'check')} pass${good === 1 ? 'es' : ''}.` : '';
          boxes(el); if (all && onPass) onPass();
        }
      });
    });
  }

  /* ---------- the route map, drawn twice: stages across for a mouse, stops below each other for a finger ---------- */
  const keys = O.branches.map((b) => b[0]);
  const state = (id, nx) => (isDone(id) ? ['d', 'done'] : id === nx ? ['n', 'next up'] : ['', '']);
  function mapAcross(nx) {
    const g = [], cell = (col, row, cls, h) => `<div class="cell ${cls}" style="grid-area:${row}/${col}">${h}</div>`;
    O.stages.forEach((s) => g.push(`<a class="st" style="grid-area:1/${s.n + 2}" href="#stage-${s.n}"><b>${s.n}</b>${esc(s.short)}</a>`));
    O.branches.forEach(([k, n, f], i) => {
      g.push(`<div class="br" style="grid-area:${i + 2}/1">${n}</div><div class="ln" data-fam="${f}" style="grid-area:${i + 2}/2/auto/-1"></div>`);
      O.stages.forEach((s) => {
        const ms = s.mods.filter((m) => m[3] === k); if (!ms.length) return;
        g.push(cell(s.n + 2, i + 2, s.n === 0 ? 'first' : s.n === 9 ? 'last' : s.project ? '' : 'free', ms.map((m) => { const [cls, say] = state(m[0], nx), t = `${m[0]} ${esc(m[1])}`; return `<a class="pt ${cls}" data-fam="${f}" href="${slug(m[0])}" data-tip="${t}|${hrs(mins(MODS[m[0]]))}${say ? ', ' + say : ''}" aria-label="${t}${say ? ', ' + say : ''}"><span class="st-dot"></span></a>`; }).join('')));
      });
    });
    O.stages.forEach((s) => { if (!s.project || s.project === 'C') return; const r = PROJ[s.project].br.map((b) => keys.indexOf(b)), t = `Project ${s.project}: ${inPlace(s.project) ? esc(inPlace(s.project).title) : 'pick a stream to see it'}`, [cls, say] = state('P' + s.project, nx), more = say ? ', ' + say : ''; g.push(`<a class="cap ${cls}" style="grid-area:${Math.min(...r) + 2}/${s.n + 2}/${Math.max(...r) + 3}/auto" href="${slug('P' + s.project)}" data-tip="${t}|${PROJ[s.project].h} h${more}" aria-label="${t}${more}">P${s.project}</a>`); });
    const tall = (id, cls, col, href, t) => { const [c, say] = id ? state(id, nx) : ['', '']; return `<a class="cap t ${cls} ${c}" style="grid-area:2/${col}/-1/auto" href="${href}"${say ? ` aria-label="${t}, ${say}"` : ''}><span>${t}</span></a>`; };
    g.push('<div class="br" style="grid-area:1/1"></div>' + tall('0.1', 'from', 2, '#placement', 'Placement check') + tall('', 'dash', 10, '#directions', 'Pick a direction') + tall('C', '', 11, '#capstone', 'Capstone'));
    return `<div class="map">${g.join('')}</div>`;
  }
  function mapDown(nx) {
    const row = (href, cls, mark, title, sub, end = '', fam = '') => `<li><a class="${cls}" href="${href}"${fam ? ` data-fam="${fam}"` : ''}>${mark}<span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end}</a></li>`;
    const cap = (a, b, t = '') => `<span class="st-cap" aria-hidden="true" style="--a:${a};--b:${b}">${t}</span>`, end = (id, t) => (isDone(id) ? `<span class="ok">${icon('check')}${vh('Done')}</span>` : id === nx ? '<span class="chip">Next up</span>' : `<span class="mut num">${t}</span>`);
    return `<ol class="vmap">${O.stages.map((s) => row('#stage-' + s.n, 'stage', '<span></span>', `Stage ${s.n}, ${esc(s.short)}`, '', `<span class="mut num">${hrs(stageMin(s))}</span>`)
      + (s.n === 8 ? row('#directions', 'dash', cap(0, 8), 'Pick a direction', '5 to choose from') : '')
      + s.mods.map(([id, title, , br]) => (id === '0.1' ? row('#placement', state(id)[0], cap(0, 8), 'Placement check', 'Skip what you already know', end(id, '1\u00a0h')) : row(slug(id), state(id, nx)[0], `<span class="st-dot" style="--n:${keys.indexOf(br)}"></span>`, `${id} ${esc(title)}`, BR[br].n, end(id, hrs(mins(MODS[id]))), BR[br].f))).join('')
      + (s.project ? (() => { const p = inPlace(s.project) || { ...PROJ[s.project], title: '', out: NOSTREAM }, id = s.project === 'C' ? 'C' : 'P' + s.project, r = p.br.map((b) => keys.indexOf(b)); return row(slug(id), state(id, nx)[0], cap(Math.min(...r), Math.max(...r), id === 'C' ? '' : id), id === 'C' ? esc(p.title) : `Project ${s.project}${p.title ? ': ' + esc(p.title) : ''}`, esc(p.out), end(id, p.h + '\u00a0h')); })() : '')).join('')}</ol>`;
  }
  const UNKEPT = KEEPS ? '' : W(`<p class="say unkept"><b>Your progress won’t be kept.</b> This browser blocks storage for this page, so it lasts until you close the tab. Save a backup under <a href="#my-settings">Settings</a> to keep it.</p>`);
  const KEYROW = '<ul class="key" data-fam="indigo"><li><i class="st-dot d"></i>Done</li><li><i class="st-dot n"></i>Next up</li><li><i class="st-dot"></i>Ahead</li><li><i class="st-cap">P</i>Project, joining the branches it uses</li></ul>';

  /* ---------- pages ---------- */
  const P = {};

  /* the steps a lesson has, and how long each takes. A few lessons have no video or figure. */
  const stepTimes = (m) => ({ try: m.try && '5 min', idea: readMin(m) + ' min', watch: m.watch.length && hrs(watchMin(m)), play: m.play && '15 min', build: buildMin(m) && hrs(buildMin(m)), quiz: m.quiz.length && m.quiz.length * 3 + ' min', back: m.back && '10 min' });
  const stepsOf = (m) => { const have = stepTimes(m); return STEPS.filter(([k]) => have[k]); };
  /* what the next small piece is called, and its minutes: one video, one exercise */
  const pieces = { try: () => ['Answer one question', '5 min'], play: () => ['Guess, then find out', '15 min'], idea: (m) => ['Read the idea', readMin(m) + ' min'], watch: (m) => ['Watch one video', m.watch[0].min + ' min'], build: (m) => (m.code.length ? ['Do one exercise', '30 min'] : m.sql ? ['Do a few SQL questions', '30 min'] : [m.lab.length ? 'Start the notebook' : 'Start building', '30 min']), quiz: (m) => ['Check yourself', m.quiz.length * 3 + ' min'], back: () => ['Explain it back', '10 min'] };
  const stepAt = (id, k) => `${slug(id)}-${k}`, youCan = (m) => m.can[0].toLowerCase() + m.can.slice(1);
  const lessons = (n) => many(n, 'lesson');

  /* one question from last time: one that's due, or one you haven't missed from the lesson you were in last. Once a day. */
  function warmUp() {
    if (S.warm === dayKey() || !Object.keys(S.log).some((d) => d !== dayKey())) return null;
    const d = due(); if (d.length) return findQ(d[0]);
    const was = [S.last, ...order().slice().reverse()].find((id) => MODS[id] && (S.mods[id] || { s: {} }).s.quiz); if (!was) return null;
    const ok = MODS[was].quiz.filter((q) => !(S.q[q.id] || {}).due); return ok.length ? ok[new Date().getDate() % ok.length] : null;
  }
  P.route = () => {
    const nx = nextUp(), fresh = !Object.keys(S.mods).length, isP = nx && /^P|^C/.test(nx), m = nx && !isP ? MODS[nx] : null, n = isP ? nx.replace('P', '') : '', p = isP ? inPlace(n) || { ...PROJ[n], title: 'Pick a stream', out: `Project ${n} comes next, and it depends on what you’d like to work on`, none: true } : null, st = m ? (S.mods[nx] || { s: {} }).s : {}, steps = m ? stepsOf(m) : [], k = steps.findIndex(([s]) => !st[s]), done7 = steps.filter(([s]) => st[s]).length, d = due().length;
    const all = Object.keys(MODS).length, finished = Object.values(MODS).filter((x) => isDone(x.id)), done = finished.length, can = finished.filter((x) => x.idea).sort((a, b) => S.mods[b.id].done - S.mods[a.id].done)[0], warm = warmUp(), piece = m && k >= 0 ? pieces[steps[k][0]](m) : null;
    return [`${UNKEPT}<section class="hero"${m ? ` data-fam="${BR[m.br].f}"` : ''}><div class="w"><div class="split"><div class="stack">
      <p class="up"><span>${!nx ? 'All done' : fresh ? 'Start here' : done7 ? 'Where you stopped' : 'Next up'}${m ? `, lesson ${nx}` : ''}</span>${m ? fam(m.br) : ''}</p>${p ? `<ul class="fams">${p.br.map((b) => `<li>${fam(b)}</li>`).join('')}</ul>` : ''}
      <h1 tabindex="-1">${!nx ? 'You finished the whole route' : esc((m || p).title)}</h1>
      <p class="lead">${!nx ? 'Keep the reviews going, and send someone the link.' : m ? `After this you can ${esc(youCan(m))}.` : esc(p.out) + '.'}</p>
      ${m ? `<div class="seg" role="img" aria-label="${done7} of ${steps.length} steps done">${steps.map(([s], i) => `<i class="${st[s] ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div>` : ''}
      <div class="row far">${nx ? `<a class="btn main" href="${m && k >= 0 ? stepAt(nx, steps[k][0]) : slug(nx)}">${m && k < 0 ? 'Finish this lesson' : m ? `${piece[0]}, ${piece[1]}` : p.none ? 'See the three streams' : 'Open the project'}</a>` : ''}${fresh ? '<a class="plain" href="#placement">Know some of it? Find out what to skip</a>' : ''}</div>
      ${m ? `<p class="sm">Stop after any step. Your place is kept. The whole lesson takes about ${hrs(mins(m))}.</p>` : ''}</div>
      <ul class="side">${d ? `<li><b>${many(d, 'question is', 'questions are')} back</b><a href="#review">Review ${d === 1 ? 'it' : 'them'}, about ${d} min</a></li>` : ''}
      <li><b>${done} of ${lessons(all)}</b><span class="bar"><i style="width:${100 * done / all}%"></i></span>${can ? `<p class="sm">You can already ${esc(youCan(can))}. <a href="#progress">See all</a></p>` : ''}</li>
      ${fresh ? '<li><b>New here?</b><a href="#start">What this course covers, and why</a></li>' : ''}${d || can ? '' : '<li><b>No deadline</b><p class="sm">Go at your own pace. Questions you miss come back after 1, 7 and 30 days.</p></li>'}</ul></div>
      ${warm ? `<section class="warm" aria-labelledby="warmh"><div class="sechead2"><h2 class="h3" id="warmh">Warm up with one from ${esc(warm.id.split('/')[0].replace(/^\w+:/, ''))}</h2><button type="button" class="btn quiet" id="nowarm">Not today</button></div>${question(warm)}</section>` : ''}</div></section>
      ${W(`<section class="sec"><div class="sechead"><h2>The whole route</h2>${KEYROW}</div><a class="skip" href="#route-projects" data-hop="route-projects">Skip the map</a>${segs('path', 'Order of the lessons', [['full', 'Full route'], ['ml', 'Machine learning first']], S.path)}<div class="scroll" data-label="Route map">${mapAcross(nx)}</div>${mapDown(nx)}</section>
      <section class="sec"><div class="sechead"><h2 id="route-projects" tabindex="-1">Projects</h2>${stream() ? `<span class="mut">${stream().name}. <a href="#streams">Change stream</a></span>` : ''}</div>${stream() ? projRows() : streamRows()}</section>`)}`,
    (root) => {
      const box = $('.scroll', root), n = $('.map .n', root), a = n && n.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a && a.width && a.right > b.right - 56) box.scrollLeft = a.left - b.left - b.width / 2; // a map wider than the window opens at your stop
      $$('[name=path]', root).forEach((r) => r.addEventListener('change', () => { S.path = r.value; save(); refresh(`[name=path][value=${r.value}]`); }));
      const w = $('.warm', root); if (w) { wireQ(w, (q, right) => { S.warm = dayKey(); record(q, right); }); $('#nowarm', w).addEventListener('click', () => { S.warm = dayKey(); save(); w.remove(); $('h1', root).focus({ preventScroll: true }); }); }
    }];
  };
  const streamRows = () => `<p class="mut">You do six and a capstone. The first five follow a stream you pick once. Which of these would you like to work on?</p><ul class="rows links">${O.streams.map(([id, name, say]) => `<li><a href="#streams-${id}"><span><b>${name}</b><small>${say}</small></span>${icon('right')}</a></li>`).join('')}</ul>`;
  const projRows = () => `<div class="projhead" aria-hidden="true"><span>Project</span><span>The data</span><span>You make</span><span>When</span></div><ul class="rows proj">${[...'123456C'].map(inPlace).map((p) => {
    const r = S.proj[p.id] || {}, n = Object.values(r.t || {}).filter(Boolean).length, id = p.id === 'C' ? 'C' : 'P' + p.at;
    return `<li><a href="${slug(id)}" aria-labelledby="pr-${p.id}" aria-describedby="pd-${p.id}"><b id="pr-${p.id}">${p.id === 'C' ? '' : id + '&ensp;'}${esc(p.title)}<span class="mini" aria-hidden="true">${p.br.map((b) => stop(b)).join('')}</span></b><span><span class="cap1">The data</span>${esc(p.data)}</span><span id="pd-${p.id}"><span class="cap1">You make</span>${esc(p.out)}</span><span>${r.done ? DONE : n ? `<span class="chip">${many(n, 'task')} ticked</span>` : `<span class="mut">After stage ${p.stage.n === 9 ? 8 : p.stage.n}, ${p.h}\u00a0h</span>`}</span></a></li>`;
  }).join('')}</ul>`;

  P.start = () => {
    const F = { code: ['Will it run again, on someone else’s machine?', '601', 'testing and packaging', '511, 512, 521–524', 'Programming, software development'], stats: ['Is this pattern real, and how sure are we?', '602, 603, 606', 'Bayesian methods', '551–553, 561, 562', 'Outside its scope'], cause: ['Did this cause that? What comes next?', 'Experiments in 603', 'causal inference, forecasting', '554, 574', 'Outside its scope'], viz: ['What should we do, and will they believe it?', '601, 605', '', '531, 532, 542', 'Analysis and presentation'], eng: ['How does the data get here, and will it be here tomorrow?', '604, 608', '', '513, 525', 'Big data systems, data management'], ml: ['What will happen with the next one?', '607', '', '563, 571, 573', 'Machine learning, data mining'], ai: ['Can it read, see or write?', 'Deep learning in 607', 'language models', '572, 575', 'Artificial intelligence'], use: ['Is it still working next month?', '', 'launching and watching models', 'Parts of 522, 524, 525', 'Not its own area'], ethics: ['Should we be doing this at all?', 'Inside 604 and 608', '', '541', 'Privacy and security, professionalism'] };
    const H = byBranch(), top = Math.max(...Object.values(H).map((x) => x.t)), gaps = O.stages.flatMap((s) => s.mods).filter((m) => m[4] === 'gap');
    const fills = [['Cause and effect', ['3.3']], ['Forecasting', ['3.4']], ['Bayesian thinking', ['3.5']], ['Language models and agents', ['6.3', '6.4', '6.5']], ['Testing, launching and watching models', ['7.1', '7.2']]];
    return [W(`${head('What data science is made of', `${O.branches.length} branches, checked against Calgary’s MDSA, UBC’s Master of Data Science and the ACM’s curriculum report. The bars show how much of this course each one gets.`)}
      <div class="scroll"><table class="words stops"><thead><tr><th scope="col">Branch</th><th scope="col">The question it answers</th><th scope="col">Calgary, DATA</th><th scope="col">UBC, DSCI</th><th scope="col">ACM report</th><th scope="col">This course</th></tr></thead><tbody>${O.branches.map(([k, n, f]) => { const [q, cal, gap, ubc, acm] = F[k]; return `<tr data-fam="${f}"><th scope="row">${stop(k)}${n}</th><td>${q}</td><td data-l="Calgary">${cal}${gap ? `${cal ? '<br>' : ''}<span class="nn">Not named: ${gap}</span>` : ''}</td><td data-l="UBC">${ubc.replace(/–/g, '\u2060–\u2060')}</td><td data-l="ACM">${acm}</td><td><span class="share"><i style="width:${Math.round(84 * H[k].t / top)}px"></i><b>${Math.round(H[k].t / 60)} h</b></span></td></tr>`; }).join('')}</tbody></table></div>
      <div class="split even sec"><section class="gapbox"><h2>${fills.length} gaps this course fills</h2><p>None of these is named in Calgary’s course descriptions. UBC teaches them, job ads ask for them, or both. They get ${gaps.length} lessons here.</p><ul>${fills.map(([t, ids]) => `<li><span class="dotted">${stop(MODS[ids[0]].br)}${t}</span><span>${ids.map((i) => `<a href="${slug(i)}">${i}</a>`).join('')}</span></li>`).join('')}</ul></section>
      <section class="stack"><h2>How to use this</h2><p>Every lesson has the same 7 steps: try a question, play with a figure, read the idea, watch, build something, check yourself, explain it back. You see one at a time, and you can skip any of them.</p><p>Know a stage already? Take its placement check and it’s marked done. In a hurry for one topic? Every page is open.</p><p>The projects come in three streams: energy and climate, city and maps, or health. You <a href="#streams">pick one</a> and get only its projects.</p><div class="row far"><a class="btn main" href="#route">Start with the first lesson</a><a href="#placement">Take the placement check</a></div></section></div>
      <p class="sm sec">Read for this page: <a href="https://ucalgary.ca/pubs/calendar/grad/archives/2023/data-science.html"${OUT}>Calgary’s course descriptions</a> (2023–24 calendar; 607 and 608 match the current one), <a href="https://github.com/UBC-MDS/public"${OUT}>UBC’s course list</a>, <a href="https://www.acm.org/binaries/content/assets/education/curricula-recommendations/dstf_ccdsc2021.pdf"${OUT}>the ACM’s 2021 report</a>, and 2026 job-ad studies from <a href="https://365datascience.com/career-advice/data-scientist-job-market/"${OUT}>365 Data Science</a> and <a href="https://www.kdnuggets.com/what-senior-data-science-job-postings-actually-ask-for-in-2026"${OUT}>KDnuggets</a>. Hours come from the lessons: video lengths plus time to practise.</p>`)];
  };

  P.syllabus = () => {
    const up = nextUp();
    const tested = (s) => s.n > 0 && s.n < 8 && s.mods.some((m) => (C.mods[m[0]] || {}).quiz?.length);
    const builds = (m, id) => esc(m.lab?.[0]?.t || m.todo?.t || (m.sql ? `${C.sql.length} queries, checked in the page` : m.code?.[0] ? 'Code you check in the page' : id === '0.1' ? 'A list of what you can skip' : ''));
    return [W(`${head('Lessons', `${O.stages.length} stages, ${Object.keys(MODS).length} lessons, 1 direction of your choice, 6 projects and a capstone. About ${Math.round(total() / 60)} hours if you do all of it, at whatever pace suits you.`)}
      <nav aria-label="Stages on this page"><ul class="contents">${O.stages.map((s) => `<li><a href="#stage-${s.n}"><b>${s.n}</b><span>${esc(s.short)}</span></a></li>`).join('')}</ul></nav>
      ${O.stages.map((s) => `<section class="sec" id="st-${s.n}" aria-labelledby="sth-${s.n}"><div class="sechead"><h2 id="sth-${s.n}" tabindex="-1">${s.n}&ensp;${esc(s.name)}</h2><span class="h3 num">${hrs(stageMin(s))}</span><p class="mut aim">${esc(s.aim)}${tested(s) ? ` <a href="#placement-${s.n}">Take the placement check for stage ${s.n}</a>` : ''}</p></div>
        ${s.n === 8 ? dirCards('h3') : `<div class="scroll"><table class="stk syl stops"><thead><tr><th scope="col">Lesson</th><th scope="col">After this you can</th><th scope="col">You build</th><th scope="col">Time</th></tr></thead><tbody>${s.mods.map(([id]) => { const m = MODS[id]; return `<tr${BR[m.br] ? ` data-fam="${BR[m.br].f}"` : ''}><th scope="row"><i class="st-dot ${state(id, up)[0]}"></i><a href="${slug(id)}">${id}&ensp;${esc(m.title)}</a><span class="under">${isDone(id) ? DONE : ''}${chip(m)}</span></th><td>${esc(m.can)}</td><td data-l="You build">${builds(m, id)}</td><td class="num" data-l="Time">${hrs(mins(m))}</td></tr>`; }).join('')}</tbody></table></div>`}
        ${s.project ? `<a class="lab" href="${slug(s.project === 'C' ? 'C' : 'P' + s.project)}"><span class="sechead2"><b class="h3">${s.project === 'C' ? '' : 'Project ' + s.project}${inPlace(s.project) ? (s.project === 'C' ? '' : ': ') + esc(inPlace(s.project).title) : ''}</b><span class="h3 num">${PROJ[s.project].h} h</span></span><span>${inPlace(s.project) ? esc(inPlace(s.project).out) : NOSTREAM}. <span class="mut">${esc(PROJ[s.project].help)}.</span></span></a>` : ''}</section>`).join('')}`)];
  };
  /* The direction that goes with your stream comes first. The others wait behind one click. */
  const dirCards = (h = 'h2') => {
    const card = (d, mine) => `<a class="card" href="#d-${d.id}"><${h} class="h3">${esc(d.title)}</${h}><p>${esc(d.covers)}</p>${S.mods['d:' + d.id]?.done ? DONE : `<span class="chip">${mine ? 'Goes with ' + stream().name : esc(d.match)}</span>`}</a>`, all = Object.values(C.dirs), cards = (l, mine) => `<div class="cards">${l.map((d) => card(d, mine)).join('')}</div>`;
    if (!stream()) return cards(all); const first = C.dirs[stream().dir], rest = all.filter((d) => d !== first); return `${cards([first], true)}<details class="others"${rest.some((d) => S.mods['d:' + d.id]?.done) ? ' open' : ''}><summary>${icon('down')}See the other ${rest.length} directions</summary>${cards(rest)}</details>`;
  };

  /* A lesson shows one step at a time, or all of them on one page. Both draw the same steps, so nothing is lost when you switch. */
  const wireGuess = (root, id, p, onDone) => { const b = $('[data-guess]', root); if (b) window.GUESS.wire(b, p, { done: !!(S.mods[id] || { s: {} }).s.play, kept: S.guess[id], onGuess: (g) => { if (g.skip) delete S.guess[id]; else S.guess[id] = { t: g.t, ok: g.ok ? 1 : 0, head: g.head, reply: g.reply }; S.last = id; save(); }, onDone }); };
  P.module = (id, want) => {
    const m = MODS[id], where = crumbs(['Lessons', '#syllabus'], [`Stage ${m.stage.n}: ${esc(m.stage.name)}`, '#stage-' + m.stage.n], [id]);
    if (!m.idea) return [W(head(esc(m.title), 'This lesson didn’t load. Check your connection, then reload the page. Your progress is safe.', { crumbs: where }) + '<button type="button" class="btn main" id="again">Reload the page</button>'), (root) => $('#again', root).addEventListener('click', () => location.reload())];
    const st = M(id).s, b = buildMin(m), one = S.view !== 'page';
    const have = stepTimes(m), steps = stepsOf(m), nx = after(id), pv = before(id), start = (steps.find(([k]) => k === want) || steps.find(([k]) => !st[k]) || steps[0])[0];
    const sec = (k, inner) => { const n = steps.findIndex((s) => s[0] === k); if (n < 0) return ''; const name = steps[n][1]; return `<section class="step" id="s-${k}" aria-labelledby="h-${k}"${one && k !== start ? ' hidden' : ''}><header><h2 id="h-${k}" tabindex="-1">${one ? '' : n + 1 + '&ensp;'}${name}</h2>${one ? `<span class="mut sm">Step ${n + 1} of ${steps.length}, ${have[k]}</span>` : `<label class="tick"><input type="checkbox" data-tick="${k}"${st[k] ? ' checked' : ''}><span>Done${vh(': ' + name)}</span></label>`}</header>${inner}</section>`; };
    const first = m.watch.length > 1 ? `<p class="sm">Start with one. The others say it in another way or go further.</p>` : '';
    return [`<div class="w${one ? ' oneup' : ''}" data-fam="${BR[m.br].f}">${head(esc(m.title), one ? '' : `${esc(m.can)}. ${hrs(mins(m))}.`, { crumbs: where, extra: one ? `<p class="sm">After this you can ${esc(youCan(m))}.</p>` : `<div class="row far" id="tags">${fam(m.br)}${isDone(id) ? DONE : ''}${chip(m)}</div>` })}
      <div class="lesson"><nav class="steps" aria-label="Steps in this lesson"><ol>${steps.map(([k, n], i) => `<li data-st="${k}" class="${st[k] ? 'd' : ''}"><a href="${stepAt(id, k)}" data-jump="${k}"><i aria-hidden="true"><span>${i + 1}</span>${icon('check')}</i><span class="lbl"><span class="nm">${n}</span><span class="vh">${st[k] ? ', done' : ''}</span><small>${have[k]}</small></span></a></li>`).join('')}</ol></nav><div>
      ${m.try ? sec('try', `<div class="stack" data-try role="group" aria-labelledby="tryq"><p class="ask" id="tryq">${inline(m.try.q)}</p>${options(m.try.a)}<div class="says" role="status"></div></div>`) : ''}
      ${m.play ? sec('play', window.GUESS.box(m.play)) : ''}
      ${sec('idea', `<div class="prose">${md(m.idea)}</div>`)}
      ${m.watch.length ? sec('watch', first + vids(m.watch) + reads(m.read)) : ''}
      ${b ? sec('build', `<div class="many">${m.code.map((c, i) => codeBox(c, id + '#' + i, i)).join('')}${m.sql ? '<div class="sqlbox" id="sqlbox"></div>' : ''}${m.todo ? `<div class="lab"><h3>${inline(m.todo.t)}</h3><div class="prose">${md(m.todo.body)}</div></div>` : ''}${m.lab.map(labBox).join('')}</div>`) : ''}
      ${m.quiz.length ? sec('quiz', `<p class="sm">The ones you miss come back after 1, 7 and 30 days.</p>${m.quiz.map((q, i) => question(q, i + 1)).join('')}<div id="score" role="status"></div>`) : ''}
      ${m.back ? sec('back', `<div class="stack wide-s"><label class="ask" for="note">${inline(m.back.q)}</label><textarea class="txt" id="note" aria-describedby="noteh">${esc(S.notes[id] || '')}</textarea><p class="help" id="noteh">Write it the way you’d say it. It saves as you type, in this browser only.</p><button type="button" class="btn quiet flush" id="sample" aria-expanded="false" aria-controls="sampletext">Show a sample answer</button><div class="say" id="sampletext" hidden>${inline(m.back.s)}</div></div>`) : ''}
      ${m.more ? `<section class="prose step more"${one && start !== steps[steps.length - 1][0] ? ' hidden' : ''}><h2 class="h3">Going further</h2>${md(m.more)}</section>` : ''}
      <div class="end" id="end">${one ? '' : `<button type="button" class="btn ${isDone(id) ? '' : 'main'}" id="fin">${isDone(id) ? 'Mark as not done' : 'Finish this lesson'}</button>${nx ? `<a href="${slug(nx)}">Next: ${esc(nameOf(nx))}</a>` : ''}${pv && pv !== nx ? `<a class="mut" href="${slug(pv)}">Previous: ${esc(nameOf(pv))}</a>` : ''}`}</div>
      <p class="sm viewas"><button type="button" class="link" id="view">${one ? 'Show all steps on one page' : 'Show one step at a time'}</button></p></div></div></div>`,
    (root) => {
      let at = start; const done = () => { const x = M(id); x.done = Date.now(); S.last = id; count(); save(); location.hash = stepAt(id, 'end'); };
      if (one) {
        /* The button under a step. Steps that check themselves offer to move on once they're done, the others are done when you say so. */
        const own = { try: 1, play: 1, quiz: 1 }, foot = () => {
          const i = steps.findIndex(([k]) => k === at), to = steps[i + 1], was = steps[i - 1], ok = !!st[at] || M(id).s[at], says = to ? `${to[1]}, ${have[to[0]]}` : '';
          const e = $('#end', root), had = e.contains(document.activeElement) && document.activeElement.id; e.innerHTML = `${ok || !own[at] ? `<button type="button" class="btn main" id="on">${to ? `${ok || at === 'idea' ? 'Next' : 'Done. Next'}: ${says}` : isDone(id) ? 'See what you can do now' : 'Finish this lesson'}</button>` : ''}${ok || at === 'idea' || !to ? '' : `<button type="button" class="link" id="skip">Skip to “${to[1]}”</button>`}${was ? `<a class="mut" href="${stepAt(id, was[0])}">Back to “${was[1]}”</a>` : ''}`;
          const move = () => { if (to) location.hash = stepAt(id, to[0]); else done(); };
          if ($('#on', e)) $('#on', e).addEventListener('click', () => { if (!ok && at !== 'back') tick(id, at); move(); }); /* explaining it back counts when something is written */ if ($('#skip', e)) $('#skip', e).addEventListener('click', move); if (had && $('#' + had, e)) $('#' + had, e).focus({ preventScroll: true });
        };
        const show = (k) => { at = steps.some(([x]) => x === k) ? k : at; $$('.step[id]', root).forEach((x) => { x.hidden = x.id !== 's-' + at; }); const more = $('.more', root); if (more) more.hidden = at !== steps[steps.length - 1][0]; $$('.steps a', root).forEach((a) => (a.dataset.jump === at ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))); if (window.stopPy) window.stopPy(); closeTerm(); foot(); boxes(root); document.title = `${steps.find(([x]) => x === at)[1]} · ${m.title} · ${SITE}`; };
        stepped = { id, foot, show }; show(at); if (!want) setState({}, stepAt(id, at));
      } else $('#fin', root).addEventListener('click', () => { const x = M(id); if (!x.done) return done(); x.done = 0; save(); refresh('#fin'); toast(`${id} is marked as not done`, 'Undo', () => { M(id).done = Date.now(); save(); back(slug(id)); }); });
      $('#view', root).addEventListener('click', () => { S.view = one ? 'page' : 'step'; save(); refresh('#view'); toast(one ? 'All steps are on one page now' : 'One step at a time now', 'Undo', () => { S.view = one ? 'step' : 'page'; save(); refresh(); }); });
      const T = $('[data-try]', root); if (T) T.addEventListener('click', (e) => { const o = e.target.closest('.opt'); if (!o || o.getAttribute('aria-disabled')) return; const i = +o.dataset.i; reveal(T, m.try.a, i); $('.says', T).innerHTML = `<p class="say ${m.try.a[i].ok ? 'right' : 'wrong'}">${inline(m.try.a[i].f)}</p>`; math(T); tick(id, 'try'); });
      $$('[data-tick]', root).forEach((c) => c.addEventListener('change', () => tick(id, c.dataset.tick, c.checked)));
      wireVids(root); if (m.play) wireGuess(root, id, m.play, () => tick(id, 'play'));
      wireCode(root, (k) => m.code[k], () => { if (!m.lab.length && !m.sql) tick(id, 'build'); }); if (m.sql) sqlDrill($('#sqlbox', root), () => tick(id, 'build'));
      let n = 0, good = 0; const quiz = $('#s-quiz', root); if (quiz) wireQ(quiz, (q, right) => { record(q, right); n++; good += right; if (n === m.quiz.length) { const miss = n - good; M(id).quiz = [good, n]; $('#score', root).innerHTML = `<p class="say"><b>${good} of ${n} right.</b> ${miss ? `The ${miss === 1 ? 'one' : miss} you missed will be back tomorrow.` : 'Nothing to repeat.'}</p>`; tick(id, 'quiz'); save(); } });
      const note = $('#note', root); if (note) { note.addEventListener('input', () => { S.notes[id] = note.value; save(); if (note.value.trim().length > 60) tick(id, 'back'); }); toggles($('#sample', root), $('#sampletext', root), 'Show a sample answer', 'Hide the sample answer'); }
    }];
  };
  /* The end of a lesson: what you can do now, what's open, and what comes next. */
  P.finish = (id) => {
    const m = MODS[id]; if (!isDone(id) || !m.idea) return P.module(id); const x = M(id), steps = stepsOf(m), open = steps.filter(([k]) => !x.s[k]), nx = after(id), nm = nx && MODS[nx], in5 = m.stage.mods.map((y) => y[0]).filter((y) => y !== '0.1'), nd = in5.filter(isDone).length, [good, n] = x.quiz || [], miss = n - good, g = S.guess[id];
    const facts = [n ? `<b>${good} of ${n} right.</b> ${miss ? `The ${miss === 1 ? 'one' : miss} you missed ${miss === 1 ? 'comes' : 'come'} back tomorrow.` : 'Nothing to repeat.'}` : '', g && !g.ok ? `<b>Your first guess was off.</b> That’s useful: people remember what surprised them.` : g ? '<b>Your guess was right</b> before you’d read a word about it.' : '', open.length ? `<b>Still open:</b> ${open.map(([k, t]) => `<a href="${stepAt(id, k)}">${t.toLowerCase()}</a>`).join(', ')}. You can come back any time.` : ''].filter(Boolean);
    return [`<div class="w" data-fam="${BR[m.br].f}">${head(`You can now ${esc(youCan(m))}`, '', { up: `<span>${id} ${esc(m.title)} is done</span>${fam(m.br)}` })}<div class="stack">${facts.length ? `<ul class="facts">${facts.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
      <div class="seg" role="img" aria-label="Stage ${m.stage.n}: ${nd} of ${in5.length} lessons done">${in5.map((y) => `<i class="${isDone(y) ? 'd' : ''}"></i>`).join('')}</div><p class="sm">Stage ${m.stage.n}, ${esc(m.stage.name.toLowerCase())}: ${nd} of ${lessons(in5.length)} done.</p>
      <div class="row far">${nx ? `<a class="btn main" href="${slug(nx)}">Next: ${esc(nm ? nm.title : nameOf(nx))}</a>` : ''}<a href="#route">That’s enough for today</a></div>${nm ? '<p class="sm">It starts with one question, 5 min.</p>' : ''}<p class="sm viewas"><button type="button" class="link" id="undone">Mark this lesson as not done</button></p></div></div>`,
    (root) => $('#undone', root).addEventListener('click', () => { M(id).done = 0; save(); location.hash = slug(id); toast(`${id} is marked as not done`, 'Undo', () => { M(id).done = Date.now(); save(); location.hash = stepAt(id, 'end'); }); })];
  };
  /* after an undo, show where it happened */
  const back = (hash) => { if (find(location.hash).page === hash.slice(1)) refresh('#fin'); else location.hash = hash; };
  /* a button that shows and hides the part it names */
  function toggles(btn, part, show, hide, then) { btn.addEventListener('click', () => { part.hidden = !part.hidden; btn.textContent = part.hidden ? show : hide; btn.setAttribute('aria-expanded', !part.hidden); if (then) then(!part.hidden); }); }

  function sqlDrill(box, onAll) {
    const Q = C.sql, fits = matchMedia('(min-width: 840px)').matches; let k = Math.max(0, Q.findIndex((_, i) => !S.sql[i])), open = fits;
    const solved = () => Q.filter((_, i) => S.sql[i]).length;
    const show = (r, max = 60) => (r.columns.length ? `<div class="scroll res" data-label="Your result"><table><thead><tr>${r.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0, max).map((v) => `<tr>${v.map((x) => `<td>${x === null ? '<i>null</i>' : esc(String(typeof x === 'number' && x % 1 ? +x.toFixed(4) : x))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${r.values.length > max ? `<p class="sm">${r.values.length} rows, first ${max} shown.</p>` : ''}` : '<p class="sm">Your query returned no rows.</p>');
    const norm = (r, ord) => { const v = r.values.map((x) => JSON.stringify(x.map((y) => (typeof y === 'number' ? Math.round(y * 1000) / 1000 : y)))); return JSON.stringify(ord ? v : v.sort()); };
    function draw(focus) {
      const q = Q[k], key = 'sql#' + k;
      box.innerHTML = `<h3>${Q.length} queries on Calgary’s 311 requests</h3><div class="prose"><p>Two tables. <b>requests</b>: id, requested, closed, status, source, dept, service, comm_code. <b>communities</b>: comm_code, name, class, sector, ward, population. Dates are text like 2026-05-01, and <code>closed</code> is empty while a request is open.</p></div>
        <details${open ? ' open' : ''}><summary>${icon('down')}All ${Q.length} questions, ${solved()} solved</summary><div><div class="dots">${Q.map((x, i) => `<button type="button" class="${S.sql[i] ? 'd' : ''}"${i === k ? ' aria-current="true"' : ''} data-k="${i}" aria-label="Question ${i + 1}${S.sql[i] ? ', solved' : ''}">${S.sql[i] ? icon('check') : i + 1}</button>`).join('')}</div></div></details>
        <div class="stack" role="group" aria-labelledby="sqlq"><p class="up" id="sqln">Question ${k + 1} of ${Q.length}: ${esc(q.topic)}</p><p class="ask" id="sqlq" tabindex="-1">${inline(q.q)}</p></div>
        <div class="field"><label for="sqlin">Your query</label><textarea class="codein" id="sqlin" spellcheck="false" autocapitalize="off" aria-describedby="sqlh">${esc(S.code[key] || 'SELECT ')}</textarea><p class="help keys" id="sqlh">${MAC ? '⌘' : 'Ctrl'} and Enter runs it.</p></div>
        <div class="row"><button type="button" class="btn soft" data-a="run">${icon('play')}Run and check</button><button type="button" class="btn quiet" data-a="hint">Show a hint</button><button type="button" class="btn quiet" data-a="show">Show the answer</button><button type="button" class="btn quiet" data-a="mine"${own.has(key) ? '' : ' hidden'}>${icon('undo')}Back to my query</button></div><p class="help status" role="status"></p><div class="res0 stack wide-s" role="status"></div>`;
      const ta = $('textarea', box), st = $('.status', box), res = $('.res0', box), run = $('[data-a=run]', box);
      const put = (text, words) => { ta.value = text; S.code[key] = text; save(); st.innerHTML = words; $('[data-a=mine]', box).hidden = !own.has(key); };
      $('details', box).addEventListener('toggle', (e) => { open = e.target.open; });
      ta.addEventListener('input', () => { S.code[key] = ta.value; save(); });
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); } });
      box.onclick = async (e) => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
        if (b.dataset.k) { k = +b.dataset.k; draw(true); return; }
        if (a === 'hint') st.innerHTML = inline(q.hint);
        if (a === 'show') { own.keep(key, ta.value, ['SELECT', q.sql]); put(q.sql, 'This is one good answer. Read it, then run it.' + (own.has(key) ? ' Your query is kept.' : '')); }
        if (a === 'mine') { const back = own.back(key); own.keep(key, ta.value, ['SELECT', q.sql]); put(back, 'Your query is back.'); ta.focus(); }
        if (a === 'next') { k = Math.min(Q.length - 1, k + 1); draw(true); }
        if (a === 'run' && run.getAttribute('aria-busy') !== 'true') {
          run.setAttribute('aria-busy', 'true'); const slow = setTimeout(() => { st.textContent = 'Loading the practice database …'; }, 1000), off = () => { clearTimeout(slow); run.removeAttribute('aria-busy'); };
          try { await window.openDb(); } catch (err) { off(); st.textContent = ''; res.innerHTML = '<p class="say"><b class="no">The practice database didn’t load.</b> Check your connection, then run it again. Your query is kept.</p>'; return; }
          try {
            const mine = await window.runSql(ta.value), want = await window.runSql(q.sql), cols = mine.columns.length === want.columns.length, same = cols && norm(mine, q.ord) === norm(want, q.ord); off(); st.textContent = '';
            const why = same ? inline(q.why || '') : !cols ? `The answer has ${many(want.columns.length, 'column')}, yours has ${mine.columns.length}.` : mine.values.length !== want.values.length ? `The answer has ${many(want.values.length, 'row')}, yours has ${mine.values.length}.` : 'Same shape, different values' + (q.ord ? ' or order.' : '.');
            if (same && !S.sql[k]) { S.sql[k] = 1; count(); save(); const d = $(`[data-k="${k}"]`, box); if (d) { d.classList.add('d'); d.innerHTML = icon('check'); d.setAttribute('aria-label', `Question ${k + 1}, solved`); } if (solved() === Q.length) onAll(); }
            res.innerHTML = `<p class="say"><b class="${same ? 'ok' : 'no'}">${same ? 'Right.' : 'Not yet.'}</b> ${why}</p>${same && k < Q.length - 1 ? `<button type="button" class="btn" data-a="next">Next question</button>` : ''}${show(mine)}`; boxes(res);
          } catch (err) { off(); st.textContent = ''; res.innerHTML = `<p class="say"><b class="no">SQL error.</b> ${esc(err.message)}</p>`; }
        }
      };
      if (focus) $('#sqlq', box).focus({ preventScroll: true });
    }
    draw();
  }

  /* The one choice about projects. `sel` is the stream shown, `n` the project you were on your way to. */
  P.streams = (sel, n) => {
    const now = stream(), list = O.streams.map(([id]) => id); let at = STREAMS[sel] ? sel : now ? now.id : list[0];
    const main = () => (now && now.id === at ? 'Keep ' : now ? 'Change to ' : 'Choose ') + STREAMS[at].name, titles = () => [...'12345'].map((k) => PROJ[STREAMS[at].has[k]]);
    const show = () => `<h2 class="h3">${STREAMS[at].name}: your projects</h2><ol class="stops6">${titles().map((p) => `<li><b>${esc(p.title)}</b><small>${esc(p.data)}</small></li>`).join('')}<li><b>${esc(PROJ[6].title)}</b><small>The same in every stream</small></li></ol><p class="sm">Then the capstone: a question of your own.</p>`;
    return [W(`${head(now ? 'Change stream' : 'Pick a stream', `${n ? `Project ${n} comes next. ` : ''}Projects 1 to 5 follow the stream you pick, so this is the only choice you have to make. All three teach the same skills.`, now ? { crumbs: crumbs(['Projects', '#projects'], ['Change stream']) } : {})}
      <div class="split even"><div class="stack"><fieldset class="choices"><legend class="vh">Stream</legend>${O.streams.map(([id, name, say]) => `<label class="choice"><input type="radio" name="stream" value="${id}"${id === at ? ' checked' : ''}><span><b>${name}</b><small>${say}</small></span></label>`).join('')}</fieldset>
      <div class="row far"><button type="button" class="btn main" id="take">${main()}</button></div><p class="sm">${now ? 'What you’ve done stays done.' : 'Can’t decide? Take the first one. You can change it later, and what you’ve done stays done.'}</p></div>
      <section class="lab" id="its">${show()}</section></div>`), (root) => {
      root.addEventListener('change', (e) => { if (e.target.name !== 'stream') return; at = e.target.value; $('#its', root).innerHTML = show(); $('#take', root).textContent = main(); });
      $('#take', root).addEventListener('click', () => {
        const was = S.stream, to = n ? '#p' + n : '#projects'; S.stream = at; save(); if (was !== at) toast(`Your stream is ${STREAMS[at].name}`, 'Undo', () => { if (was) S.stream = was; else delete S.stream; save(); if (/^#(p\d|projects|streams.*)$/.test(location.hash)) location.hash = '#streams'; refresh(); });
        if (location.hash === to) { refresh(); window.scrollTo(0, 0); $('h1', $('#main')).focus({ preventScroll: true }); } else location.hash = to;
      });
    }];
  };
  P.projects = () => (stream() ? [W(head('Projects', `${stream().name}. 6 projects with real data and a capstone. The same 6 steps each time, with less help as you go: ask, prepare, process, analyze, share, act.`, { extra: '<p><a href="#streams">Change stream</a></p>' }) + projRows())] : P.streams());
  const addr = (p) => `#p${p.at}${p.stream ? '-' + p.stream : p.at === '3' ? '-football' : ''}`;
  P.project = (id) => {
    const p = PROJ[id], r = R(id), name = id === 'C' ? 'The capstone' : 'Project ' + p.at, me = id === 'C' ? '#capstone' : fills(p.at) === id ? '#p' + p.at : addr(p), other = p.stream && p.stream !== S.stream;
    const full = (i) => p.phases[i].tasks.length > 0 && p.phases[i].tasks.every((_, j) => r.t[i + '.' + j]);
    return [W(`<div class="split"><div>${head(esc(p.title), '', { crumbs: crumbs(['Projects', '#projects'], [id === 'C' ? 'Capstone' : 'Project ' + p.at]), up: `${p.stream ? STREAMS[p.stream].name + '. ' : ''}Stage ${p.stage.n}, about ${p.h} hours`, extra: `<ul class="fams" aria-label="Branches this project uses">${p.br.map((b) => `<li>${fam(b)}</li>`).join('')}</ul>${other && stream() ? `<p class="sm">In your stream, ${stream().name}, project ${p.at} is <a href="${addr(PROJ[stream().has[p.at]])}">${esc(PROJ[stream().has[p.at]].title)}</a></p>` : ''}` })}<div class="prose">${md(p.brief)}</div></div>
      <aside class="stack data" aria-labelledby="datah"><h2 class="h3" id="datah">The data</h2><ul class="side">${p.links.map(([t, u, n]) => `<li><a class="h3" href="${u}"${OUT}>${esc(t)}</a>${n ? `<p class="sm">${inline(n)}</p>` : ''}</li>`).join('')}</ul>${p.file ? `<a class="btn soft" href="${colab(p.file)}"${OUT}>Open the starter in Colab${icon('out')}${NEWTAB}</a>${notYet(p.file, 'This opens')}` : ''}<p class="sm">Help: ${esc(p.help.toLowerCase())}.</p></aside></div>
      ${p.guess ? `<section class="sec" id="first"><h2 class="gap">Before you start</h2>${window.GUESS.sketch(p.guess)}</section>` : ''}
      <section class="sec"><h2 class="gap">${p.phases.length} steps</h2><ol class="phases">${p.phases.map((f, i) => `<li class="phase ${full(i) ? 'd' : ''}" data-ph="${i}"><i aria-hidden="true"><span>${i + 1}</span>${icon('check')}</i><div><h3>${esc(f.n)}</h3><div class="prose">${md(f.text)}</div><ul class="tasks">${f.tasks.map((t, j) => `<li><label class="task"><input type="checkbox" data-t="${i}.${j}"${r.t[i + '.' + j] ? ' checked' : ''}><span>${inline(t)}</span></label></li>`).join('')}</ul><p><b>Hand in:</b> ${inline(f.hand)}</p>${f.hint ? `<details><summary>${icon('down')}Show a hint</summary><div class="prose">${md(f.hint)}</div></details>` : ''}</div></li>`).join('')}</ol></section>
      <section class="sec"><h2>Mark your own work</h2><p class="mut gap">Be harsher than a stranger would be.</p><div class="scroll"><table class="words marks"><thead><tr><th scope="col">What you mark</th><th scope="col">Not yet</th><th scope="col">Solid</th><th scope="col">Strong</th></tr></thead><tbody>${p.rubric.map((x, i) => `<tr role="radiogroup" aria-labelledby="mk-${i}"><th scope="row" id="mk-${i}">${esc(x[0])}</th>${[1, 2, 3].map((k) => `<td data-l="${['Not yet', 'Solid', 'Strong'][k - 1]}"><label class="task"><input type="radio" name="r${i}" data-r="${i}" value="${k}"${r.score[i] == k ? ' checked' : ''}><span>${inline(x[k])}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      ${p.next ? `<section class="sec prose"><h2>If you want more</h2>${md(p.next)}</section>` : ''}
      <div class="end"><button type="button" class="btn ${r.done ? '' : 'main'}" id="fin">${r.done ? 'Mark as not done' : 'Hand in this project'}</button><span class="sm">Then add your finding and links on the <a href="#progress">progress page</a>. That becomes your portfolio.</span></div>`),
    (root) => {
      if (p.guess) window.GUESS.wireSketch($('#first', root), p.guess);
      root.addEventListener('change', (e) => { const d = e.target.dataset, x = R(id); if (d.t) { x.t[d.t] = e.target.checked ? 1 : 0; if (e.target.checked) count(); const i = d.t.split('.')[0]; $(`[data-ph="${i}"]`, root).classList.toggle('d', p.phases[i].tasks.every((_, j) => x.t[i + '.' + j])); } if (d.r) x.score[d.r] = +e.target.value; save(); });
      $('#fin', root).addEventListener('click', () => {
        const x = R(id); if (x.done) { x.done = 0; save(); refresh('#fin'); toast(`${name} is marked as not done`, 'Undo', () => { R(id).done = Date.now(); save(); back(me); }); return; }
        x.done = Date.now(); count(); save(); toast(`${name} is handed in`, 'Undo', () => { R(id).done = 0; save(); back(me); }); location.hash = '#progress';
      });
    }];
  };

  P.directions = () => [W(head('Directions', `${stream() ? 'The first one goes with your stream.' : 'Pick one of 5.'} Each has 3 short lessons and a small project, about 20 hours. Nothing stops you doing 2.`) + dirCards())];
  P.direction = (id) => {
    const d = C.dirs[id], x = () => M('d:' + id), dn = !!x().done;
    return [W(`${head(esc(d.title), '', { crumbs: crumbs(['Lessons', '#syllabus'], ['Directions', '#directions'], [esc(d.title)]), extra: `<div class="prose short mut">${md(d.intro)}</div>${dn ? DONE : ''}` })}
      ${d.mods.map((m, i) => `<section class="sec"><h2 class="gap">${i + 1}&ensp;${esc(m.title)}</h2><div class="many"><div class="prose">${md(m.idea)}</div>${m.play ? window.GUESS.box(m.play) : ''}${m.watch.length || m.read.length ? `<div>${m.watch.length ? vids(m.watch) : ''}${reads(m.read)}</div>` : ''}${m.code.map((c, k) => codeBox(c, m.id + '#' + k, i * 10 + k)).join('')}${m.quiz.length ? `<div>${m.quiz.map((q) => question(q)).join('')}</div>` : ''}</div></section>`).join('')}
      <section class="sec lab"><h2>The project: ${esc(d.project.t)}</h2><div class="prose">${md(d.project.body)}</div>${d.project.file ? `<a class="btn soft" href="${colab(d.project.file)}"${OUT}>Open the starter in Colab${icon('out')}${NEWTAB}</a>${notYet(d.project.file, 'This opens')}` : ''}</section>
      <div class="end"><button type="button" class="btn ${dn ? '' : 'main'}" id="fin">${dn ? 'Mark as not done' : 'Finish this direction'}</button></div>`),
    (root) => {
      wireVids(root); const p = d.mods.find((y) => y.play); if (p) wireGuess(root, p.id, p.play, () => tick(p.id, 'play')); wireQ(root, record); wireCode(root, (k) => d.mods[Math.floor(k / 10)].code[k % 10]);
      $('#fin', root).addEventListener('click', () => { const was = x().done; x().done = was ? 0 : Date.now(); save(); refresh('#fin'); toast(was ? `${d.title} is marked as not done` : `${d.title} is done`, 'Undo', () => { x().done = was; save(); back('#d-' + id); }); });
    }];
  };

  P.placement = (n) => {
    const S7 = O.stages.filter((s) => s.n >= 1 && s.n <= 7);
    const qsOf = (s) => s.mods.flatMap(([id]) => (MODS[id].quiz || []).filter((q) => q.place).slice(0, 2).map((q) => [id, q]));
    if (n === undefined) return [W(`${head('Placement check', '2 questions per lesson. Get both right and the lesson is marked done, so you can skip it. If you don’t know, choose “Not sure”: a lucky guess only costs you a lesson you need.')}
      <div class="cards">${S7.map((s) => { const d = s.mods.filter((m) => isDone(m[0])).length, t = S.place[s.n], at = t && !t.end && t.picks.length; return `<a class="card" href="#placement-${s.n}"><h2 class="h3">${s.n}&ensp;${esc(s.name)}</h2><p>${s.mods.length} lessons, about ${s.mods.length * 2} minutes</p>${at ? `<span class="chip">At question ${t.k + 1} of ${qsOf(s).length}</span>` : d ? `<span class="done">${icon('check')}${d} of ${s.mods.length} done</span>` : ''}</a>`; }).join('')}</div>`), () => { const x = M('0.1'); if (!x.done) { x.done = Date.now(); save(); } }];
    const s = O.stages[n], qs = qsOf(s);
    return [W(`${head(esc(s.name), '', { crumbs: crumbs(['Lessons', '#syllabus'], ['Placement check', '#placement'], ['Stage ' + n]) })}<div id="pq"></div>`), (root) => {
      const box = $('#pq', root), T = () => (S.place[n] = S.place[n] || { picks: [], k: 0 });
      const draw = (focus) => {
        const t = T();
        if (t.k >= qs.length) {
          const got = {}; qs.forEach(([id, q], i) => { if (t.picks[i] >= 0 && q.a[t.picks[i]].ok) got[id] = (got[id] || 0) + 1; });
          const pass = s.mods.filter(([id]) => got[id] === 2); if (!t.end) { t.end = Date.now(); pass.forEach(([id]) => { const x = M(id); if (!x.done) { x.done = Date.now(); x.cleared = 1; } }); save(); }
          box.innerHTML = `<div class="stack"><h2 tabindex="-1" id="ph">${pass.length === s.mods.length ? 'You can skip this whole stage.' : pass.length ? `You can skip ${pass.length} of ${s.mods.length}.` : 'Start with this stage.'}</h2><p>${pass.length === s.mods.length ? 'Every lesson here is marked done.' : pass.length ? 'Those are marked done. The rest are worth your time.' : 'Nothing to skip here, and that’s fine. Now you know where to begin.'}</p><ul class="checks">${s.mods.map(([id, title]) => `<li class="${got[id] === 2 ? '' : 'todo'}">${icon(got[id] === 2 ? 'check' : 'right')}<span><a href="${slug(id)}">${id} ${esc(title)}</a>${got[id] === 2 ? ', skip it' : ', to study'}</span></li>`).join('')}</ul><div class="row far"><a class="btn main" href="#route">Back to the home page</a><a href="#placement">Check another stage</a><button type="button" class="btn quiet" id="again">Take it again</button></div></div>`;
          $('#again', box).addEventListener('click', () => { S.place[n] = { picks: [], k: 0 }; save(); draw(true); }); if (focus) $('#ph', box).focus({ preventScroll: true }); return;
        }
        const [, q] = qs[t.k], was = t.picks[t.k];
        box.innerHTML = `<div class="stack wide-s" role="group" aria-labelledby="ph"><p class="sm">Question ${t.k + 1} of ${qs.length}</p><span class="bar slim" aria-hidden="true"><i style="width:${100 * t.k / qs.length}%"></i></span><h2 class="ask" id="ph" tabindex="-1">${inline(q.q)}</h2>${q.more ? `<div class="prose short">${md(q.more)}</div>` : ''}<div class="opts one">${q.a.map((a, i) => `<button type="button" class="opt" data-i="${i}"${was === i ? ' aria-pressed="true"' : ''}><span>${inline(a.t)}</span></button>`).join('')}<button type="button" class="opt unsure" data-i="-1"${was === -1 ? ' aria-pressed="true"' : ''}><span>Not sure</span></button></div>${t.k ? `<button type="button" class="btn quiet flush" id="prev">${icon('left')}Previous question</button>` : ''}</div>`;
        math(box); boxes(box); if (focus) $('#ph', box).focus({ preventScroll: true });
      };
      box.addEventListener('click', (e) => {
        const t = T(); if (e.target.closest('#prev')) { t.k--; save(); draw(true); return; }
        const b = e.target.closest('.opt'); if (!b) return; t.picks[t.k] = +b.dataset.i; t.k++; if (t.k < qs.length) save(); draw(true);
      });
      draw();
    }];
  };

  P.review = () => {
    const ids = due(), up = nextDue(), later = up ? `The next one is due ${date(up.due)}.` : '';
    if (!ids.length) return [W(`${head('Review', 'Nothing is due today.')}<div class="stack"><p>${later || 'Questions you miss in a lesson show up here the next day, then after 7 and 30 days.'}</p><a class="btn main" href="#route">Back to the home page</a></div>`)];
    return [W(`${head('Review', `${many(ids.length, 'question')} to do. Get one right and it stays away longer. Miss it and it’s back tomorrow.`)}<div class="narrow">${ids.map((i, n) => { const [id] = i.split('/'), m = MODS[id]; return question(findQ(i), n + 1, m ? `<p>${fam(m.br, `, ${id}`)}</p>` : ''); }).join('')}<div id="left" role="status"></div></div>`), (root) => {
      let n = 0, good = 0; wireQ(root, (q, right) => { record(q, right); n++; good += right; if (n < ids.length) return; const u = nextDue(); $('#left', root).innerHTML = `<div class="empty"><h2>All done for today</h2><p>${good} of ${n} right.${u ? ` The next one is due ${date(u.due)}.` : ''}</p><a class="btn main" href="#route">Back to the home page</a></div>`; });
    }];
  };

  /* ---------- finding things ---------- */
  /* Every word the lessons explain, with its meaning and the lesson it comes from. */
  let words = null;
  const wordList = () => {
    if (words) return words; const seen = new Map(), from = (m, href, where) => { for (const x of (m.idea || '').matchAll(/\{\{(.+?)::(.+?)\}\}/g)) { const n = x[1].trim().replace(/^(?:an?|the) /i, ''), k = n.toLowerCase(); if (!seen.has(k)) seen.set(k, { t: n[0].toUpperCase() + n.slice(1), d: x[2].trim(), href, where }); } };
    Object.values(MODS).forEach((m) => from(m, stepAt(m.id, 'idea'), `${m.id} ${m.title}`)); Object.values(C.dirs).forEach((d) => d.mods.forEach((m) => from(m, '#d-' + d.id, d.title)));
    return (words = [...seen.values()].sort((a, b) => a.t.localeCompare(b.t)));
  };
  P.words = () => {
    const l = wordList(), az = [...new Set(l.map((w) => w.t[0]))];
    return [W(`${head('Words', `${l.length} terms the lessons use, in plain English. <a href="#search">Search the whole course</a>`)}${az.map((c) => `<section class="letter" aria-labelledby="az-${c}"><h2 class="h3" id="az-${c}">${c}</h2><dl>${l.filter((w) => w.t[0] === c).map((w) => `<div><dt>${inline(w.t)}</dt><dd>${inline(w.d)} <a href="${w.href}">${esc(w.where)}</a></dd></div>`).join('')}</dl></section>`).join('')}`)];
  };
  /* What people call things, and what the course calls them. */
  const ALSO = { visualization: 'chart', visualisation: 'chart', dataviz: 'chart', plot: 'chart', dashboarding: 'dashboard', ml: 'machine learning', llm: 'language model', llms: 'language model', gpt: 'language model', nlp: 'language', stats: 'statistics', math: 'maths', significance: 'p-value', imputation: 'missing', etl: 'pipeline', elt: 'pipeline', containers: 'docker', clustering: 'group', gis: 'spatial', maps: 'spatial', geospatial: 'spatial', 'ab': 'a/b', leakage: 'leak', theme: 'light or dark', dark: 'light or dark', export: 'backup', normal: 'normal' };
  let index = null;
  const makeIndex = () => {
    if (index) return index; const L = [], strip = (t) => t.replace(/\{\{(.+?)::.+?\}\}/g, '$1').replace(/\$+[^$]*\$+/g, ' ').replace(/[`*#|]/g, ' ');
    const add = (kind, t, sub, href, text = '', more = {}) => L.push({ kind, t, sub, href, a: wordsOf(t), b: wordsOf(sub), c: wordsOf(text), ...more });
    Object.values(MODS).forEach((m) => {
      if (m.id === '0.1') { add('page', 'Placement check', 'Find out what you can skip', '#placement'); return; }
      add('lesson', `${m.id} ${m.title}`, m.can, slug(m.id), strip([m.idea, m.play ? `${m.play.body} ${m.play.q} ${m.play.why}` : '', ...(m.code || []).map((c) => c.task), ...(m.quiz || []).map((q) => q.q)].join(' ')), { done: isDone(m.id) });
      for (const x of (m.idea || '').matchAll(/^### (.+)$/gm)) add('part', strip(x[1]).trim(), `In ${m.id} ${m.title}`, stepAt(m.id, 'idea'));
      (m.code || []).forEach((c) => { const x = c.task.match(/^### (.+)$/m); if (x) add('part', strip(x[1]).trim(), `Exercise in ${m.id} ${m.title}`, stepAt(m.id, 'build')); });
      (m.lab || []).forEach((l) => add('part', l.t, `Notebook in ${m.id} ${m.title}`, stepAt(m.id, 'build'), l.body));
    });
    Object.values(C.dirs).forEach((d) => { add('lesson', d.title, d.covers, '#d-' + d.id, d.mods.map((m) => m.title + ' ' + strip(m.idea || '')).join(' ')); d.mods.forEach((m) => add('part', m.title, `In the direction ${d.title}`, '#d-' + d.id)); });
    Object.values(PROJ).forEach((p) => add('project', p.title, p.data + '. ' + p.out, p.id === 'C' ? '#capstone' : addr(p), typeof p.brief === 'string' ? strip(p.brief) : ''));
    [['Review', 'Questions you missed, back at the right time', '#review'], ['Progress', 'What you can do now, your portfolio', '#progress'], ['Settings', 'Light or dark theme, one step at a time, backup, erase my progress', '#my-settings'], ['Interview practice', 'Questions with a clock', '#interview'], ['Case-study template', 'For your portfolio', '#portfolio'], ['Change stream', 'Energy and climate, city and maps, or health', '#streams'], ['About this course', 'What data science is made of', '#start'], ['Directions', 'Finance, health, sport and more', '#directions'], ['Words', 'Every term in plain English', '#words']].forEach(([t, d, h]) => add('page', t, d, h));
    wordList().forEach((w) => add('word', w.t, w.d, w.href, '', { where: w.where })); allItems().forEach((r) => add('item', r.t, r.who || (r.kind === 'video' ? 'Video' : 'Reading'), r.u, '', { min: r.min, mods: r.mods, video: r.kind === 'video' }));
    return (index = L);
  };
  /* A word counts most in a title, less in the line under it, least in the text. The start of a word is enough, and one wrong letter is forgiven in longer words. */
  const hit = (list, w) => (list.includes(w) ? 1 : w.length > 2 && list.some((x) => x.startsWith(w)) ? .8 : w.length > 4 && list.some((x) => w.startsWith(x) && x.length > 3 && w.length - x.length < 3) ? .7 : w.length > 7 && list.some((x) => x.slice(0, 7) === w.slice(0, 7)) ? .6 : w.length > 4 && list.some((x) => near(x, w)) ? .5 : 0);
  function lookFor(typed, some) {
    const low = flat(typed).trim(), ws = wordsOf(low).flatMap((w) => (ALSO[w] ? wordsOf(ALSO[w]) : [w])).filter((w) => !['and', 'the', 'of', 'a', 'to', 'in', 'is', 'how', 'do', 'i', 'my', 'what', 'vs'].includes(w)); if (!ws.length) return [];
    return makeIndex().map((r) => { let sc = 0; for (const w of ws) { const v = Math.max(6 * hit(r.a, w), 2.5 * hit(r.b, w), r.c.length ? (r.c.includes(w) ? 1 + Math.min(2.5, r.c.filter((x) => x === w).length / 3) : hit(r.c, w) * .8) : 0); if (!v) { if (some) continue; return null; } sc += v; } if (!sc) return null; if (flat(r.t) === low) sc += 6; else if (flat(r.t).includes(low)) sc += 2; return { r, sc: sc / ws.length }; }).filter(Boolean).sort((x, y) => y.sc - x.sc);
  }
  P.search = (typed = '') => {
    const q0 = typed.replace(/-/g, ' '), tries = ['overfitting', 'joins', 'p-value', 'A/B test', 'wildfires'];
    return [W(`${head('Search', '')}<div class="narrow searchbox"><label class="field" for="sq"><span class="vh">Search the course</span><span class="find">${icon('search')}<input class="txt" id="sq" type="search" value="${esc(q0)}" placeholder="A topic, a word or a project" autocomplete="off" spellcheck="false" enterkeyhint="search"></span></label><p class="sm mut" id="sn" role="status"></p></div><div id="sr"></div>`), (root) => {
      const f = $('#sq', root), out = $('#sr', root), n = $('#sn', root);
      const row = (x) => { const r = x.r; if (r.kind === 'item') return `<li><a href="${r.href}"${OUT}><span><b>${esc(r.t)}</b><small>${esc(r.sub)}${r.min ? `, ${r.min} min` : ''}</small></span></a></li>`; return `<li><a href="${r.href}"><span><b>${inline(r.t)}</b>${r.done ? DONE : ''}<small>${inline(r.sub)}${r.where ? `<span class="mut"> ${esc(r.where)}</span>` : ''}</small></span>${icon('right')}</a></li>`; };
      const block = (t, l, max, more = '') => (l.length ? `<section class="hits"><h2 class="h3">${t}</h2><ul class="rows links">${l.slice(0, max).map(row).join('')}</ul>${more}</section>` : '');
      const draw = () => {
        const v = f.value.trim(), exact = lookFor(v), part = !exact.length && wordsOf(v).length > 1, l = part ? lookFor(v, true) : exact;
        if (!v) { n.textContent = ''; out.innerHTML = `<section class="hits"><h2 class="h3">Try one of these</h2><div class="pick">${tries.map((t) => `<button type="button" data-try-q="${t}">${t}</button>`).join('')}</div></section><section class="hits"><h2 class="h3">Or look through a list</h2><ul class="rows links">${[['#syllabus', 'Lessons', `${lessons(Object.keys(MODS).length)} in ${O.stages.length} stages`], ['#words', 'Words', `${wordList().length} terms in plain English`], ['#library', 'Videos and reading', `${allItems().length} free videos, books and tools`]].map(([h, t, d]) => `<li><a href="${h}"><span><b>${t}</b><small>${d}</small></span>${icon('right')}</a></li>`).join('')}</ul></section>`; return; }
        const of = (...k) => l.filter((x) => k.includes(x.r.kind)), top = Math.max(0, ...l.map((x) => x.sc)), good = (x) => x.sc >= Math.min(2, top * .4), w = of('word').filter(good), le = of('lesson'), pa = of('part').filter(good), pr = of('project', 'page').filter(good), it = of('item').filter(good);
        const sets = [['Words', w, 3], ['Lessons', [...pa.slice(0, 4), ...le].sort((a, b) => b.sc - a.sc), 6], ['Projects and pages', pr, 4], ['Videos and reading', it, 4]].filter((x) => x[1].length).sort((a, b) => (a[0] === 'Videos and reading') - (b[0] === 'Videos and reading') || b[1][0].sc - a[1][0].sc);
        out.innerHTML = sets.map(([t, x, max]) => block(t, x, max, t === 'Videos and reading' && x.length > max ? `<p class="gapt"><a href="#library-q-${wordsOf(v).join('-')}">See all ${x.length}</a></p>` : '')).join('') || `<div class="empty"><h2>Nothing found for “${esc(v)}”</h2><p>Check the spelling, or try a shorter word.</p><a href="#words">Look through all words</a></div>`;
        n.textContent = part && sets.length ? 'Nothing has all of these words. These have some of them.' : ''; math(out);
      };
      const keep = () => { const x = wordsOf(f.value).join('-'), h = '#search' + (x ? '-q-' + x : ''); base = h; setState({}, h); };
      f.addEventListener('input', () => { draw(); keep(); }); out.addEventListener('click', (e) => { const b = e.target.closest('[data-try-q]'); if (b) { f.value = b.dataset.tryQ; draw(); keep(); f.focus(); } });
      let say = 0; f.addEventListener('input', () => { clearTimeout(say); say = setTimeout(() => { const k = $$('.hits li', out).length; if (f.value.trim()) announce(k ? many(k, 'result') : 'Nothing found'); }, 700); });
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = $('.hits a', out); if (a && f.value.trim()) a.focus(); } });
      draw(); if (!q0) setTimeout(() => f.isConnected && f.focus({ preventScroll: true }));
    }];
  };

  /* ---------- library ---------- */
  const flat = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, ''), wordsOf = (s) => flat(s).split(/[^a-z0-9+#]+/).filter(Boolean);
  /* true when two words differ by one letter, so a small typo still finds something */
  const swapped = (a, b) => { if (a.length !== b.length) return false; const d = [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0); return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]; };
  function near(a, b) { if (Math.abs(a.length - b.length) > 1) return false; if (swapped(a, b)) return true; let i = 0, j = 0, miss = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++miss > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return miss + (a.length - i) + (b.length - j) <= 1; }
  let shelf = null;
  function allItems() {
    if (shelf) return shelf; const seen = new Map();
    const add = (t, u, kind, who, min, m) => { if (!seen.has(u)) seen.set(u, { t, u, kind, who, min, mods: [] }); const r = seen.get(u); if (!r.mods.some((x) => x.id === m.id)) r.mods.push(m); };
    const each = (m, br, href) => { (m.watch || []).forEach((v) => add(v.t, ytUrl(v.v), 'video', v.who || '', v.min, { id: m.id, br, href })); (m.read || []).forEach((r) => r.u[0] !== '#' && add(r.t, r.u, 'reading', '', 0, { id: m.id, br, href })); };
    Object.values(MODS).forEach((m) => m.idea && each(m, m.br, slug(m.id))); Object.values(C.dirs).forEach((d) => d.mods.forEach((m) => each({ ...m, id: d.title }, 'dir', '#d-' + d.id)));
    shelf = [...seen.values()]; shelf.forEach((r) => { r.text = flat(r.t + ' ' + r.who + ' ' + r.mods.map((m) => (MODS[m.id] || {}).title || m.id).join(' ')); r.words = r.text.split(/[^a-z0-9+#]+/); }); return shelf;
  }
  P.library = (kind = '', br = '', typed = '') => {
    const all = allItems(), num = (k) => all.filter((r) => r.kind === k).length, st = history.state || {}, q0 = st.q !== undefined && wordsOf(st.q).join('-') === typed ? st.q : typed.replace(/-/g, ' ');
    return [W(`${head('Videos and reading', `Every resource in the course: ${num('video')} videos and ${num('reading')} books, notes and tools. All free.`)}
      <form class="filters" role="search"><div class="field"><label for="find">Search</label><span class="find">${icon('search')}<input class="txt" id="find" type="search" enterkeyhint="search" autocomplete="off" placeholder="Title, author or topic" value="${esc(q0)}"></span></div>
        <div class="field"><label for="br">Branch</label><select class="txt" id="br"><option value="">Every branch</option>${O.branches.map(([k, b]) => `<option value="${k}"${k === br ? ' selected' : ''}>${b}</option>`).join('')}<option value="dir"${br === 'dir' ? ' selected' : ''}>Directions</option></select></div>${segs('kind', 'Type', [['', 'All'], ['video', 'Videos'], ['reading', 'Reading']], kind)}</form>
      <div class="row far found"><p id="n" role="status"></p><button type="button" class="btn quiet" data-clear hidden>${icon('x')}Clear search and filters</button></div>
      <div id="shelf"><div class="scroll"><table class="stk lib"><thead><tr><th scope="col">Resource</th><th scope="col">Type</th><th scope="col">Length</th><th scope="col">Used in</th></tr></thead><tbody id="rows"></tbody></table></div><p class="more"><button type="button" class="btn" id="mr"></button></p></div><div class="empty" id="none" hidden></div>`), (root) => {
      const PAGE = 50; let shown = st.shown || PAGE, t = null; const f = $('#find', root), b = $('#br', root), k = () => $('[name=kind]:checked', root).value;
      const mark = (s, ws) => { if (!ws.length) return esc(s); const re = new RegExp('(' + ws.map((w) => w.replace(/[+]/g, '\\$&')).join('|') + ')', 'gi'); return s.split(re).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join(''); };
      const line = (r, ws) => `<tr><th scope="row"><a href="${r.u}"${OUT}>${mark(r.t, ws)}</a>${r.who ? `<span class="by">${mark(r.who, ws)}</span>` : ''}</th><td>${r.kind === 'video' ? 'Video' : 'Reading'}</td><td class="num">${r.min ? (r.min > 90 ? hrs(r.min) : r.min + '\u00a0min') : ''}</td><td data-l="Used in">${r.mods.map((m) => `<a class="dotted" href="${m.href}">${BR[m.br] ? stop(m.br) : ''}${esc(m.id)}</a>`).join(' ')}</td></tr>`;
      const draw = (from) => {
        const ws = wordsOf(f.value), base = all.filter((r) => (!k() || r.kind === k()) && (!b.value || r.mods.some((m) => m.br === b.value)));
        let l = base.filter((r) => ws.every((w) => r.text.includes(w))), close = false;
        if (!l.length && ws.length) { l = base.filter((r) => ws.every((w) => r.text.includes(w) || (w.length > 3 && r.words.some((x) => near(w, x))))); close = l.length > 0; }
        const some = l.slice(0, shown); $('#n', root).textContent = l.length ? `${close ? `Nothing says “${f.value.trim()}”. Close matches: ` : ''}${many(l.length, 'result')}${l.length > shown ? `, first ${shown} shown` : ''}` : '';
        $('#rows', root).innerHTML = some.map((r) => line(r, close ? [] : ws)).join(''); $('#shelf', root).hidden = !l.length;
        const left = l.length - some.length, mr = $('#mr', root); mr.hidden = left < 1; mr.textContent = `Show ${Math.min(PAGE, left)} more`;
        const none = $('#none', root); none.hidden = !!l.length; if (!l.length) { none.innerHTML = `<h2></h2><p>Try a shorter word, or another spelling. You can also clear the search and filters and see all ${all.length}.</p><button type="button" class="btn" data-clear>Clear search and filters</button>`; $('h2', none).textContent = ws.length ? `Nothing fits “${f.value.trim()}”` : 'Nothing fits these filters'; announce($('h2', none).textContent); }
        $('.found [data-clear]', root).hidden = !(ws.length || k() || b.value) || !l.length;
        if (from) { const a = $$('#rows a[target]', root)[from]; if (a) a.focus({ preventScroll: true }); }
        boxes(root);
      };
      const keep = () => { const s = wordsOf(f.value).join('-'), h = '#library' + (k() ? '-' + k() : '') + (b.value ? '-' + b.value : '') + (s ? '-q-' + s : ''); base = h; setState({ q: f.value, shown }, h); };
      const again = () => { shown = PAGE; draw(); keep(); };
      f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(again, 200); }); b.addEventListener('change', again); $$('[name=kind]', root).forEach((x) => x.addEventListener('change', again));
      $('form', root).addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(t); again(); });
      $('#mr', root).addEventListener('click', () => { const from = shown; shown += PAGE; draw(from); keep(); });
      root.addEventListener('click', (e) => { if (!e.target.closest('[data-clear]')) return; f.value = ''; b.value = ''; $('[name=kind][value=""]', root).checked = true; again(); f.focus(); });
      draw();
    }];
  };

  /* ---------- progress and settings ---------- */
  P.progress = () => {
    const H = byBranch(), top = Math.max(...Object.values(H).map((x) => x.t)), d = Object.keys(MODS).filter(isDone).length, dm = Object.values(H).reduce((a, x) => a + x.d, 0), pd = Object.keys(PROJ).filter(handed).sort((a, b) => (a[0] === 'C') - (b[0] === 'C') || a[0] - b[0]), six = [1, 2, 3, 4, 5, 6].filter((n) => isDone('P' + n)).length, nx = nextUp();
    const wk = [...Array(7)].map((_, i) => { const t = today() + i * DAY; return [i ? date(t, { weekday: 'short' }) : 'Today', Object.values(S.q).filter((v) => v.due && (i ? dayKey(new Date(v.due)) === dayKey(new Date(t)) : v.due <= t)).length]; }), wm = Math.max(4, ...wk.map((x) => x[1])), any = wk.some((x) => x[1]);
    const num = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`, kept = read(KEPT), theme = (() => { try { return localStorage.getItem('dss-theme') || ''; } catch (e) { return ''; } })();
    const field = (k, f, label, help, type = 'text') => `<div class="field"><label for="${f}-${k}">${label}</label>${type === 'url' ? `<input class="txt" id="${f}-${k}" type="url" inputmode="url" autocapitalize="off" spellcheck="false" data-p="${k}" data-f="${f}" value="${esc((S.proj[k] || {})[f] || '')}" aria-describedby="${f}-${k}-h">` : `<textarea class="txt short" id="${f}-${k}" rows="2" data-p="${k}" data-f="${f}" aria-describedby="${f}-${k}-h">${esc((S.proj[k] || {})[f] || '')}</textarea>`}<p class="help" id="${f}-${k}-h">${help}</p></div>`;
    return [UNKEPT + W(`${head('Progress', d || pd.length ? 'What you can show for it so far.' : `Nothing finished yet. Every lesson, project and review you finish adds up here.${nx && nx[0] !== 'P' ? ` <a href="${slug(nx)}">Start with ${esc(nameOf(nx))}</a>` : ''}`)}
      <div class="nums">${num(Math.round(dm / 60), `of ${Math.round(Object.values(H).reduce((a, x) => a + x.t, 0) / 60)} hours, not counting the capstone`)}${num(d, `of ${Object.keys(MODS).length} lessons`)}${num(six, 'of 6 projects' + (pd.includes('C') ? ', and the capstone' : ', plus the capstone'))}</div>
      ${d ? `<section class="sec"><h2 class="gap">What you can do now</h2><ul class="cans">${Object.values(MODS).filter((m) => isDone(m.id) && m.idea).map((m) => `<li data-fam="${BR[m.br] ? BR[m.br].f : ''}">${stop(m.br)}<span>${esc(m.can)} <a href="${slug(m.id)}">${m.id}</a></span></li>`).join('')}</ul></section>` : ''}
      <section class="sec"><div class="sechead"><h2>Your portfolio</h2><a class="h3" href="#portfolio">Case-study template</a></div>${pd.length ? `<div class="cards">${pd.map((k) => `<div class="card form"><h3>${esc(PROJ[k].title)}</h3>${field(k, 'line', 'Your headline finding', 'One sentence, with a number in it')}${field(k, 'repo', 'Code', 'The address of the repo, such as github.com/you/project', 'url')}${field(k, 'url', 'Write-up or live app', 'The address people can open', 'url')}</div>`).join('')}</div>` : '<p class="mut">Finished projects land here with your headline finding and links. <a href="#p1">Project 1</a> is a good first one.</p>'}</section>
      <div class="split sec"><section><h2 class="gap">By branch</h2><ul class="brows">${O.branches.map(([k, n, f]) => `<li data-fam="${f}"><span>${n}</span><span class="bar" style="width:${100 * H[k].t / top}%"><i style="width:${H[k].t ? 100 * H[k].d / H[k].t : 0}%"></i></span><span class="num">${Math.round(H[k].d / 60)} of ${Math.round(H[k].t / 60)} h</span></li>`).join('')}</ul></section>
      <section><h2 class="gap">Back for review</h2>${any ? `<ol class="week">${wk.map(([n, c], i) => `<li class="${i ? '' : 'now'} ${c ? '' : 'none'}"><b>${c}${vh(c === 1 ? ' question' : ' questions')}</b><i style="height:${2 + 74 * c / wm}px"></i><span>${n}</span></li>`).join('')}</ol>` : '<p class="mut">Nothing in the next 7 days. Questions you miss come back after 1, 7 and 30 days.</p>'}${wk[0][1] ? '<p class="gapt"><a class="btn" href="#review">Review today’s questions</a></p>' : ''}</section></div>
      <section class="sec" id="settings" aria-labelledby="seth"><h2 id="seth" tabindex="-1" class="gap">Settings</h2><div class="split even"><div class="stack set">${segs('theme', 'Light or dark', [['', 'System'], ['light', 'Light'], ['dark', 'Dark']], theme)}<p class="sm">System follows your device.</p>${segs('view', 'Lessons', [['step', 'One step at a time'], ['page', 'All on one page']], S.view === 'page' ? 'page' : 'step')}</div>
      <div class="stack set"><h3>Your data</h3><p class="mut">Progress is saved in this browser only. Save a backup before you change computers.</p><div class="row"><button type="button" class="btn" id="bk">${icon(BOXED ? 'copy' : 'save')}${BOXED ? 'Copy a backup' : 'Save a backup'}</button><button type="button" class="btn" id="lb">${icon('load')}Load a backup</button><input type="file" id="ld" accept=".json,.txt" hidden aria-label="Backup file"><button type="button" class="btn quiet" id="rs">${icon('erase')}Erase my progress</button></div>
      <p class="status help" id="bs" role="status"></p><div id="bc" class="field" hidden><label for="bt">Your backup</label><textarea class="txt" id="bt" readonly></textarea><p class="help">Copy all of it into a text file and keep that.</p></div>
      ${kept ? `<div class="say"><p>You ${kept.why === 'erase' ? 'erased your progress' : 'loaded a backup over your progress'} on ${date(kept.at, { day: 'numeric', month: 'long', year: 'numeric' })}. The old progress is still kept here.</p><div class="row"><button type="button" class="btn quiet flush" id="kb">${icon('undo')}Bring it back</button><button type="button" class="btn quiet" id="kd">Delete it for good</button></div></div>` : ''}</div></div></section>`), (root) => {
      const say = (t) => { $('#bs', root).textContent = t; };
      root.addEventListener('input', (e) => { const x = e.target.dataset; if (x.p) { R(x.p)[x.f] = e.target.value; save(); } });
      root.addEventListener('change', (e) => { // an address typed without https:// gets it, anything else is explained at the field
        const i = e.target, x = i.dataset; if (i.type !== 'url' || !x.p) return; let v = i.value.trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; const ok = !v || /^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(v); if (ok) { i.value = v; R(x.p)[x.f] = v; save(); }
        const h = document.getElementById(i.id + '-h'); h.dataset.t = h.dataset.t || h.textContent; i.setAttribute('aria-invalid', !ok); h.className = ok ? 'help' : 'err'; h.textContent = ok ? h.dataset.t : 'Enter a web address such as github.com/you/project.';
      });
      $$('[name=view]', root).forEach((r) => r.addEventListener('change', () => { S.view = r.value; save(); }));
      $$('[name=theme]', root).forEach((r) => r.addEventListener('change', () => setTheme(r.value)));
      $('#bk', root).addEventListener('click', () => {
        const j = JSON.stringify(S); if (!BOXED) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j], { type: 'application/json' })); a.download = 'data-science-progress.json'; a.click(); say('Backup saved to your downloads as data-science-progress.json.'); return; }
        const byHand = () => { $('#bc', root).hidden = false; const t = $('#bt', root); t.value = j; t.focus(); t.select(); say('This browser blocked the copy. Select the text below and copy it yourself.'); };
        try { navigator.clipboard.writeText(j).then(() => say('Backup copied. Paste it into a text file and keep it.'), byHand); } catch (e) { byHand(); }
      });
      $('#lb', root).addEventListener('click', () => $('#ld', root).click());
      $('#ld', root).addEventListener('change', async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j || typeof j.mods !== 'object') throw 0; swap(j, 'load'); refresh('#lb'); toast(`Backup loaded: ${many(Object.keys(MODS).filter(isDone).length, 'lesson')} done`, 'Undo', bringBack); } catch (x) { say('That file isn’t a backup from this course. Choose the file named data-science-progress.json, or the text file you pasted it into.'); e.target.value = ''; } });
      $('#rs', root).addEventListener('click', () => { swap(blank(), 'erase'); refresh('#rs'); toast('Your progress is erased', 'Undo', bringBack); });
      if (kept) { $('#kb', root).addEventListener('click', bringBack); $('#kd', root).addEventListener('click', () => { write(KEPT, null); refresh('#rs'); toast('The old progress is deleted'); }); }
    }];
  };
  /* System leaves the choice to the device, or to Claude when the page is shown there. */
  function setTheme(v) { const r = document.documentElement; if (v) r.dataset.theme = v; else if (window.THEME0) r.dataset.theme = window.THEME0; else delete r.dataset.theme; try { if (v) localStorage.setItem('dss-theme', v); else localStorage.removeItem('dss-theme'); } catch (e) { /* lasts until the tab closes */ } barColour(); }
  const barColour = () => { $('meta[name=theme-color]').content = getComputedStyle($('.top')).backgroundColor; };

  const deckSlug = (d) => d.title.toLowerCase().replace(/[^a-z]+/g, '-');
  P.interview = (deck, card) => {
    const D = C.decks; let d = Math.max(0, D.findIndex((x) => deckSlug(x) === deck)), k = Math.min(Math.max((+card || 1) - 1, 0), D[d].cards.length - 1), t = 0, clock = null;
    return [W(`${head('Interview practice', `${D.length} topics with ${D[0].cards.length} questions each. Say your answer out loud, then compare. The clock is there to make it feel real.`)}<div class="narrow stack wide-s"><div class="field pickone"><label for="dk">Topic</label><select class="txt" id="dk">${D.map((x, i) => `<option value="${i}"${i === d ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></div><div id="card" class="lab"></div></div>`), (root) => {
      const box = $('#card', root), keep = () => { base = `#interview-${deckSlug(D[d])}-${k + 1}`; setState({}, base); };
      const draw = (focus) => {
        clearInterval(clock); t = 0; const c = D[d].cards[k], n = D[d].cards.length;
        box.innerHTML = `<p class="sechead2 mut"><span>${esc(D[d].title)}, question ${k + 1} of ${n}</span><span class="h3 num" id="clk" role="timer">0:00</span></p><h2 class="ask" id="iq" tabindex="-1">${inline(c.q)}</h2><button type="button" class="btn main" id="see" aria-expanded="false" aria-controls="ans">Compare with a good answer</button><div class="prose" id="ans" hidden>${md(c.a)}</div><div class="row"><button type="button" class="btn" id="nx">${k < n - 1 ? 'Next question' : 'Back to question 1'}</button>${k ? `<button type="button" class="btn quiet" id="pv">Previous question</button>` : ''}</div>`;
        clock = setInterval(() => { if (!box.isConnected) return clearInterval(clock); t++; $('#clk', box).textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }, 1000);
        math(box); toggles($('#see', box), $('#ans', box), 'Compare with a good answer', 'Hide the answer', (on) => { if (on) { clearInterval(clock); boxes(box); } });
        $('#nx', box).addEventListener('click', () => { k = (k + 1) % n; draw(true); keep(); }); if (k) $('#pv', box).addEventListener('click', () => { k--; draw(true); keep(); }); if (focus) $('#iq', box).focus({ preventScroll: true });
      };
      $('#dk', root).addEventListener('change', (e) => { d = +e.target.value; k = 0; draw(); keep(); }); draw();
    }];
  };
  P.portfolio = () => [W(`${head('Case-study template', 'One page per project. A hiring manager gives you about a minute, so lead with the answer, then earn it.')}<div class="split even"><section class="prose short">${md(C.caseStudy.how).replace(/<(\/?)h3>/g, (_, c) => (c ? '</h2>' : '<h2 class="h3">'))}</section><section class="stack wide-s" aria-labelledby="tph"><div class="sechead2"><h2 class="h3" id="tph">Template</h2><button type="button" class="btn main" id="cp">${icon('copy')}Copy the template</button></div><pre class="wrap"><code id="tp">${esc(C.caseStudy.template)}</code></pre></section></div>`), (root) => $('#cp', root).addEventListener('click', () => {
    const byHand = () => { const r = document.createRange(); r.selectNodeContents($('#tp', root)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('This browser blocked the copy. The template is selected, copy it yourself.'); };
    try { navigator.clipboard.writeText(C.caseStudy.template).then(() => toast('Template copied'), byHand); } catch (e) { byHand(); }
  })];

  P.more = () => [W(`${head('More')}<ul class="rows links">${[['progress', 'Progress', 'What you can do now, your portfolio and reviews ahead'], ['library', 'Videos and reading', 'Everything the lessons link to, by topic'], ['syllabus', 'Words', `${wordList().length} terms in plain English`, 'words'], ['interview', 'Interview practice', `${C.decks.reduce((a, d) => a + d.cards.length, 0)} questions with a clock`], ['template', 'Case-study template', 'One page that shows what you found', 'portfolio'], ['start', 'About this course', 'What data science is made of, and how the lessons work'], ['settings', 'Settings', 'Light or dark, how lessons look, backup, erase', 'my-settings']].map(([ic, t, s, to = ic]) => `<li><a href="#${to}">${icon(ic)}<span><b>${t}</b><small>${s}</small></span>${icon('right')}</a></li>`).join('')}</ul>`)];
  P.missing = () => [W(`${head('This page doesn’t exist', 'The address may be mistyped, or it belongs to an older version of the course. Everything is in one of these places.')}<div class="row far"><a class="btn main" href="#route">Go to the home page</a><a href="#syllabus">See every lesson</a><a href="#search">Search the course</a></div>`)];

  /* ---------- getting around ---------- */
  /* Address, page, the main area it belongs to, and the area on phones if that differs. Names use letters, digits and hyphens only, so they also work inside Claude. */
  const PAGES = [
    [/^(?:route|main)?$/, () => P.route(), 'route'], [/^route-projects$/, () => P.route(), 'route', '', () => '#route-projects'], [/^start$/, () => P.start(), 'start', 'more'],
    [/^syllabus$/, () => P.syllabus(), 'syllabus'], [/^stage-(\d)$/, () => P.syllabus(), 'syllabus', '', (n) => `#sth-${n}`],
    [/^m(\d)-(\d)(?:-([a-z]+))?$/, (a, b, step) => (a + b === '01' ? P.placement() : MODS[a + '.' + b] ? (step === 'end' ? P.finish : P.module)(a + '.' + b, step) : null), 'syllabus', '', (a, b, step) => step && step !== 'end' && `#h-${step}`],
    [/^placement(?:-([1-7]))?$/, (n) => P.placement(n && +n), 'syllabus'], [/^directions$/, () => P.directions(), 'syllabus'], [/^d-(\w+)$/, (id) => (C.dirs[id] ? P.direction(id) : null), 'syllabus'],
    [/^projects$/, () => P.projects(), 'projects'], [/^streams(?:-([a-z]+))?$/, (id) => P.streams(id), 'projects'],
    [/^p([1-6])(?:-([a-z]+))?$/, (n, w) => { const k = !w ? fills(n) : w === 'football' && n === '3' ? n : STREAMS[w] && STREAMS[w].has[n]; return k ? P.project(k) : w ? null : P.streams('', n); }, 'projects'], [/^capstone$/, () => P.project('C'), 'projects'],
    [new RegExp(`^library(?:-(video|reading))?(?:-(${[...keys, 'dir'].join('|')}))?(?:-q-([a-z0-9+#-]+))?$`), (k, b, q) => P.library(k, b, q), 'search', 'more'],
    [/^search(?:-q-([a-z0-9+#-]+))?$/, (q) => P.search(q), 'search', 'search'], [/^words$/, () => P.words(), 'search', 'more'],
    [/^review$/, () => P.review(), 'review'], [/^progress$/, () => P.progress(), 'progress', 'more'], [/^my-settings$/, () => P.progress(), 'progress', 'more', () => '#seth'],
    [/^interview(?:-([a-z-]+?))?(?:-(\d+))?$/, (d, k) => P.interview(d, k), 'progress', 'more'], [/^portfolio$/, () => P.portfolio(), 'progress', 'more'], [/^more$/, () => P.more(), '', 'more'],
  ];
  function find(hash) {
    let h = hash.replace('#', ''); try { h = decodeURIComponent(h); } catch (e) { /* leave it */ }
    for (const [re, make, area, phone, at] of PAGES) { const x = h.match(re); if (x) { const a = x.slice(1); return { make: () => make(...a) || P.missing(), area, phone: phone || area, at: at && at(...a), page: at ? h.replace(/^(m\d-\d)-(?!end$).*$/, '$1').replace(/^stage-\d$/, 'syllabus').replace(/^my-settings$/, 'progress').replace(/^route-projects$/, 'route') : h }; } }
    return { make: P.missing, area: '', phone: '', page: h };
  }

  let shown = null, base = '', spy = () => {}; // the page on screen, its address, and what follows the scrolling
  function draw(f) {
    if (window.stopPy) window.stopPy(); closeTerm(); closeTip(); stepped = null;
    const [html, wire] = f.make(), root = document.createElement('div'); root.innerHTML = html; main.replaceChildren(root); if (wire) wire(root); math(root); boxes(root); shown = f; base = location.hash;
    $$('.nav a, .seek').forEach((a) => mark(a, f.area)); $$('.tabs a').forEach((a) => mark(a, f.phone));
    const t = $('h1', root); document.title = (t && f.page && f.page !== 'route' ? t.textContent + ' · ' : '') + SITE;
    const parts = $$('.step[id]', root), links = $$('.steps a', root);
    spy = () => { if (!links.length || stepped) return; let k = 0; parts.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; }); links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))); };
  }
  const mark = (a, area) => (a.dataset.area === area ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  /* the same page again after a change: place and focus stay */
  function refresh(sel) { const y = scrollY; draw(shown.page === find(location.hash).page ? find(location.hash) : shown); window.scrollTo(0, y); spy(); const el = sel && $(sel, main); if (el) el.focus({ preventScroll: true }); }
  const jump = (sel, smooth) => { const el = $(sel, main); if (!el) return false; const near = Math.abs(el.getBoundingClientRect().top) < innerHeight; el.scrollIntoView({ behavior: smooth && near && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); /* gliding over a whole lesson takes seconds, so only short ways glide */ el.focus({ preventScroll: true }); return true; };

  /* Back and reload return to the same place on the page, and to the link that was followed. */
  try { history.scrollRestoration = 'manual'; } catch (e) { /* fine */ }
  let here = 0, places = {}; try { places = JSON.parse(sessionStorage.getItem('dss-places')) || {}; } catch (e) { /* fine */ }
  const known = () => { const n = history.state && history.state.n; if (n) { here = n; return true; } here = Date.now(); setState({ n: here }); return false; };
  const note = (x) => { places[here] = { ...places[here], ...x }; };
  let late = false; addEventListener('scroll', () => { if (late) return; late = true; requestAnimationFrame(() => { late = false; note({ y: Math.round(scrollY) }); spy(); }); }, { passive: true });
  addEventListener('pagehide', () => { try { sessionStorage.setItem('dss-places', JSON.stringify(Object.fromEntries(Object.entries(places).slice(-60)))); } catch (e) { /* fine */ } });

  /* where a step starts on the page: just under the title, so the step bar is in view on a phone */
  const stepTop = () => { const l = $('.lesson', main); return l ? Math.max(0, l.getBoundingClientRect().top + scrollY - (innerWidth < 1000 ? 0 : 88)) : 0; };
  function go(first) {
    const f = find(location.hash), back = known(), p = places[here] || {};
    if (!first && shown && f.page === shown.page && f.make && location.hash !== base && f.at) {
      shown = f; base = location.hash; if (!stepped) return jump(f.at, true);
      stepped.show(f.at.slice(3)); const h = $(f.at, main); window.scrollTo(0, back && p.y !== undefined ? p.y : Math.min(scrollY, stepTop())); if (h) h.focus({ preventScroll: true }); announce(h ? h.textContent : ''); return;
    }
    draw(f); if (stepped && f.at) { window.scrollTo(0, back && p.y !== undefined ? p.y : 0); if (!first) $('h1', main).focus({ preventScroll: true }); return; }
    if (back && p.y !== undefined) window.scrollTo(0, p.y); else if (!(f.at && jump(f.at))) window.scrollTo(0, 0);
    spy(); if (first || (f.at && !back)) return;
    const from = back && p.from && $$('a[href^="#"]', main).find((a) => a.getAttribute('href') === p.from && a.checkVisibility()); (from || $('h1', main)).focus({ preventScroll: true });
  }
  addEventListener('hashchange', () => { if (location.hash !== base || !shown) go(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.dataset.hop) { e.preventDefault(); const t = document.getElementById(a.dataset.hop); t.scrollIntoView(); t.focus({ preventScroll: true }); return; }
    if (a.dataset.jump && !stepped) { e.preventDefault(); base = a.getAttribute('href'); setState({}, base); shown.at = '#h-' + a.dataset.jump; jump(shown.at, true); return; }
    if (main.contains(a)) note({ from: a.getAttribute('href') });
    if (a.getAttribute('href') === location.hash) { const f = find(location.hash); if (f.at) { e.preventDefault(); jump(f.at, true); } else window.scrollTo(0, 0); }
  });
  let resized = null; new ResizeObserver(() => { clearTimeout(resized); resized = setTimeout(() => boxes(main), 150); }).observe(main);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', barColour);
  addEventListener('load', () => { math(main); boxes(main); const p = places[here]; if (p && p.y && Math.abs(scrollY - p.y) < 400) window.scrollTo(0, p.y); });
  window.courseCheck = { MODS, PROJ, mins, hrs, total, stageMin };
  badge(); barColour(); go(true);
})();
