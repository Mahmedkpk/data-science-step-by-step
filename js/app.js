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
  const STEPS = [['idea', 'Read'], ['play', 'Try it'], ['watch', 'Watch'], ['build', 'Practise'], ['quiz', 'Quiz'], ['back', 'Explain it']];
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
  const inPlace = (n) => PROJ[fills(n)], NOSTREAM = 'Choose a project theme to see it';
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

  /* the length of a long video */
  const hrs = (min) => { const h = Math.round(min / 30) / 2; return (h % 1 ? Math.floor(h) + '½' : h) + '\u00a0h'; };
  /* how many lessons each subject has, and how many of them are completed */
  function byBranch() {
    const H = {}; O.branches.forEach(([k]) => { H[k] = { t: 0, d: 0 }; });
    Object.values(MODS).forEach((m) => { if (H[m.br]) { H[m.br].t++; if (isDone(m.id)) H[m.br].d++; } });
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
  const DONE = `<span class="done">${icon('check')}Completed</span>`;
  const chip = (m) => (m.tag === 'gap' ? '<span class="chip gap">Not in the program</span>' : m.tag === 'review' ? `<span class="chip">Review, DATA ${m.cls}</span>` : m.cls ? `<span class="chip">DATA ${m.cls}</span>` : '');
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
  const verdict = (right, words) => `<p class="say"><b class="${right ? 'ok' : 'no'}">${right ? 'Correct.' : 'Not correct.'}</b> ${inline(words.filter(Boolean).join(' '))}</p>`;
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
  const reads = (list, tag = 'h3') => (list.length ? `<div class="reads"><${tag} class="h3">Reading on this topic</${tag}><ul>${list.map((r) => `<li><a href="${r.u}"${r.u[0] === '#' ? '' : OUT}>${esc(r.t)}</a></li>`).join('')}</ul></div>` : '');
  function wireVids(box) { // videos play in place; from a file or inside Claude the link opens YouTube
    box.addEventListener('click', (e) => {
      const v = e.target.closest('[data-yt]'); if (!v || BOXED || location.protocol === 'file:' || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.yt + '?autoplay=1&rel=0'; f.title = $('b', v).textContent; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      v.replaceWith(f); f.focus();
    });
  }

  const NOPY = O.python === false, MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const KEYS = 'The Tab key indents your code. To leave the box with the keyboard, press Esc and then Tab.' + (NOPY ? '' : ` ${MAC ? '⌘' : 'Ctrl'} + Enter runs it.`);
  const colab = (f) => `https://colab.research.google.com/github/${O.repo}/blob/main/labs/${f}`;
  const notYet = (f, what = 'These two links work') => (O.online === false ? `<p class="sm">${what} once your copy is on GitHub. Until then, take <code>labs/${f}</code> from the zip and open it in Colab with File, Upload notebook.</p>` : '');
  const labBox = (l) => `<div class="lab"><h3>${inline(l.t)}</h3><div class="prose">${md(l.body)}</div><div class="row far"><a class="btn soft" href="${colab(l.file)}"${OUT}>Open in Colab${icon('out')}${NEWTAB}</a><a href="https://github.com/${O.repo}/blob/main/labs/${l.file}"${OUT}>See it on GitHub</a></div>${notYet(l.file)}</div>`;
  const codeBox = (c, key, k) => `<div class="code" data-code="${key}" data-k="${k}"><div class="prose">${md(c.task)}</div>
    <div class="field"><label for="c-${key}">Your code</label><textarea class="codein" id="c-${key}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="k-${key}">${esc(S.code[key] || c.start)}</textarea><p class="help keys" id="k-${key}">${KEYS}</p></div>
    <div class="row">${NOPY ? '' : `<button type="button" class="btn soft" data-do="run">${icon('play')}Run and check</button><button type="button" class="btn" data-do="stop" hidden>${icon('stop')}Stop the run</button>`}<button type="button" class="btn quiet" data-do="show">Show the answer</button><button type="button" class="btn quiet" data-do="reset">Reset</button><button type="button" class="btn quiet" data-do="mine"${own.has(key) ? '' : ' hidden'}>${icon('undo')}Back to my code</button></div>
    <p class="help status" role="status">${NOPY ? 'Python cannot run in this copy of the course. Write your code here and compare it with the answer, or use the course website, where you can run it.' : ''}</p><div class="out"></div><ul class="checks"></ul></div>`;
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
        if (d === 'reset') { own.keep(key, ta.value, [c.start, c.answer]); put(c.start, own.has(key) ? 'This is the starting code again. Your own code is saved.' : 'This is the starting code again.'); }
        if (d === 'show') { own.keep(key, ta.value, [c.start, c.answer]); put(c.answer, (NOPY ? 'This is an example answer.' : 'This is an example answer. Read it, then run it.') + (own.has(key) ? ' Your own code is saved.' : '')); }
        if (d === 'mine') { const back = own.back(key); own.keep(key, ta.value, [c.start, c.answer]); put(back, 'This is your own code again.'); ta.focus(); }
        if (d === 'stop') { window.stopPy(); run.focus(); }
        if (d === 'run' && run.getAttribute('aria-busy') !== 'true') {
          busy(true); out.textContent = ''; out.classList.remove('bad'); ch.innerHTML = '';
          const r = await window.runPy(ta.value, c.check, c.pk, (s) => { st.textContent = s; }), res = r.res || [], good = res.filter((x) => x[0]).length;
          busy(false); out.textContent = (r.out || '') + (r.err || ''); out.classList.toggle('bad', !!r.err);
          ch.innerHTML = res.map(([ok, m]) => `<li class="${ok ? '' : 'no'}">${icon(ok ? 'check' : 'x')}<span>${vh(ok ? 'Passed: ' : 'Not yet: ')}${esc(m)}</span></li>`).join('');
          const all = res.length > 0 && good === res.length; st.textContent = r.err ? 'Your code stopped with an error. The message is below.' : all ? 'Correct. Your code passes all checks.' : res.length ? `${good} of ${many(res.length, 'check')} passed. The list below shows what is missing.` : '';
          boxes(el); if (all && onPass) onPass();
        }
      });
    });
  }

  /* ---------- the route map, drawn twice: stages across for a mouse, stops below each other for a finger ---------- */
  const keys = O.branches.map((b) => b[0]);
  const state = (id, nx) => (isDone(id) ? ['d', 'completed'] : id === nx ? ['n', 'up next'] : ['', '']);
  function mapAcross(nx) {
    const g = [], cell = (col, row, cls, h) => `<div class="cell ${cls}" style="grid-area:${row}/${col}">${h}</div>`;
    O.stages.forEach((s) => g.push(`<a class="st" style="grid-area:1/${s.n + 2}" href="#stage-${s.n}"><b>${s.n}</b>${esc(s.short)}</a>`));
    O.branches.forEach(([k, n, f], i) => {
      g.push(`<div class="br" style="grid-area:${i + 2}/1">${n}</div><div class="ln" data-fam="${f}" style="grid-area:${i + 2}/2/auto/-1"></div>`);
      O.stages.forEach((s) => {
        const ms = s.mods.filter((m) => m[3] === k); if (!ms.length) return;
        g.push(cell(s.n + 2, i + 2, s.n === 0 ? 'first' : s.n === 9 ? 'last' : s.project ? '' : 'free', ms.map((m) => { const [cls, say] = state(m[0], nx), t = `${m[0]} ${esc(m[1])}`; return `<a class="pt ${cls}" data-fam="${f}" href="${slug(m[0])}" data-tip="${t}|${n}${say ? ', ' + say : ''}" aria-label="${t}${say ? ', ' + say : ''}"><span class="st-dot"></span></a>`; }).join('')));
      });
    });
    O.stages.forEach((s) => { if (!s.project || s.project === 'C') return; const r = PROJ[s.project].br.map((b) => keys.indexOf(b)), t = `Project ${s.project}: ${inPlace(s.project) ? esc(inPlace(s.project).title) : 'choose a theme to see it'}`, [cls, say] = state('P' + s.project, nx), more = say ? ', ' + say : ''; g.push(`<a class="cap ${cls}" style="grid-area:${Math.min(...r) + 2}/${s.n + 2}/${Math.max(...r) + 3}/auto" href="${slug('P' + s.project)}" data-tip="${t}|${s.name}${more}" aria-label="${t}${more}">P${s.project}</a>`); });
    const tall = (id, cls, col, href, t) => { const [c, say] = id ? state(id, nx) : ['', '']; return `<a class="cap t ${cls} ${c}" style="grid-area:2/${col}/-1/auto" href="${href}"${say ? ` aria-label="${t}, ${say}"` : ''}><span>${t}</span></a>`; };
    g.push('<div class="br" style="grid-area:1/1"></div>' + tall('0.1', 'from', 2, '#placement', 'Placement test') + tall('', 'dash', 10, '#directions', 'Specialization') + tall('C', '', 11, '#capstone', 'Capstone'));
    return `<div class="map">${g.join('')}</div>`;
  }
  const UNKEPT = KEEPS ? '' : W(`<p class="say unkept"><b>Your progress won’t be kept.</b> This browser does not allow the page to save data, so your progress is lost when you close the tab. To keep it, save a backup under <a href="#my-settings">Settings</a> to keep it.</p>`);
  const KEYROW = '<ul class="key" data-fam="indigo"><li><i class="st-dot d"></i>Completed</li><li><i class="st-dot n"></i>Up next</li><li><i class="st-dot"></i>Not started</li><li><i class="st-cap">P</i>Project</li></ul>';

  /* ---------- pages ---------- */
  const P = {};

  /* The steps of a lesson, always in this order: first the lesson teaches, then it asks. A few lessons have no video or figure. */
  const has = (m) => ({ idea: 1, play: !!m.play, watch: m.watch.length > 0, build: m.code.length + m.lab.length > 0 || !!m.sql || !!m.todo, quiz: m.quiz.length > 0, back: !!m.back });
  const stepsOf = (m) => { const h = has(m); return STEPS.filter(([k]) => h[k]); };
  const listed = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const tasksOf = (m) => listed([m.code.length && many(m.code.length, 'coding exercise'), m.sql && `${C.sql.length} SQL questions`, m.todo && 'a task on your own computer', m.lab.length && (m.lab.length > 1 ? `${m.lab.length} notebooks` : 'a notebook')].filter(Boolean));
  /* what is in a step, for the lesson overview */
  const inStep = { idea: () => 'The explanation, with examples', play: () => 'An interactive figure where you test the idea', watch: (m) => (m.watch.length > 1 ? `${m.watch.length} videos. The first one is enough` : 'One video'), build: (m) => { const t = tasksOf(m); return t[0].toUpperCase() + t.slice(1); }, quiz: (m) => many(m.quiz.length, 'question'), back: () => 'One question to answer in your own words' };
  /* what to do in a step, shown under its name */
  const guide = {
    idea: () => 'Start here. This page explains the topic, and the rest of the lesson builds on it. Select any word with a dotted line to see what it means.',
    play: () => 'Test what you just read. Answer the question with your best guess, and the figure opens. Then do the tasks listed next to it. A wrong guess is fine, because nothing here is graded.',
    watch: (m) => (m.watch.length > 1 ? 'These videos explain the same topic in a different way. Watch the first one. The others are optional.' : 'This video explains the same topic in a different way.'),
    build: (m) => [m.code.length && (NOPY ? 'Write your own code for each exercise, then compare it with the answer.' : 'Write your own code for each exercise and press “Run and check”. If you get stuck, you can look at the answer.'), m.sql && 'Answer the questions by writing SQL and running it. You can stop at any point and come back later.', m.todo && 'Follow the numbered steps on your own computer.', m.lab.length && 'The notebook opens in Google Colab, a free website for running Python. Work through it from top to bottom.'].filter(Boolean).join(' '),
    quiz: (m) => `Answer ${many(m.quiz.length, 'question')} about this lesson. After each one you see whether you were right, and why. Questions you get wrong come back on the Review page.`,
    back: () => 'Answer the question in your own words, as if you were explaining it to someone. If that is difficult, read the explanation again. When you are finished, compare your answer with the example.',
  };
  const STEPICON = { over: 'info', idea: 'book', play: 'sliders', watch: 'play', build: 'code', quiz: 'interview', back: 'pencil' };
  const stepAt = (id, k) => `${slug(id)}-${k}`, youCan = (m) => m.can[0].toLowerCase() + m.can.slice(1);
  const lessons = (n) => many(n, 'lesson');
  const doneSteps = (m) => { const s = (S.mods[m.id] || { s: {} }).s; return stepsOf(m).filter(([k]) => s[k]).length; };
  const begun = (id) => !isDone(id) && MODS[id] && MODS[id].idea && doneSteps(MODS[id]) > 0;
  const partsOf = (s) => [...s.mods.map((m) => m[0]).filter((x) => x !== '0.1'), ...(s.n === 8 ? [] : []), ...(s.project ? [s.project === 'C' ? 'C' : 'P' + s.project] : [])];
  const modName = (s) => `Module ${s.n}: ${esc(s.name)}`;

  /* one question from an earlier lesson: one that's due, or one you haven't missed from the lesson you were in last. Once a day. */
  function warmUp() {
    if (S.warm === dayKey() || !Object.keys(S.log).some((d) => d !== dayKey())) return null;
    const d = due(); if (d.length) return findQ(d[0]);
    const was = [S.last, ...order().slice().reverse()].find((id) => MODS[id] && (S.mods[id] || { s: {} }).s.quiz); if (!was) return null;
    const ok = MODS[was].quiz.filter((q) => !(S.q[q.id] || {}).due); return ok.length ? ok[new Date().getDate() % ok.length] : null;
  }

  /* One module as a list: its lessons, then its project. The same list is on the home page and under Course content. */
  const status = (id, nx) => (isDone(id) ? `<span class="tagd">${icon('check')}Completed</span>` : id === nx ? `<span class="tagn">${begun(id) ? 'In progress' : 'Up next'}</span>` : begun(id) ? '<span class="tagp">In progress</span>' : '');
  const itemRows = (s, nx) => `<ul class="items">${s.n === 0 ? `<li><a href="#welcome"><i class="st-dot ${S.welcome ? 'd' : ''}"></i><span><b>Welcome to the course</b><small>How the course is organized and how to use it</small></span>${S.welcome ? status('0.1', '').replace(/.*/, `<span class="tagd">${icon('check')}Completed</span>`) : ''}</a></li>` : ''}${s.mods.map(([id, title, can, br]) => (id === '0.1' ? `<li><a href="#placement"><i class="st-dot ${isDone(id) ? 'd' : ''}"></i><span><b>Placement test (optional)</b><small>Find out which lessons you can skip</small></span></a></li>` : `<li data-fam="${BR[br] ? BR[br].f : ''}"><a href="${slug(id)}"><i class="st-dot ${isDone(id) ? 'd' : ''}"></i><span><b>${id}&ensp;${esc(title)}</b><small>${esc(can)}</small></span>${status(id, nx)}</a></li>`)).join('')}${s.n === 8 ? `<li><a href="#directions"><i class="st-dot"></i><span><b>Choose a specialization</b><small>${Object.values(C.dirs).map((d) => esc(d.title)).join(', ')}</small></span></a></li>` : ''}${s.project ? (() => { const id = s.project === 'C' ? 'C' : 'P' + s.project, p = inPlace(s.project); return `<li class="pj"><a href="${slug(id)}"><i class="pi ${isDone(id) ? 'd' : ''}">${icon('projects')}</i><span><b>${id === 'C' ? 'Capstone project' : 'Project ' + s.project}${p ? ': ' + esc(p.title) : ''}</b><small>${p ? esc(p.out) : 'Choose a project theme to see it'}</small></span>${status(id, nx)}</a></li>`; })() : ''}</ul>`;
  const moduleBox = (s, nx, open) => { const ids = partsOf(s), d = ids.filter(isDone).length; return `<details class="mod" id="st-${s.n}"${open ? ' open' : ''}><summary><span class="mh"><small>Module ${s.n}</small><b id="sth-${s.n}" tabindex="-1">${esc(s.name)}</b><span class="mut">${esc(s.aim)}</span></span><span class="mc">${ids.length ? `${d} of ${ids.length} completed` : ''}</span>${icon('down')}</summary><div>${itemRows(s, nx)}${s.n > 0 && s.n < 8 ? `<p class="sm">Do you already know this topic? <a href="#placement-${s.n}">Take the placement test for module ${s.n}</a> and skip the lessons you pass.</p>` : ''}</div></details>`; };

  P.route = () => {
    const nx = nextUp(), fresh = !Object.keys(S.mods).length && !S.welcome, all = Object.keys(MODS).filter((x) => x !== '0.1'), done = all.filter(isDone).length;
    if (fresh) return [`${UNKEPT}<section class="hero"><div class="w"><div class="split"><div class="stack">
      <p class="up">Free online course</p><h1 tabindex="-1">Learn data science, step by step</h1>
      <p class="lead">This course takes you from Python and statistics to machine learning, big data and AI. You read short lessons, practise on real data and finish with a portfolio of projects.</p>
      <div class="row far"><a class="btn main big" href="#welcome">Start the course</a><a class="btn" href="#syllabus">See the course content</a></div></div>
      <ul class="side"><li><b>${O.stages.length} modules</b><p class="sm">Each module covers one area. You take them in order.</p></li><li><b>${lessons(all.length)}</b><p class="sm">Each lesson covers one topic and ends with a quiz.</p></li><li><b>6 projects and a capstone</b><p class="sm">You use what you learned on real, public data.</p></li><li><b>Your own pace</b><p class="sm">There are no deadlines. Your progress is saved in this browser.</p></li></ul></div></div></section>
      ${W(`<section class="sec"><h2 class="gap">What you will learn</h2><ul class="learn">${[['teal', 'Programming and statistics', 'Write Python that others can use, choose the right statistical test, run experiments and make forecasts.', '1, 3 and 7'], ['indigo', 'Data and databases', 'Query databases with SQL, clean messy data, make clear charts and work with very large datasets.', '2 and 5'], ['burg', 'Machine learning and AI', 'Train and evaluate models, build a neural network and create tools with language models.', '4 and 6'], ['amber', 'Deployment and ethics', 'Put a model into use, monitor it, and check it for bias and privacy problems.', '7']].map(([f, t, d, m]) => `<li data-fam="${f}"><h3>${t}</h3><p>${d}</p><small>${/and|,/.test(m) ? 'Modules' : 'Module'} ${m}</small></li>`).join('')}</ul></section>
      <section class="sec"><h2 class="gap">How the course works</h2><ol class="how">${[['Take a lesson', 'Every lesson has the same steps: read the explanation, try it in a figure, watch a video, practise, take a quiz, and explain the topic in your own words.'], ['Do the project', 'Most modules end with a project. You get the data and clear instructions, and you write the code yourself.'], ['Review', 'Quiz questions you got wrong come back after 1, 7 and 30 days, so that you remember the answers.']].map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>
      <section class="sec"><div class="sechead"><h2>Course content</h2><a href="#syllabus">See all modules in detail</a></div><div class="mods">${O.stages.map((s) => moduleBox(s, nx, false)).join('')}</div></section>
      <div class="sec row far"><a class="btn main big" href="#welcome">Start the course</a></div>`)}`];

    const isP = nx && /^P|^C/.test(nx), m = nx && !isP ? MODS[nx] : null, n = isP ? nx.replace('P', '') : '', p = isP ? inPlace(n) : null, s = m ? m.stage : isP ? O.stages.find((x) => x.project === n) : null, d = due().length, warm = warmUp();
    const steps = m ? stepsOf(m) : [], st = m ? (S.mods[nx] || { s: {} }).s : {}, k = steps.findIndex(([x]) => !st[x]), dn = m ? doneSteps(m) : 0;
    return [`${UNKEPT}${W(`<header class="head"><h1 tabindex="-1">${!nx ? 'You completed the course' : done || dn ? 'Welcome back' : 'Welcome to the course'}</h1><p class="lead">${!nx ? 'Well done. Your projects and results are on the Progress page.' : done || dn ? 'Continue with the next step below.' : 'Your first lesson is ready.'}</p></header>
      <div class="split"><div>${nx ? `<section class="now" aria-labelledby="nowh"${m ? ` data-fam="${BR[m.br].f}"` : ''}><p class="up">${modName(s)}</p>
        <h2 id="nowh">${m ? `Lesson ${nx}: ${esc(m.title)}` : n === 'C' ? `Capstone project: ${esc(PROJ.C.title)}` : `Project ${n}${p ? ': ' + esc(p.title) : ''}`}</h2>
        <p>${m ? `After this lesson you can ${esc(youCan(m))}.` : p ? esc(p.out) + '.' : 'You have finished the lessons of this module. Next, choose a theme for your projects.'}</p>
        ${m && dn ? `<div class="stepline"><div class="seg" role="img" aria-label="${dn} of ${steps.length} steps completed">${steps.map(([x], i) => `<i class="${st[x] ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div><p class="sm">${k < 0 ? 'All steps completed' : `Step ${k + 1} of ${steps.length}: ${steps[k][1]}`}</p></div>` : ''}
        <a class="btn main big" href="${m && dn ? stepAt(nx, k < 0 ? steps[steps.length - 1][0] : steps[k][0]) : slug(nx)}">${m ? (dn ? 'Continue lesson' : 'Start lesson') : p ? 'Open the project' : 'Choose a project theme'}</a></section>` : '<a class="btn main big" href="#progress">See your progress</a>'}</div>
      <ul class="side"><li><b>${done} of ${lessons(all.length)} completed</b><span class="bar"><i style="width:${100 * done / all.length}%"></i></span><a href="#progress">See your progress</a></li>
        <li><b>${d ? `${many(d, 'question')} to review` : 'Nothing to review today'}</b>${d ? '<a href="#review">Start the review</a>' : '<p class="sm">Quiz questions you get wrong appear here later.</p>'}</li></ul></div>
      ${s ? `<section class="sec"><div class="sechead"><h2>${modName(s)}</h2><a href="#syllabus">See all modules</a></div>${itemRows(s, nx)}</section>` : ''}
      ${warm ? `<section class="sec warm" aria-labelledby="warmh"><div class="sechead2"><h2 id="warmh">Quick review question</h2><button type="button" class="btn quiet" id="nowarm">Not today</button></div><p class="mut">This question is from ${MODS[warm.id.split('/')[0]] ? `lesson ${warm.id.split('/')[0]}` : 'a lesson'}, which you took earlier. Answering it again helps you remember.</p>${question(warm)}</section>` : ''}`)}`,
    (root) => { const w = $('.warm', root); if (w) { wireQ(w, (q, right) => { S.warm = dayKey(); record(q, right); }); $('#nowarm', w).addEventListener('click', () => { S.warm = dayKey(); save(); w.remove(); $('h1', root).focus({ preventScroll: true }); }); } }];
  };

  /* The first thing after "Start the course": what the course consists of and what to press. */
  P.welcome = () => {
    const first = nextUp() || '0.2';
    return [W(`${head('Welcome to the course', 'Please read this page first. It explains how the course is organized and what to do.', { crumbs: crumbs(['Course content', '#syllabus'], ['Welcome']) })}
      <div class="prose wel"><h3>What the course consists of</h3><p>The course has ${O.stages.length} modules, numbered 0 to ${O.stages.length - 1}. A module contains several lessons, and most modules end with a project. You go through them in order, because later lessons use what you learned earlier.</p>
      <h3>What you do in a lesson</h3><p>A lesson covers one topic. It opens with a short overview, and then you go through these steps:</p>
      <ol class="what">${STEPS.map(([k, n]) => `<li>${icon(STEPICON[k])}<span><b>${n}.</b> ${{ idea: 'Read the explanation of the topic.', play: 'Use an interactive figure to see how it behaves.', watch: 'Watch a video on the same topic.', build: 'Write code or work through a notebook.', quiz: 'Answer a few questions to check what you know.', back: 'Write a short explanation in your own words.' }[k]}</span></li>`).join('')}</ol>
      <p>The button at the bottom of the page always takes you to the next step. The list next to the lesson shows all steps and which ones you have completed. You can also use it to go back or skip ahead.</p>
      <h3>Projects</h3><p>In the projects you work with real data and make something you can show to an employer. After module 2 you choose one of three themes: ${listed(O.streams.map((x) => x[1].toLowerCase()))}. Your projects then follow that theme.</p>
      <h3>If you already know a topic</h3><p>The <a href="#placement">placement test</a> has two questions for each lesson. If you answer both correctly, the lesson is marked as completed and you can skip it. The test is optional.</p>
      <h3>Your progress</h3><p>Your progress is saved in this browser, without an account. If you change to another browser or computer, save a backup under <a href="#my-settings">Settings</a> first and load it there.</p></div>
      <div class="end"><a class="btn main big" href="${slug(first)}" id="go1">Next: ${first[0] === 'P' || first === 'C' ? esc(nameOf(first)) : `Lesson ${esc(nameOf(first))}`}${icon('right')}</a></div>`),
    (root) => $('#go1', root).addEventListener('click', () => { S.welcome = 1; save(); })];
  };

  const streamRows = () => `<p class="mut">There are six projects and a capstone. The first five follow a theme that you choose once.</p><ul class="rows links">${O.streams.map(([id, name, say]) => `<li><a href="#streams-${id}"><span><b>${name}</b><small>${say}</small></span>${icon('right')}</a></li>`).join('')}</ul>`;
  const projRows = () => `<div class="projhead" aria-hidden="true"><span>Project</span><span>Data</span><span>What you make</span><span>When</span></div><ul class="rows proj">${[...'123456C'].map(inPlace).map((p) => {
    const r = S.proj[p.id] || {}, n = Object.values(r.t || {}).filter(Boolean).length, id = p.id === 'C' ? 'C' : 'P' + p.at;
    return `<li><a href="${slug(id)}" aria-labelledby="pr-${p.id}" aria-describedby="pd-${p.id}"><b id="pr-${p.id}">${p.id === 'C' ? 'Capstone: ' : `${p.at}.&ensp;`}${esc(p.title)}<span class="mini" aria-hidden="true">${p.br.map((b) => stop(b)).join('')}</span></b><span><span class="cap1">Data</span>${esc(p.data)}</span><span id="pd-${p.id}"><span class="cap1">What you make</span>${esc(p.out)}</span><span>${r.done ? DONE : n ? `<span class="tagp">${many(n, 'task')} completed</span>` : `<span class="mut">After module ${p.stage.n === 9 ? 8 : p.stage.n}</span>`}</span></a></li>`;
  }).join('')}</ul>`;

  P.start = () => {
    const F = { code: ['Will the code run again, also on another computer?', '601', 'testing and packaging', '511, 512, 521–524', 'Programming, software development'], stats: ['Is this pattern real, and how certain are we?', '602, 603, 606', 'Bayesian methods', '551–553, 561, 562', 'Outside its scope'], cause: ['Did one thing cause the other, and what will happen next?', 'Experiments in 603', 'causal inference, forecasting', '554, 574', 'Outside its scope'], viz: ['What does the data show, and what should we do?', '601, 605', '', '531, 532, 542', 'Analysis and presentation'], eng: ['How do we collect and store data reliably?', '604, 608', '', '513, 525', 'Big data systems, data management'], ml: ['What can we predict for a new case?', '607', '', '563, 571, 573', 'Machine learning, data mining'], ai: ['How can a computer work with text and images?', 'Deep learning in 607', 'language models', '572, 575', 'Artificial intelligence'], use: ['Does the model still work after launch?', '', 'launching and watching models', 'Parts of 522, 524, 525', 'Not its own area'], ethics: ['Is it fair, legal and responsible?', 'Inside 604 and 608', '', '541', 'Privacy and security, professionalism'] };
    const H = byBranch(), top = Math.max(...Object.values(H).map((x) => x.t)), gaps = O.stages.flatMap((s) => s.mods).filter((m) => m[4] === 'gap');
    const fills = [['Cause and effect', ['3.3']], ['Forecasting', ['3.4']], ['Bayesian thinking', ['3.5']], ['Language models and agents', ['6.3', '6.4', '6.5']], ['Testing, launching and watching models', ['7.1', '7.2']]];
    return [W(`${head('About this course', `This course covers ${O.branches.length} subjects. The table compares them with three sources: the University of Calgary’s MDSA program, UBC’s Master of Data Science and the ACM’s curriculum report.`)}
      <div class="scroll"><table class="words stops"><thead><tr><th scope="col">Subject</th><th scope="col">The question it answers</th><th scope="col">Calgary, DATA</th><th scope="col">UBC, DSCI</th><th scope="col">ACM report</th><th scope="col">This course</th></tr></thead><tbody>${O.branches.map(([k, n, f]) => { const [q, cal, gap, ubc, acm] = F[k]; return `<tr data-fam="${f}"><th scope="row">${stop(k)}${n}</th><td>${q}</td><td data-l="Calgary">${cal}${gap ? `${cal ? '<br>' : ''}<span class="nn">Not mentioned: ${gap}</span>` : ''}</td><td data-l="UBC">${ubc.replace(/–/g, '\u2060–\u2060')}</td><td data-l="ACM">${acm}</td><td><span class="share"><i style="width:${Math.round(84 * H[k].t / top)}px"></i><b>${lessons(H[k].t)}</b></span></td></tr>`; }).join('')}</tbody></table></div>
      <div class="split even sec"><section class="gapbox"><h2>Topics the Calgary program does not mention</h2><p>These ${fills.length} topics are not in Calgary’s course descriptions, but UBC teaches them or job ads ask for them. This course has ${gaps.length} lessons on them.</p><ul>${fills.map(([t, ids]) => `<li><span class="dotted">${stop(MODS[ids[0]].br)}${t}</span><span>${ids.map((i) => `<a href="${slug(i)}">${i}</a>`).join('')}</span></li>`).join('')}</ul></section>
      <section class="stack"><h2>How to use the course</h2><p>The welcome page explains how the course is organized, what the steps of a lesson are and how the projects work.</p><p>All pages are open from the start, so you can also go directly to a topic you need.</p><div class="row far"><a class="btn main" href="#welcome">Read the welcome page</a><a href="#syllabus">See the course content</a></div></section></div>
      <p class="sm sec">Sources: <a href="https://ucalgary.ca/pubs/calendar/grad/archives/2023/data-science.html"${OUT}>Calgary’s course descriptions</a> (2023–24 calendar; 607 and 608 match the current one), <a href="https://github.com/UBC-MDS/public"${OUT}>UBC’s course list</a>, <a href="https://www.acm.org/binaries/content/assets/education/curricula-recommendations/dstf_ccdsc2021.pdf"${OUT}>the ACM’s 2021 report</a>, and 2026 job-ad studies from <a href="https://365datascience.com/career-advice/data-scientist-job-market/"${OUT}>365 Data Science</a> and <a href="https://www.kdnuggets.com/what-senior-data-science-job-postings-actually-ask-for-in-2026"${OUT}>KDnuggets</a>.</p>`)];
  };

  P.syllabus = (want) => {
    const nx = nextUp(), now = nx && O.stages.find((s) => partsOf(s).includes(nx)), all = Object.keys(MODS).filter((x) => x !== '0.1');
    return [W(`${head('Course content', `${O.stages.length} modules with ${lessons(all.length)}, 6 projects and a capstone. Select a module to see what is in it.`)}
      <div class="mods">${O.stages.map((s) => moduleBox(s, nx, want === undefined ? s === now : +want === s.n)).join('')}</div>
      <section class="sec mapsec"><div class="sechead"><h2>Course map</h2>${KEYROW}</div><p class="mut gap">Each line is a subject, and each circle on it is a lesson. The columns are the modules. Point at a circle to see its title.</p><a class="skip" href="#after-map" data-hop="after-map">Skip the map</a><div class="scroll" data-label="Course map">${mapAcross(nx)}</div></section>
      <section class="sec" id="after-map" tabindex="-1">${segs('path', 'Order of the modules', [['full', 'Standard order'], ['ml', 'Machine learning first']], S.path)}<p class="sm">This changes which lesson comes next. The standard order is best for most people.</p></section>`),
    (root) => {
      const box = $('.scroll', root), n = $('.map .n', root), a = n && n.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a && a.width && a.right > b.right - 56) box.scrollLeft = a.left - b.left - b.width / 2; // a map wider than the window opens at your lesson
      $$('[name=path]', root).forEach((r) => r.addEventListener('change', () => { S.path = r.value; save(); refresh(`[name=path][value=${r.value}]`); }));
    }];
  };
  /* The specialization that goes with your project theme comes first. The others wait behind one click. */
  const dirCards = (h = 'h2') => {
    const card = (d, mine) => `<a class="card" href="#d-${d.id}"><${h} class="h3">${esc(d.title)}</${h}><p>${esc(d.covers)}</p>${S.mods['d:' + d.id]?.done ? DONE : `<span class="chip">${mine ? 'Fits your theme, ' + stream().name.toLowerCase() : esc(d.match)}</span>`}</a>`, all = Object.values(C.dirs), cards = (l, mine) => `<div class="cards">${l.map((d) => card(d, mine)).join('')}</div>`;
    if (!stream()) return cards(all); const first = C.dirs[stream().dir], rest = all.filter((d) => d !== first); return `${cards([first], true)}<details class="others"${rest.some((d) => S.mods['d:' + d.id]?.done) ? ' open' : ''}><summary>${icon('down')}Show the other ${rest.length} specializations</summary>${cards(rest)}</details>`;
  };

  /* The list next to a lesson: the module, its lessons, and the steps of the lesson you are in. On a phone it opens from a bar at the top. */
  const outline = (m, steps, st) => { const s = m.stage, ids = partsOf(s), d = ids.filter(isDone).length; return `<nav class="outline" id="outline" aria-label="Lessons in this module"><a class="up2" href="#stage-${s.n}">${icon('left')}Course content</a><div class="oh"><small>Module ${s.n}</small><b>${esc(s.name)}</b><span class="bar slim"><i style="width:${100 * d / ids.length}%"></i></span><small>${d} of ${ids.length} completed</small></div>
    <ol class="ol">${ids.map((id) => { const x = MODS[id], me = id === m.id; return `<li class="${me ? 'me' : ''}"${x && BR[x.br] ? ` data-fam="${BR[x.br].f}"` : ''}><a href="${slug(id)}"${me ? ' aria-current="true"' : ''}>${x ? `<i class="st-dot ${isDone(id) ? 'd' : ''}"></i>` : `<i class="pi ${isDone(id) ? 'd' : ''}">${icon('projects')}</i>`}<span>${x ? `${id} ${esc(x.title)}` : id === 'C' ? 'Capstone project' : `Project ${id[1]}`}${isDone(id) ? vh(', completed') : ''}</span></a>${me ? `<ol class="steps">${[['over', 'Overview'], ...steps].map(([k, n]) => `<li data-st="${k}" class="${st[k] ? 'd' : ''}"><a href="${stepAt(id, k)}" data-jump="${k}">${icon(STEPICON[k])}<span class="nm">${n}</span><span class="vh">${st[k] ? ', done' : ''}</span><span class="ck">${icon('check')}</span></a></li>`).join('')}</ol>` : ''}</li>`; }).join('')}</ol></nav>`; };

  /* A lesson shows its overview and then one step at a time, or everything on one page. Both draw the same steps, so nothing is lost when you switch. */
  const wireGuess = (root, id, p, onDone) => { const b = $('[data-guess]', root); if (b) window.GUESS.wire(b, p, { done: !!(S.mods[id] || { s: {} }).s.play, kept: S.guess[id], onGuess: (g) => { if (g.skip) delete S.guess[id]; else S.guess[id] = { t: g.t, ok: g.ok ? 1 : 0, head: g.head, reply: g.reply }; S.last = id; save(); }, onDone }); };
  P.module = (id, want) => {
    const m = MODS[id];
    if (!m.idea) return [W(head(esc(m.title), 'This lesson did not load. Check your connection and reload the page. Your progress is safe.', { crumbs: crumbs(['Course content', '#syllabus'], [id]) }) + '<button type="button" class="btn main" id="again">Reload the page</button>'), (root) => $('#again', root).addEventListener('click', () => location.reload())];
    const st = M(id).s, one = S.view !== 'page', steps = stepsOf(m), b = has(m).build, nx = after(id), n0 = doneSteps(m), full = [['over', 'Overview'], ...steps];
    const start = (full.find(([k]) => k === (want === 'try' ? 'idea' : want)) || (n0 && steps.find(([k]) => !st[k])) || full[0])[0];
    const sec = (k, inner) => { const n = steps.findIndex((s) => s[0] === k); if (n < 0) return ''; return `<section class="step" id="s-${k}" aria-labelledby="h-${k}"${one && k !== start ? ' hidden' : ''}><header><p class="stepno">Step ${n + 1} of ${steps.length}</p><h2 id="h-${k}" tabindex="-1">${steps[n][1]}</h2>${one ? '' : `<label class="tick"><input type="checkbox" data-tick="${k}"${st[k] ? ' checked' : ''}><span>Completed${vh(': ' + steps[n][1])}</span></label>`}<p class="todo">${guide[k](m)}</p></header>${inner}</section>`; };
    const over = `<section class="step" id="s-over" aria-labelledby="h-over"${one && start !== 'over' ? ' hidden' : ''}><header><h2 id="h-over" tabindex="-1">About this lesson</h2></header><div class="prose">${md(m.intro || '')}<p><b>After this lesson you can</b> ${esc(youCan(m))}.</p></div>
      <h3 class="gapt2">What you will do</h3><ol class="plan">${steps.map(([k, n]) => `<li><a href="${stepAt(id, k)}" data-jump="${k}">${icon(STEPICON[k])}<span><b>${n}</b><small>${inStep[k](m)}</small></span>${st[k] ? `<span class="tagd">${icon('check')}Completed</span>` : ''}</a></li>`).join('')}</ol></section>`;
    return [`<div class="player${one ? ' oneup' : ''}" data-fam="${BR[m.br].f}"><button type="button" class="obar" id="obar" aria-expanded="false" aria-controls="outline">${icon('menu')}<span id="obt">Lesson ${id}</span>${icon('down')}</button>${outline(m, steps, st)}
      <div class="lesson"><div class="lbody"><header class="lh"><p class="lw">${modName(m.stage)}</p><h1 tabindex="-1">${id}&ensp;${esc(m.title)}</h1></header>
      ${over}
      ${sec('idea', `<div class="prose">${md(m.idea)}</div>${m.try ? `<div class="stack quick" data-try role="group" aria-labelledby="tryq"><h3>Quick check</h3><p class="ask" id="tryq">${inline(m.try.q)}</p>${options(m.try.a)}<div class="says" role="status"></div></div>` : ''}`)}
      ${m.play ? sec('play', window.GUESS.box(m.play)) : ''}
      ${m.watch.length ? sec('watch', vids(m.watch) + reads(m.read)) : ''}
      ${b ? sec('build', `<div class="many">${m.code.map((c, i) => codeBox(c, id + '#' + i, i)).join('')}${m.sql ? '<div class="sqlbox" id="sqlbox"></div>' : ''}${m.todo ? `<div class="lab"><h3>${inline(m.todo.t)}</h3><div class="prose">${md(m.todo.body)}</div></div>` : ''}${m.lab.map(labBox).join('')}</div>`) : ''}
      ${m.quiz.length ? sec('quiz', `${m.quiz.map((q, i) => question(q, i + 1)).join('')}<div id="score" role="status"></div>`) : ''}
      ${m.back ? sec('back', `<div class="stack wide-s"><label class="ask" for="note">${inline(m.back.q)}</label><textarea class="txt" id="note" aria-describedby="noteh">${esc(S.notes[id] || '')}</textarea><p class="help" id="noteh">Your answer is saved in this browser as you type.</p><button type="button" class="btn" id="sample" aria-expanded="false" aria-controls="sampletext">Show an example answer</button><div class="say" id="sampletext" hidden>${inline(m.back.s)}</div></div>`) : ''}
      ${m.more ? `<section class="prose step more"${one && start !== steps[steps.length - 1][0] ? ' hidden' : ''}><h2 class="h3">Going further</h2>${md(m.more)}</section>` : ''}
      <p class="sm viewas"><button type="button" class="link" id="view">${one ? 'Show all steps on one page' : 'Show one step at a time'}</button></p></div>
      <div class="pager" id="end">${one ? '' : `<span></span><button type="button" class="btn ${isDone(id) ? '' : 'main'}" id="fin">${isDone(id) ? 'Mark lesson as not completed' : 'Finish lesson'}</button>`}</div></div></div>`,
    (root) => {
      document.body.classList.add('inlesson');
      const obar = $('#obar', root), pane = $('#outline', root), openPane = (on) => { pane.classList.toggle('open', on); obar.setAttribute('aria-expanded', on); };
      obar.addEventListener('click', () => openPane(!pane.classList.contains('open'))); pane.addEventListener('click', (e) => { if (e.target.closest('a')) openPane(false); }); root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pane.classList.contains('open')) { openPane(false); obar.focus(); } });
      let at = start; const done = () => { const x = M(id); x.done = Date.now(); S.last = id; count(); save(); location.hash = stepAt(id, 'end'); };
      if (one) {
        /* The bar at the bottom: back on the left, forward on the right, always in the same place. Steps that check themselves say what is still missing. */
        const own = { play: 'Complete the tasks in the figure to finish this step.', quiz: `Answer all ${m.quiz.length} questions to finish this step.` }, foot = () => {
          const i = full.findIndex(([k]) => k === at), to = full[i + 1], was = full[i - 1], ok = at === 'over' || !!M(id).s[at], open = own[at] && !ok;
          const e = $('#end', root), had = e.contains(document.activeElement) && document.activeElement.id;
          const label = at === 'over' ? (doneSteps(m) ? 'Continue lesson' : 'Start lesson') : !to ? (isDone(id) ? 'Lesson summary' : 'Finish lesson') : ok ? `Next: ${to[1]}` : open ? `Skip to ${to[1]}` : 'Complete and continue';
          e.innerHTML = `${was ? `<a class="btn" id="prev" href="${stepAt(id, was[0])}">${icon('left')}<span>${was[1]}</span></a>` : `<a class="btn" id="prev" href="#stage-${m.stage.n}">${icon('left')}<span>Course content</span></a>`}<span class="pm">${open ? own[at] : ok && at !== 'over' ? `${icon('check')}Step completed` : ''}</span><button type="button" class="btn ${open ? '' : 'main'}" id="on">${label}${icon('right')}</button>`;
          $('#on', e).addEventListener('click', () => { if (!ok && !open && at !== 'back') tick(id, at); if (at === 'over') { const s = steps.find(([k]) => !M(id).s[k]) || steps[0]; location.hash = stepAt(id, s[0]); } else if (to) location.hash = stepAt(id, to[0]); else if (isDone(id)) location.hash = stepAt(id, 'end'); else done(); }); /* explaining it back counts when something is written */
          if (had && $('#' + had, e)) $('#' + had, e).focus({ preventScroll: true });
        };
        const show = (k) => { at = full.some(([x]) => x === k) ? k : at; const i = full.findIndex(([x]) => x === at); $('#obt', root).textContent = `Lesson ${id}, ${i ? `step ${i} of ${steps.length}: ${full[i][1]}` : 'overview'}`; $$('.step[id]', root).forEach((x) => { x.hidden = x.id !== 's-' + at; }); const more = $('.more', root); if (more) more.hidden = at !== steps[steps.length - 1][0]; $$('.steps a', root).forEach((a) => (a.dataset.jump === at ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))); if (window.stopPy) window.stopPy(); closeTerm(); foot(); boxes(root); document.title = `${full[i][1]} · ${m.title} · ${SITE}`; };
        stepped = { id, foot, show }; show(at); if (!want) setState({}, stepAt(id, at));
      } else $('#fin', root).addEventListener('click', () => { const x = M(id); if (!x.done) return done(); x.done = 0; save(); refresh('#fin'); toast(`Lesson ${id} is marked as not completed`, 'Undo', () => { M(id).done = Date.now(); save(); back(slug(id)); }); });
      $('#view', root).addEventListener('click', () => { S.view = one ? 'page' : 'step'; save(); refresh('#view'); toast(one ? 'All steps are now on one page' : 'You now see one step at a time', 'Undo', () => { S.view = one ? 'step' : 'page'; save(); refresh(); }); });
      const T = $('[data-try]', root); if (T) T.addEventListener('click', (e) => { const o = e.target.closest('.opt'); if (!o || o.getAttribute('aria-disabled')) return; const i = +o.dataset.i; reveal(T, m.try.a, i); $('.says', T).innerHTML = verdict(m.try.a[i].ok, [m.try.a[i].f]); math(T); });
      $$('[data-tick]', root).forEach((c) => c.addEventListener('change', () => tick(id, c.dataset.tick, c.checked)));
      wireVids(root); if (m.play) wireGuess(root, id, m.play, () => tick(id, 'play'));
      wireCode(root, (k) => m.code[k], () => { if (!m.lab.length && !m.sql) tick(id, 'build'); }); if (m.sql) sqlDrill($('#sqlbox', root), () => tick(id, 'build'));
      let n = 0, good = 0; const quiz = $('#s-quiz', root); if (quiz) wireQ(quiz, (q, right) => { record(q, right); n++; good += right; if (n === m.quiz.length) { const miss = n - good; M(id).quiz = [good, n]; $('#score', root).innerHTML = `<p class="say"><b>You got ${good} of ${n} right.</b> ${miss ? `${miss === 1 ? 'The question' : `The ${miss} questions`} you got wrong will be on the Review page tomorrow.` : 'You can move on.'}</p>`; tick(id, 'quiz'); save(); } });
      const note = $('#note', root); if (note) { note.addEventListener('input', () => { S.notes[id] = note.value; save(); if (note.value.trim().length > 60) tick(id, 'back'); }); toggles($('#sample', root), $('#sampletext', root), 'Show an example answer', 'Hide the example answer'); }
    }];
  };
  /* The end of a lesson: that it is completed, how the quiz went, and what comes next. */
  P.finish = (id) => {
    const m = MODS[id]; if (!isDone(id) || !m.idea) return P.module(id); const x = M(id), steps = stepsOf(m), open = steps.filter(([k]) => !x.s[k]), nx = after(id), nm = nx && MODS[nx], ids = partsOf(m.stage), nd = ids.filter(isDone).length, [good, n] = x.quiz || [], miss = n - good;
    const last = ids.every(isDone), facts = [n ? `Quiz: ${good} of ${n} right. ${miss ? `The ${miss === 1 ? 'question' : 'questions'} you got wrong will be on the Review page tomorrow.` : ''}` : '', open.length ? `Not completed yet: ${open.map(([k, t]) => `<a href="${stepAt(id, k)}">${t}</a>`).join(', ')}. You can do ${open.length > 1 ? 'these' : 'this'} at any time.` : 'You completed every step.'].filter(Boolean);
    return [`<div class="player" data-fam="${BR[m.br].f}">${outline(m, steps, x.s)}<div class="lesson"><div class="lbody"><header class="lh"><p class="lw okd">${icon('check')}Lesson ${id} completed</p><h1 tabindex="-1">${esc(m.title)}</h1></header>
      <div class="stack"><p class="lead">You can now ${esc(youCan(m))}.</p><ul class="facts">${facts.map((t) => `<li>${t}</li>`).join('')}</ul><p class="mut">${last ? `You completed module ${m.stage.n}, ${esc(m.stage.name)}.` : `Module ${m.stage.n}, ${esc(m.stage.name)}: ${nd} of ${ids.length} completed.`}</p></div>
      ${nx ? `<section class="now nextup"${nm ? ` data-fam="${BR[nm.br].f}"` : ''}><p class="up">Next ${nm ? 'lesson' : 'is a project'}</p><h2>${nm ? `${nx}&ensp;${esc(nm.title)}` : esc(nameOf(nx))}</h2>${nm ? `<p>After this lesson you can ${esc(youCan(nm))}.</p>` : inPlace(nx.replace('P', '')) ? `<p>${esc(inPlace(nx.replace('P', '')).out)}.</p>` : '<p>First you choose a theme for your projects.</p>'}<a class="btn main big" href="${slug(nx)}">${nm ? `Start lesson ${nx}` : 'Open the project'}${icon('right')}</a></section>` : '<p class="sec"><a class="btn main big" href="#progress">See your progress</a></p>'}
      <p class="sec"><a href="#route">Go to the home page</a></p></div></div></div>`];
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
      box.innerHTML = `<h3>SQL questions about Calgary’s 311 requests</h3><div class="prose"><p>311 is the number residents call to ask the city for something, such as fixing a pothole. The practice database has two tables. <b>requests</b> has the columns id, requested, closed, status, source, dept, service and comm_code. <b>communities</b> has comm_code, name, class, sector, ward and population. Dates are written as 2026-05-01, and <code>closed</code> is empty while a request is still open.</p></div>
        <details${open ? ' open' : ''}><summary>${icon('down')}All ${Q.length} questions, ${solved()} solved</summary><div><div class="dots">${Q.map((x, i) => `<button type="button" class="${S.sql[i] ? 'd' : ''}"${i === k ? ' aria-current="true"' : ''} data-k="${i}" aria-label="Question ${i + 1}${S.sql[i] ? ', solved' : ''}">${S.sql[i] ? icon('check') : i + 1}</button>`).join('')}</div></div></details>
        <div class="stack" role="group" aria-labelledby="sqlq"><p class="up" id="sqln">Question ${k + 1} of ${Q.length}: ${esc(q.topic)}</p><p class="ask" id="sqlq" tabindex="-1">${inline(q.q)}</p></div>
        <div class="field"><label for="sqlin">Your query</label><textarea class="codein" id="sqlin" spellcheck="false" autocapitalize="off" aria-describedby="sqlh">${esc(S.code[key] || 'SELECT ')}</textarea><p class="help keys" id="sqlh">${MAC ? '⌘' : 'Ctrl'} + Enter runs it.</p></div>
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
        if (a === 'show') { own.keep(key, ta.value, ['SELECT', q.sql]); put(q.sql, 'This is an example answer. Read it, then run it.' + (own.has(key) ? ' Your own query is saved.' : '')); }
        if (a === 'mine') { const back = own.back(key); own.keep(key, ta.value, ['SELECT', q.sql]); put(back, 'This is your own query again.'); ta.focus(); }
        if (a === 'next') { k = Math.min(Q.length - 1, k + 1); draw(true); }
        if (a === 'run' && run.getAttribute('aria-busy') !== 'true') {
          run.setAttribute('aria-busy', 'true'); const slow = setTimeout(() => { st.textContent = 'Loading the practice database …'; }, 1000), off = () => { clearTimeout(slow); run.removeAttribute('aria-busy'); };
          try { await window.openDb(); } catch (err) { off(); st.textContent = ''; res.innerHTML = '<p class="say"><b class="no">The practice database didn’t load.</b> Check your connection, then run it again. Your query is kept.</p>'; return; }
          try {
            const mine = await window.runSql(ta.value), want = await window.runSql(q.sql), cols = mine.columns.length === want.columns.length, same = cols && norm(mine, q.ord) === norm(want, q.ord); off(); st.textContent = '';
            const why = same ? inline(q.why || '') : !cols ? `Your result has ${many(mine.columns.length, 'column')}, but it should have ${want.columns.length}.` : mine.values.length !== want.values.length ? `Your result has ${many(mine.values.length, 'row')}, but it should have ${want.values.length}.` : 'The number of rows and columns is right, but some values are different' + (q.ord ? ', or the order is.' : '.');
            if (same && !S.sql[k]) { S.sql[k] = 1; count(); save(); const d = $(`[data-k="${k}"]`, box); if (d) { d.classList.add('d'); d.innerHTML = icon('check'); d.setAttribute('aria-label', `Question ${k + 1}, solved`); } if (solved() === Q.length) onAll(); }
            res.innerHTML = `<p class="say"><b class="${same ? 'ok' : 'no'}">${same ? 'Correct.' : 'Not correct yet.'}</b> ${why}</p>${same && k < Q.length - 1 ? `<button type="button" class="btn" data-a="next">Next question</button>` : ''}${show(mine)}`; boxes(res);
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
    const show = () => `<h2 class="h3">Your projects in ${STREAMS[at].name.toLowerCase()}</h2><ol class="stops6">${titles().map((p) => `<li><b>${esc(p.title)}</b><small>${esc(p.data)}</small></li>`).join('')}<li><b>${esc(PROJ[6].title)}</b><small>This project is the same in every theme</small></li></ol><p class="sm">After these you do the capstone, where you work on a question of your own.</p>`;
    return [W(`${head(now ? 'Change your project theme' : 'Choose a project theme', `${n ? `Project ${n} is next. ` : ''}Projects 1 to 5 follow the theme you choose here. All three themes teach the same skills, so choose the one that interests you most.`, now ? { crumbs: crumbs(['Projects', '#projects'], ['Change theme']) } : {})}
      <div class="split even"><div class="stack"><fieldset class="choices"><legend class="vh">Project theme</legend>${O.streams.map(([id, name, say]) => `<label class="choice"><input type="radio" name="stream" value="${id}"${id === at ? ' checked' : ''}><span><b>${name}</b><small>${say}</small></span></label>`).join('')}</fieldset>
      <div class="row far"><button type="button" class="btn main" id="take">${main()}</button></div><p class="sm">${now ? 'Projects you have completed stay completed.' : 'You can change your theme later. Projects you have completed stay completed.'}</p></div>
      <section class="lab" id="its">${show()}</section></div>`), (root) => {
      root.addEventListener('change', (e) => { if (e.target.name !== 'stream') return; at = e.target.value; $('#its', root).innerHTML = show(); $('#take', root).textContent = main(); });
      $('#take', root).addEventListener('click', () => {
        const was = S.stream, to = n ? '#p' + n : '#projects'; S.stream = at; save(); if (was !== at) toast(`Your project theme is now ${STREAMS[at].name.toLowerCase()}`, 'Undo', () => { if (was) S.stream = was; else delete S.stream; save(); if (/^#(p\d|projects|streams.*)$/.test(location.hash)) location.hash = '#streams'; refresh(); });
        if (location.hash === to) { refresh(); window.scrollTo(0, 0); $('h1', $('#main')).focus({ preventScroll: true }); } else location.hash = to;
      });
    }];
  };
  P.projects = () => (stream() ? [W(head('Projects', `Your theme is ${stream().name.toLowerCase()}. There are six projects with real data, followed by a capstone. Each project has the same six steps: ask, prepare, process, analyze, share and act.`, { extra: '<p><a href="#streams">Change your project theme</a></p>' }) + projRows())] : P.streams());
  const addr = (p) => `#p${p.at}${p.stream ? '-' + p.stream : p.at === '3' ? '-football' : ''}`;
  P.project = (id) => {
    const p = PROJ[id], r = R(id), name = id === 'C' ? 'The capstone' : 'Project ' + p.at, me = id === 'C' ? '#capstone' : fills(p.at) === id ? '#p' + p.at : addr(p), other = p.stream && p.stream !== S.stream;
    const full = (i) => p.phases[i].tasks.length > 0 && p.phases[i].tasks.every((_, j) => r.t[i + '.' + j]);
    return [W(`<div class="split"><div>${head(esc(p.title), '', { crumbs: crumbs(['Projects', '#projects'], [id === 'C' ? 'Capstone' : 'Project ' + p.at]), up: `${p.stream ? STREAMS[p.stream].name + ', module ' : 'Module '}${p.stage.n}`, extra: `<ul class="fams" aria-label="Subjects this project uses">${p.br.map((b) => `<li>${fam(b)}</li>`).join('')}</ul>${other && stream() ? `<p class="sm">In your theme, ${stream().name.toLowerCase()}, project ${p.at} is <a href="${addr(PROJ[stream().has[p.at]])}">${esc(PROJ[stream().has[p.at]].title)}</a></p>` : ''}` })}<div class="prose">${md(p.brief)}</div></div>
      <aside class="stack data" aria-labelledby="datah"><h2 class="h3" id="datah">Data for this project</h2><ul class="side">${p.links.map(([t, u, n]) => `<li><a class="h3" href="${u}"${OUT}>${esc(t)}</a>${n ? `<p class="sm">${inline(n)}</p>` : ''}</li>`).join('')}</ul>${p.file ? `<a class="btn soft" href="${colab(p.file)}"${OUT}>Open the starter notebook in Colab${icon('out')}${NEWTAB}</a>${notYet(p.file, 'This opens')}` : ''}</aside></div>
      ${p.guess ? `<section class="sec" id="first"><h2 class="gap">What do you expect?</h2><p class="mut gap">Draw what you think the data will show. Then compare it with the real numbers.</p>${window.GUESS.sketch(p.guess)}</section>` : ''}
      <section class="sec"><h2 class="gap">What to do</h2><p class="mut gap">Work through these ${p.phases.length} steps in order, and tick each task when you have finished it.</p><ol class="phases">${p.phases.map((f, i) => `<li class="phase ${full(i) ? 'd' : ''}" data-ph="${i}"><i aria-hidden="true"><span>${i + 1}</span>${icon('check')}</i><div><h3>${esc(f.n)}</h3><div class="prose">${md(f.text)}</div><ul class="tasks">${f.tasks.map((t, j) => `<li><label class="task"><input type="checkbox" data-t="${i}.${j}"${r.t[i + '.' + j] ? ' checked' : ''}><span>${inline(t)}</span></label></li>`).join('')}</ul><p><b>Result of this step:</b> ${inline(f.hand)}</p>${f.hint ? `<details><summary>${icon('down')}Show a hint</summary><div class="prose">${md(f.hint)}</div></details>` : ''}</div></li>`).join('')}</ol></section>
      <section class="sec"><h2>Assess your work</h2><p class="mut gap">Compare your project with this table and choose the level that fits best in each row.</p><div class="scroll"><table class="words marks"><thead><tr><th scope="col">Criterion</th><th scope="col">Needs work</th><th scope="col">Good</th><th scope="col">Very good</th></tr></thead><tbody>${p.rubric.map((x, i) => `<tr role="radiogroup" aria-labelledby="mk-${i}"><th scope="row" id="mk-${i}">${esc(x[0])}</th>${[1, 2, 3].map((k) => `<td data-l="${['Needs work', 'Good', 'Very good'][k - 1]}"><label class="task"><input type="radio" name="r${i}" data-r="${i}" value="${k}"${r.score[i] == k ? ' checked' : ''}><span>${inline(x[k])}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      ${p.next ? `<section class="sec prose"><h2>Going further</h2>${md(p.next)}</section>` : ''}
      <div class="end"><button type="button" class="btn ${r.done ? '' : 'main'}" id="fin">${r.done ? 'Mark project as not completed' : 'Mark project as completed'}</button><span class="sm">After that, add your main finding and your links on the <a href="#progress">Progress page</a>. They become your portfolio.</span></div>`),
    (root) => {
      if (p.guess) window.GUESS.wireSketch($('#first', root), p.guess);
      root.addEventListener('change', (e) => { const d = e.target.dataset, x = R(id); if (d.t) { x.t[d.t] = e.target.checked ? 1 : 0; if (e.target.checked) count(); const i = d.t.split('.')[0]; $(`[data-ph="${i}"]`, root).classList.toggle('d', p.phases[i].tasks.every((_, j) => x.t[i + '.' + j])); } if (d.r) x.score[d.r] = +e.target.value; save(); });
      $('#fin', root).addEventListener('click', () => {
        const x = R(id); if (x.done) { x.done = 0; save(); refresh('#fin'); toast(`${name} is marked as not completed`, 'Undo', () => { R(id).done = Date.now(); save(); back(me); }); return; }
        x.done = Date.now(); count(); save(); toast(`${name} is completed`, 'Undo', () => { R(id).done = 0; save(); back(me); }); location.hash = '#progress';
      });
    }];
  };

  P.directions = () => [W(head('Choose a specialization', `Here you apply what you have learned to one field. Choose one of the five. Each has three short lessons and a small project.${stream() ? ' The first one fits your project theme.' : ''}`) + dirCards())];
  P.direction = (id) => {
    const d = C.dirs[id], x = () => M('d:' + id), dn = !!x().done;
    return [W(`${head(esc(d.title), '', { crumbs: crumbs(['Course content', '#syllabus'], ['Specializations', '#directions'], [esc(d.title)]), extra: `<div class="prose short mut">${md(d.intro)}</div>${dn ? DONE : ''}` })}
      ${d.mods.map((m, i) => `<section class="sec"><h2 class="gap">${i + 1}&ensp;${esc(m.title)}</h2><div class="many"><div class="prose">${md(m.idea)}</div>${m.play ? window.GUESS.box(m.play) : ''}${m.watch.length || m.read.length ? `<div>${m.watch.length ? vids(m.watch) : ''}${reads(m.read)}</div>` : ''}${m.code.map((c, k) => codeBox(c, m.id + '#' + k, i * 10 + k)).join('')}${m.quiz.length ? `<div>${m.quiz.map((q) => question(q)).join('')}</div>` : ''}</div></section>`).join('')}
      <section class="sec lab"><h2>Project: ${esc(d.project.t)}</h2><div class="prose">${md(d.project.body)}</div>${d.project.file ? `<a class="btn soft" href="${colab(d.project.file)}"${OUT}>Open the starter notebook in Colab${icon('out')}${NEWTAB}</a>${notYet(d.project.file, 'This opens')}` : ''}</section>
      <div class="end"><button type="button" class="btn ${dn ? '' : 'main'}" id="fin">${dn ? 'Mark specialization as not completed' : 'Finish specialization'}</button></div>`),
    (root) => {
      wireVids(root); const p = d.mods.find((y) => y.play); if (p) wireGuess(root, p.id, p.play, () => tick(p.id, 'play')); wireQ(root, record); wireCode(root, (k) => d.mods[Math.floor(k / 10)].code[k % 10]);
      $('#fin', root).addEventListener('click', () => { const was = x().done; x().done = was ? 0 : Date.now(); save(); refresh('#fin'); toast(was ? `${d.title} is marked as not completed` : `${d.title} is completed`, 'Undo', () => { x().done = was; save(); back('#d-' + id); }); });
    }];
  };

  P.placement = (n) => {
    const S7 = O.stages.filter((s) => s.n >= 1 && s.n <= 7);
    const qsOf = (s) => s.mods.flatMap(([id]) => (MODS[id].quiz || []).filter((q) => q.place).slice(0, 2).map((q) => [id, q]));
    if (n === undefined) return [W(`${head('Placement test', 'This optional test shows which lessons you can skip. It has two questions per lesson. If you answer both correctly, the lesson is marked as completed. Choose “Not sure” if you do not know an answer.', { crumbs: crumbs(['Course content', '#syllabus'], ['Placement test']) })}
      <div class="cards">${S7.map((s) => { const d = s.mods.filter((m) => isDone(m[0])).length, t = S.place[s.n], at = t && !t.end && t.picks.length; return `<a class="card" href="#placement-${s.n}"><h2 class="h3">Module ${s.n}: ${esc(s.name)}</h2><p>${s.mods.length * 2} questions about ${s.mods.length} lessons</p>${at ? `<span class="chip">At question ${t.k + 1} of ${qsOf(s).length}</span>` : d ? `<span class="done">${icon('check')}${d} of ${s.mods.length} completed</span>` : ''}</a>`; }).join('')}</div>`), () => { const x = M('0.1'); if (!x.done) { x.done = Date.now(); save(); } }];
    const s = O.stages[n], qs = qsOf(s);
    return [W(`${head(esc(s.name), '', { crumbs: crumbs(['Course content', '#syllabus'], ['Placement test', '#placement'], ['Module ' + n]) })}<div id="pq"></div>`), (root) => {
      const box = $('#pq', root), T = () => (S.place[n] = S.place[n] || { picks: [], k: 0 });
      const draw = (focus) => {
        const t = T();
        if (t.k >= qs.length) {
          const got = {}; qs.forEach(([id, q], i) => { if (t.picks[i] >= 0 && q.a[t.picks[i]].ok) got[id] = (got[id] || 0) + 1; });
          const pass = s.mods.filter(([id]) => got[id] === 2); if (!t.end) { t.end = Date.now(); pass.forEach(([id]) => { const x = M(id); if (!x.done) { x.done = Date.now(); x.cleared = 1; } }); save(); }
          box.innerHTML = `<div class="stack"><h2 tabindex="-1" id="ph">${pass.length === s.mods.length ? 'You can skip this module.' : pass.length ? `You can skip ${pass.length} of ${s.mods.length} lessons.` : 'Take all lessons in this module.'}</h2><p>${pass.length === s.mods.length ? 'All its lessons are now marked as completed.' : pass.length ? 'These lessons are now marked as completed. Take the others as usual.' : 'You did not answer both questions correctly for any lesson.'}</p><ul class="checks">${s.mods.map(([id, title]) => `<li class="${got[id] === 2 ? '' : 'todo'}">${icon(got[id] === 2 ? 'check' : 'right')}<span><a href="${slug(id)}">${id} ${esc(title)}</a>${got[id] === 2 ? ', completed' : ', take this lesson'}</span></li>`).join('')}</ul><div class="row far"><a class="btn main" href="#route">Back to the home page</a><a href="#placement">Test another module</a><button type="button" class="btn quiet" id="again">Take the test again</button></div></div>`;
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
    const ids = due(), up = nextDue(), later = up ? `The next question is due on ${date(up.due)}.` : '';
    if (!ids.length) return [W(`${head('Review', 'You have no questions to review today.')}<div class="stack"><p>${later || 'When you get a quiz question wrong, it appears here the next day, and again after 7 and 30 days.'}</p><a class="btn main" href="#route">Back to the home page</a></div>`)];
    return [W(`${head('Review', `You got ${ids.length === 1 ? 'this question' : `these ${ids.length} questions`} wrong before. If you answer correctly now, the question comes back later. If not, it comes back tomorrow.`)}<div class="narrow">${ids.map((i, n) => { const [id] = i.split('/'), m = MODS[id]; return question(findQ(i), n + 1, m ? `<p>${fam(m.br, `, lesson ${id}`)}</p>` : ''); }).join('')}<div id="left" role="status"></div></div>`), (root) => {
      let n = 0, good = 0; wireQ(root, (q, right) => { record(q, right); n++; good += right; if (n < ids.length) return; const u = nextDue(); $('#left', root).innerHTML = `<div class="empty"><h2>You finished today’s review</h2><p>You got ${good} of ${n} right.${u ? ` The next question is due on ${date(u.due)}.` : ''}</p><a class="btn main" href="#route">Back to the home page</a></div>`; });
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
    return [W(`${head('Glossary', `The meaning of ${l.length} terms used in the lessons. You can also <a href="#search">search the whole course</a>.`)}${az.map((c) => `<section class="letter" aria-labelledby="az-${c}"><h2 class="h3" id="az-${c}">${c}</h2><dl>${l.filter((w) => w.t[0] === c).map((w) => `<div><dt>${inline(w.t)}</dt><dd>${inline(w.d)} <a href="${w.href}">${esc(w.where)}</a></dd></div>`).join('')}</dl></section>`).join('')}`)];
  };
  /* What people call things, and what the course calls them. */
  const ALSO = { visualization: 'chart', visualisation: 'chart', dataviz: 'chart', plot: 'chart', dashboarding: 'dashboard', ml: 'machine learning', llm: 'language model', llms: 'language model', gpt: 'language model', nlp: 'language', stats: 'statistics', math: 'maths', significance: 'p-value', imputation: 'missing', etl: 'pipeline', elt: 'pipeline', containers: 'docker', clustering: 'group', gis: 'spatial', maps: 'spatial', geospatial: 'spatial', 'ab': 'a/b', leakage: 'leak', theme: 'light or dark', dark: 'light or dark', export: 'backup', normal: 'normal' };
  let index = null;
  const makeIndex = () => {
    if (index) return index; const L = [], strip = (t) => t.replace(/\{\{(.+?)::.+?\}\}/g, '$1').replace(/\$+[^$]*\$+/g, ' ').replace(/[`*#|]/g, ' ');
    const add = (kind, t, sub, href, text = '', more = {}) => L.push({ kind, t, sub, href, a: wordsOf(t), b: wordsOf(sub), c: wordsOf(text), ...more });
    Object.values(MODS).forEach((m) => {
      if (m.id === '0.1') { add('page', 'Placement test', 'Find out which lessons you can skip', '#placement'); return; }
      add('lesson', `${m.id} ${m.title}`, m.can, slug(m.id), strip([m.idea, m.play ? `${m.play.body} ${m.play.q} ${m.play.why}` : '', ...(m.code || []).map((c) => c.task), ...(m.quiz || []).map((q) => q.q)].join(' ')), { done: isDone(m.id) });
      for (const x of (m.idea || '').matchAll(/^### (.+)$/gm)) add('part', strip(x[1]).trim(), `In ${m.id} ${m.title}`, stepAt(m.id, 'idea'));
      (m.code || []).forEach((c) => { const x = c.task.match(/^### (.+)$/m); if (x) add('part', strip(x[1]).trim(), `Exercise in ${m.id} ${m.title}`, stepAt(m.id, 'build')); });
      (m.lab || []).forEach((l) => add('part', l.t, `Notebook in ${m.id} ${m.title}`, stepAt(m.id, 'build'), l.body));
    });
    Object.values(C.dirs).forEach((d) => { add('lesson', d.title, d.covers, '#d-' + d.id, d.mods.map((m) => m.title + ' ' + strip(m.idea || '')).join(' ')); d.mods.forEach((m) => add('part', m.title, `Specialization: ${d.title}`, '#d-' + d.id)); });
    Object.values(PROJ).forEach((p) => add('project', p.title, p.data + '. ' + p.out, p.id === 'C' ? '#capstone' : addr(p), typeof p.brief === 'string' ? strip(p.brief) : ''));
    [['Review', 'Quiz questions you got wrong', '#review'], ['Progress', 'Completed lessons and your portfolio', '#progress'], ['Settings', 'Light or dark theme, one step at a time, backup, erase my progress', '#my-settings'], ['Interview practice', 'Common interview questions with example answers', '#interview'], ['Case-study template', 'For your portfolio', '#portfolio'], ['Project theme', 'Energy and climate, city and maps, or health', '#streams'], ['About this course', 'The subjects and the sources behind them', '#start'], ['Welcome to the course', 'How the course is organized and how to use it', '#welcome'], ['Specializations', 'Finance, health, sport and more', '#directions'], ['Glossary', 'The meaning of every term', '#words']].forEach(([t, d, h]) => add('page', t, d, h));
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
        if (!v) { n.textContent = ''; out.innerHTML = `<section class="hits"><h2 class="h3">Examples</h2><div class="pick">${tries.map((t) => `<button type="button" data-try-q="${t}">${t}</button>`).join('')}</div></section><section class="hits"><h2 class="h3">Browse</h2><ul class="rows links">${[['#syllabus', 'Course content', 'All modules and lessons'], ['#words', 'Glossary', `${wordList().length} terms`], ['#library', 'Videos and reading', `${allItems().length} free videos, books and tools`]].map(([h, t, d]) => `<li><a href="${h}"><span><b>${t}</b><small>${d}</small></span>${icon('right')}</a></li>`).join('')}</ul></section>`; return; }
        const of = (...k) => l.filter((x) => k.includes(x.r.kind)), top = Math.max(0, ...l.map((x) => x.sc)), good = (x) => x.sc >= Math.min(2, top * .4), w = of('word').filter(good), le = of('lesson'), pa = of('part').filter(good), pr = of('project', 'page').filter(good), it = of('item').filter(good);
        const sets = [['Glossary', w, 3], ['Lessons', [...pa.slice(0, 4), ...le].sort((a, b) => b.sc - a.sc), 6], ['Projects and pages', pr, 4], ['Videos and reading', it, 4]].filter((x) => x[1].length).sort((a, b) => (a[0] === 'Videos and reading') - (b[0] === 'Videos and reading') || b[1][0].sc - a[1][0].sc);
        out.innerHTML = sets.map(([t, x, max]) => block(t, x, max, t === 'Videos and reading' && x.length > max ? `<p class="gapt"><a href="#library-q-${wordsOf(v).join('-')}">See all ${x.length}</a></p>` : '')).join('') || `<div class="empty"><h2>Nothing found for “${esc(v)}”</h2><p>Check the spelling, or try a shorter word.</p><a href="#words">See the glossary</a></div>`;
        n.textContent = part && sets.length ? 'No page contains all of these words. These results contain some of them.' : ''; math(out);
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
    return [W(`${head('Videos and reading', `All ${num('video')} videos and ${num('reading')} books, articles and tools used in the course. They are all free.`)}
      <form class="filters" role="search"><div class="field"><label for="find">Search</label><span class="find">${icon('search')}<input class="txt" id="find" type="search" enterkeyhint="search" autocomplete="off" placeholder="Title, author or topic" value="${esc(q0)}"></span></div>
        <div class="field"><label for="br">Subject</label><select class="txt" id="br"><option value="">All subjects</option>${O.branches.map(([k, b]) => `<option value="${k}"${k === br ? ' selected' : ''}>${b}</option>`).join('')}<option value="dir"${br === 'dir' ? ' selected' : ''}>Specializations</option></select></div>${segs('kind', 'Type', [['', 'All'], ['video', 'Videos'], ['reading', 'Reading']], kind)}</form>
      <div class="row far found"><p id="n" role="status"></p><button type="button" class="btn quiet" data-clear hidden>${icon('x')}Clear search and filters</button></div>
      <div id="shelf"><div class="scroll"><table class="stk lib"><thead><tr><th scope="col">Resource</th><th scope="col">Type</th><th scope="col">Length</th><th scope="col">Used in</th></tr></thead><tbody id="rows"></tbody></table></div><p class="more"><button type="button" class="btn" id="mr"></button></p></div><div class="empty" id="none" hidden></div>`), (root) => {
      const PAGE = 50; let shown = st.shown || PAGE, t = null; const f = $('#find', root), b = $('#br', root), k = () => $('[name=kind]:checked', root).value;
      const mark = (s, ws) => { if (!ws.length) return esc(s); const re = new RegExp('(' + ws.map((w) => w.replace(/[+]/g, '\\$&')).join('|') + ')', 'gi'); return s.split(re).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join(''); };
      const line = (r, ws) => `<tr><th scope="row"><a href="${r.u}"${OUT}>${mark(r.t, ws)}</a>${r.who ? `<span class="by">${mark(r.who, ws)}</span>` : ''}</th><td>${r.kind === 'video' ? 'Video' : 'Reading'}</td><td class="num">${r.min ? (r.min > 90 ? hrs(r.min) : r.min + '\u00a0min') : ''}</td><td data-l="Used in">${r.mods.map((m) => `<a class="dotted" href="${m.href}">${BR[m.br] ? stop(m.br) : ''}${esc(m.id)}</a>`).join(' ')}</td></tr>`;
      const draw = (from) => {
        const ws = wordsOf(f.value), base = all.filter((r) => (!k() || r.kind === k()) && (!b.value || r.mods.some((m) => m.br === b.value)));
        let l = base.filter((r) => ws.every((w) => r.text.includes(w))), close = false;
        if (!l.length && ws.length) { l = base.filter((r) => ws.every((w) => r.text.includes(w) || (w.length > 3 && r.words.some((x) => near(w, x))))); close = l.length > 0; }
        const some = l.slice(0, shown); $('#n', root).textContent = l.length ? `${close ? `No exact match for “${f.value.trim()}”. Similar results: ` : ''}${many(l.length, 'result')}${l.length > shown ? `, first ${shown} shown` : ''}` : '';
        $('#rows', root).innerHTML = some.map((r) => line(r, close ? [] : ws)).join(''); $('#shelf', root).hidden = !l.length;
        const left = l.length - some.length, mr = $('#mr', root); mr.hidden = left < 1; mr.textContent = `Show ${Math.min(PAGE, left)} more`;
        const none = $('#none', root); none.hidden = !!l.length; if (!l.length) { none.innerHTML = `<h2></h2><p>Try a shorter word or another spelling, or clear the search and filters to see all ${all.length}.</p><button type="button" class="btn" data-clear>Clear search and filters</button>`; $('h2', none).textContent = ws.length ? `Nothing found for “${f.value.trim()}”` : 'Nothing matches these filters'; announce($('h2', none).textContent); }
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
    const H = byBranch(), top = Math.max(...Object.values(H).map((x) => x.t)), d = Object.keys(MODS).filter((x) => x !== '0.1' && isDone(x)).length, pd = Object.keys(PROJ).filter(handed).sort((a, b) => (a[0] === 'C') - (b[0] === 'C') || a[0] - b[0]), six = [1, 2, 3, 4, 5, 6].filter((n) => isDone('P' + n)).length, nx = nextUp();
    const wk = [...Array(7)].map((_, i) => { const t = today() + i * DAY; return [i ? date(t, { weekday: 'short' }) : 'Today', Object.values(S.q).filter((v) => v.due && (i ? dayKey(new Date(v.due)) === dayKey(new Date(t)) : v.due <= t)).length]; }), wm = Math.max(4, ...wk.map((x) => x[1])), any = wk.some((x) => x[1]);
    const num = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`, kept = read(KEPT), theme = (() => { try { return localStorage.getItem('dss-theme') || ''; } catch (e) { return ''; } })();
    const field = (k, f, label, help, type = 'text') => `<div class="field"><label for="${f}-${k}">${label}</label>${type === 'url' ? `<input class="txt" id="${f}-${k}" type="url" inputmode="url" autocapitalize="off" spellcheck="false" data-p="${k}" data-f="${f}" value="${esc((S.proj[k] || {})[f] || '')}" aria-describedby="${f}-${k}-h">` : `<textarea class="txt short" id="${f}-${k}" rows="2" data-p="${k}" data-f="${f}" aria-describedby="${f}-${k}-h">${esc((S.proj[k] || {})[f] || '')}</textarea>`}<p class="help" id="${f}-${k}-h">${help}</p></div>`;
    return [UNKEPT + W(`${head('Progress', d || pd.length ? 'The lessons and projects you have completed so far.' : `You have not completed a lesson yet. Completed lessons and projects appear here.${nx && nx[0] !== 'P' ? ` <a href="${slug(nx)}">Go to lesson ${esc(nameOf(nx))}</a>` : ''}`)}
      <div class="nums">${num(d, `of ${Object.keys(MODS).length - 1} lessons completed`)}${num(six, 'of 6 projects completed' + (pd.includes('C') ? ', and the capstone' : ''))}</div>
      ${d ? `<section class="sec"><h2 class="gap">What you can do now</h2><ul class="cans">${Object.values(MODS).filter((m) => isDone(m.id) && m.idea).map((m) => `<li data-fam="${BR[m.br] ? BR[m.br].f : ''}">${stop(m.br)}<span>${esc(m.can)} <a href="${slug(m.id)}">${m.id}</a></span></li>`).join('')}</ul></section>` : ''}
      <section class="sec"><div class="sechead"><h2>Your portfolio</h2><a class="h3" href="#portfolio">Case-study template</a></div>${pd.length ? `<div class="cards">${pd.map((k) => `<div class="card form"><h3>${esc(PROJ[k].title)}</h3>${field(k, 'line', 'Main finding', 'One sentence that includes a number')}${field(k, 'repo', 'Link to your code', 'For example github.com/you/project', 'url')}${field(k, 'url', 'Link to your report or app', 'The address where people can open it', 'url')}</div>`).join('')}</div>` : '<p class="mut">When you complete a project, it appears here, and you can add your main finding and links. The first one is <a href="#p1">project 1</a>.</p>'}</section>
      <div class="split sec"><section><h2 class="gap">By subject</h2><ul class="brows">${O.branches.map(([k, n, f]) => `<li data-fam="${f}"><span>${n}</span><span class="bar" style="width:${100 * H[k].t / top}%"><i style="width:${H[k].t ? 100 * H[k].d / H[k].t : 0}%"></i></span><span class="num">${H[k].d} of ${H[k].t}</span></li>`).join('')}</ul></section>
      <section><h2 class="gap">Upcoming reviews</h2>${any ? `<ol class="week">${wk.map(([n, c], i) => `<li class="${i ? '' : 'now'} ${c ? '' : 'none'}"><b>${c}${vh(c === 1 ? ' question' : ' questions')}</b><i style="height:${2 + 74 * c / wm}px"></i><span>${n}</span></li>`).join('')}</ol>` : '<p class="mut">You have no questions to review in the next 7 days.</p>'}${wk[0][1] ? '<p class="gapt"><a class="btn" href="#review">Review today’s questions</a></p>' : ''}</section></div>
      <section class="sec" id="settings" aria-labelledby="seth"><h2 id="seth" tabindex="-1" class="gap">Settings</h2><div class="split even"><div class="stack set">${segs('theme', 'Light or dark', [['', 'System'], ['light', 'Light'], ['dark', 'Dark']], theme)}<p class="sm">“System” uses the setting of your device.</p>${segs('view', 'How lessons are shown', [['step', 'One step at a time'], ['page', 'All steps on one page']], S.view === 'page' ? 'page' : 'step')}</div>
      <div class="stack set"><h3>Your data</h3><p class="mut">Your progress is saved only in this browser. To move it to another computer, save a backup here and load it there.</p><div class="row"><button type="button" class="btn" id="bk">${icon(BOXED ? 'copy' : 'save')}${BOXED ? 'Copy a backup' : 'Save a backup'}</button><button type="button" class="btn" id="lb">${icon('load')}Load a backup</button><input type="file" id="ld" accept=".json,.txt" hidden aria-label="Backup file"><button type="button" class="btn quiet" id="rs">${icon('erase')}Erase my progress</button></div>
      <p class="status help" id="bs" role="status"></p><div id="bc" class="field" hidden><label for="bt">Your backup</label><textarea class="txt" id="bt" readonly></textarea><p class="help">Copy all of this text into a text file and keep the file.</p></div>
      ${kept ? `<div class="say"><p>You ${kept.why === 'erase' ? 'erased your progress' : 'loaded a backup over your progress'} on ${date(kept.at, { day: 'numeric', month: 'long', year: 'numeric' })}. The old progress is still kept here.</p><div class="row"><button type="button" class="btn quiet flush" id="kb">${icon('undo')}Bring it back</button><button type="button" class="btn quiet" id="kd">Delete it permanently</button></div></div>` : ''}</div></div></section>`), (root) => {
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
      $('#ld', root).addEventListener('change', async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j || typeof j.mods !== 'object') throw 0; swap(j, 'load'); refresh('#lb'); toast(`Backup loaded: ${many(Object.keys(MODS).filter(isDone).length, 'lesson')} completed`, 'Undo', bringBack); } catch (x) { say('That file isn’t a backup from this course. Choose the file named data-science-progress.json, or the text file you pasted it into.'); e.target.value = ''; } });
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
    return [W(`${head('Interview practice', `There are ${D.length} topics with ${D[0].cards.length} questions each. Say your answer out loud, then compare it with the example. The timer shows how long you have been speaking.`)}<div class="narrow stack wide-s"><div class="field pickone"><label for="dk">Topic</label><select class="txt" id="dk">${D.map((x, i) => `<option value="${i}"${i === d ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></div><div id="card" class="lab"></div></div>`), (root) => {
      const box = $('#card', root), keep = () => { base = `#interview-${deckSlug(D[d])}-${k + 1}`; setState({}, base); };
      const draw = (focus) => {
        clearInterval(clock); t = 0; const c = D[d].cards[k], n = D[d].cards.length;
        box.innerHTML = `<p class="sechead2 mut"><span>${esc(D[d].title)}, question ${k + 1} of ${n}</span><span class="h3 num" id="clk" role="timer">0:00</span></p><h2 class="ask" id="iq" tabindex="-1">${inline(c.q)}</h2><button type="button" class="btn main" id="see" aria-expanded="false" aria-controls="ans">Show an example answer</button><div class="prose" id="ans" hidden>${md(c.a)}</div><div class="row"><button type="button" class="btn" id="nx">${k < n - 1 ? 'Next question' : 'Back to question 1'}</button>${k ? `<button type="button" class="btn quiet" id="pv">Previous question</button>` : ''}</div>`;
        clock = setInterval(() => { if (!box.isConnected) return clearInterval(clock); t++; $('#clk', box).textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }, 1000);
        math(box); toggles($('#see', box), $('#ans', box), 'Show an example answer', 'Hide the example answer', (on) => { if (on) { clearInterval(clock); boxes(box); } });
        $('#nx', box).addEventListener('click', () => { k = (k + 1) % n; draw(true); keep(); }); if (k) $('#pv', box).addEventListener('click', () => { k--; draw(true); keep(); }); if (focus) $('#iq', box).focus({ preventScroll: true });
      };
      $('#dk', root).addEventListener('change', (e) => { d = +e.target.value; k = 0; draw(); keep(); }); draw();
    }];
  };
  P.portfolio = () => [W(`${head('Case-study template', 'Write one page per project. Hiring managers read quickly, so begin with your main result and explain it afterwards.')}<div class="split even"><section class="prose short">${md(C.caseStudy.how).replace(/<(\/?)h3>/g, (_, c) => (c ? '</h2>' : '<h2 class="h3">'))}</section><section class="stack wide-s" aria-labelledby="tph"><div class="sechead2"><h2 class="h3" id="tph">Template</h2><button type="button" class="btn main" id="cp">${icon('copy')}Copy the template</button></div><pre class="wrap"><code id="tp">${esc(C.caseStudy.template)}</code></pre></section></div>`), (root) => $('#cp', root).addEventListener('click', () => {
    const byHand = () => { const r = document.createRange(); r.selectNodeContents($('#tp', root)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('This browser blocked the copy. The template is selected, copy it yourself.'); };
    try { navigator.clipboard.writeText(C.caseStudy.template).then(() => toast('Template copied'), byHand); } catch (e) { byHand(); }
  })];

  P.more = () => [W(`${head('More')}<ul class="rows links">${[['progress', 'Progress', 'Completed lessons, your portfolio and upcoming reviews'], ['library', 'Videos and reading', 'Everything the lessons link to'], ['syllabus', 'Glossary', `The meaning of ${wordList().length} terms`, 'words'], ['interview', 'Interview practice', `${C.decks.reduce((a, d) => a + d.cards.length, 0)} common questions with example answers`], ['template', 'Case-study template', 'A one-page outline for presenting a project', 'portfolio'], ['start', 'About this course', 'The subjects and the sources behind them'], ['settings', 'Settings', 'Appearance, backup and erasing your progress', 'my-settings']].map(([ic, t, s, to = ic]) => `<li><a href="#${to}">${icon(ic)}<span><b>${t}</b><small>${s}</small></span>${icon('right')}</a></li>`).join('')}</ul>`)];
  P.missing = () => [W(`${head('This page doesn’t exist', 'Check the address for typing errors, or use one of these links.')}<div class="row far"><a class="btn main" href="#route">Go to the home page</a><a href="#syllabus">See the course content</a><a href="#search">Search the course</a></div>`)];

  /* ---------- getting around ---------- */
  /* Address, page, the main area it belongs to, and the area on phones if that differs. Names use letters, digits and hyphens only, so they also work inside Claude. */
  const PAGES = [
    [/^(?:route|main)?$/, () => P.route(), 'route'], [/^route-projects$/, () => P.projects(), 'projects'], [/^start$/, () => P.start(), 'start', 'more'],
    [/^welcome$/, () => P.welcome(), 'syllabus'], [/^syllabus$/, () => P.syllabus(), 'syllabus'], [/^stage-(\d)$/, (n) => P.syllabus(n), 'syllabus', '', (n) => `#sth-${n}`],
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
    for (const [re, make, area, phone, at] of PAGES) { const x = h.match(re); if (x) { const a = x.slice(1); return { make: () => make(...a) || P.missing(), area, phone: phone || area, at: at && at(...a), page: at ? h.replace(/^(m\d-\d)-(?!end$).*$/, '$1').replace(/^stage-\d$/, 'syllabus').replace(/^my-settings$/, 'progress') : h }; } }
    return { make: P.missing, area: '', phone: '', page: h };
  }

  let shown = null, base = '', spy = () => {}; // the page on screen, its address, and what follows the scrolling
  function draw(f) {
    if (window.stopPy) window.stopPy(); closeTerm(); closeTip(); stepped = null; document.body.classList.remove('inlesson');
    const [html, wire] = f.make(), root = document.createElement('div'); root.innerHTML = html; main.replaceChildren(root); if (wire) wire(root); math(root); boxes(root); shown = f; base = location.hash;
    $$('.nav a, .seek').forEach((a) => mark(a, f.area)); $$('.tabs a').forEach((a) => mark(a, f.phone));
    const t = $('h1', root); document.title = (t && f.page && f.page !== 'route' ? t.textContent + ' · ' : '') + SITE;
    const parts = $$('.step[id]', root), links = $$('.steps a', root);
    spy = () => { if (!links.length || !parts.length || stepped) return; let k = 0; parts.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; }); links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))); };
  }
  const mark = (a, area) => (a.dataset.area === area ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  /* the same page again after a change: place and focus stay */
  function refresh(sel) { const y = scrollY; draw(shown.page === find(location.hash).page ? find(location.hash) : shown); window.scrollTo(0, y); spy(); const el = sel && $(sel, main); if (el) el.focus({ preventScroll: true }); }
  const jump = (sel, smooth) => { const el = $(sel, main); if (!el) return false; const box = el.closest('details'); if (box) box.open = true; const near = Math.abs(el.getBoundingClientRect().top) < innerHeight; el.scrollIntoView({ behavior: smooth && near && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); /* gliding over a whole lesson takes seconds, so only short ways glide */ el.focus({ preventScroll: true }); return true; };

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
  window.courseCheck = { MODS, PROJ };
  badge(); barColour(); go(true);
})();
