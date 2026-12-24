/* Guess first, then see. A figure stays shut until you've said what you expect. Then it opens with a few things to find out,
   ticks each one when you get there, and ends with what you guessed, what it is, and why.
   The guess is one of three: an option, a number on a slider, or a line you draw. */
(function () {
  const { md, inline, esc } = window.parseCourse, { $, $$, icon, vh, announce } = window.UI;
  let uid = 0;

  /* what the learner has done to a figure so far: sliders s1, s2 …, choices p1 …, presses of button b1 …, numbers n1 …, typed text t */
  function reading(fig, presses) {
    const v = {}, num = (t) => parseFloat(String(t).replace(/[,$%\s]/g, ''));
    $$('.ctl input[type=range]', fig).forEach((x, i) => { v['s' + (i + 1)] = +x.value; });
    $$('.pick', fig).forEach((x, i) => { v['p' + (i + 1)] = [...x.children].findIndex((b) => b.getAttribute('aria-pressed') === 'true'); });
    $$('.stat b', fig).forEach((x, i) => { v['n' + (i + 1)] = num(x.textContent); });
    presses.forEach((n, i) => { v['b' + (i + 1)] = n; });
    const t = $('.ctl input.txt', fig); v.t = t ? t.value : ''; v.note = $$('.note', fig).map((x) => x.textContent).join(' ');
    return Object.assign(v, fig.state ? fig.state() : {});
  }
  const holds = (v, { k, op, v: w }) => { const x = v[k]; if (x === undefined) return false; return op === '~' ? String(x).toLowerCase().includes(w.toLowerCase()) : op === '=' ? Math.abs(x - w) < 1e-6 : op === '<=' ? x <= w + 1e-6 : op === '>=' ? x >= w - 1e-6 : op === '<' ? x < w : x > w; };

  /* ---------- a line to draw ---------- */
  function sheet(host, c) {
    const H = 272, S = 52, U = 32, B = 46, NS = 'http://www.w3.org/2000/svg', n = c.xs.length, svg = document.createElementNS(NS, 'svg'); let G = c.ys.map((y, i) => (i === c.given ? y : null)), W = 0, last = null, down = false, shown = false;
    svg.setAttribute('role', 'group'); svg.setAttribute('height', H); svg.setAttribute('aria-label', `Your line: ${c.y.toLowerCase()}, for each number on the bottom`); host.replaceChildren(svg);
    const L = 52, x = (i) => L + 8 + (W - L - S - 8) * i / (n - 1), y = (v) => U + (H - U - B) * (c.hi - v) / (c.hi - c.lo), cl = (v) => Math.max(c.lo, Math.min(c.hi, v)), show = (v) => Math.round(v).toLocaleString() + c.unit;
    const path = (V) => { let d = '', pen = false; V.forEach((v, i) => { if (v === null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; }); return d; };
    const left = () => G.filter((v) => v === null).length;
    function draw() {
      W = Math.max(260, host.clientWidth || 600); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); let s = ''; const every = Math.ceil(n / Math.max(4, Math.floor((W - 100) / 44)));
      for (let v = c.lo; v <= c.hi; v += c.step || 10) s += `<line x1="${L}" x2="${W - S + 6}" y1="${y(v)}" y2="${y(v)}" class="sm2 thin"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${show(v)}</text>`;
      s += `<text x="0" y="14">${c.y}</text><text x="${(L + W - S) / 2}" y="${H - 4}" text-anchor="middle">${c.x}</text>`;
      c.xs.forEach((t, i) => { if (i % every === 0) s += `<text x="${x(i)}" y="${H - B + 20}" text-anchor="middle">${t}</text>`; });
      s += `<path d="${path(G)}" class="yours"/>`;
      if (shown) { let a = y(G[n - 1]), b = y(c.ys[n - 1]); if (Math.abs(a - b) < 18) { const m = (a + b) / 2, up = a <= b ? 1 : -1; a = m - 9 * up; b = m + 9 * up; } s += `<path d="${path(c.ys)}" pathLength="1" class="real"/><text x="${x(n - 1) + 9}" y="${a + 5}" class="b">You</text><text x="${x(n - 1) + 9}" y="${b + 5}" class="b">Correct</text>`; }
      c.xs.forEach((t, i) => {
        const v = G[i], at = y(v === null ? c.ys[c.given] : v);
        s += i === c.given ? `<circle cx="${x(i)}" cy="${at}" r="6" class="fi"/>${shown ? '' : `<text x="${x(i)}" y="${at + 24}" text-anchor="${i ? 'middle' : 'start'}" class="b">${show(v)}</text>`}` : `<g data-i="${i}"${shown ? '' : ' tabindex="0" role="slider" aria-orientation="vertical"'} aria-label="${c.y} at ${String(t).replace('−', 'minus ')}" aria-valuemin="${c.lo}" aria-valuemax="${c.hi}" aria-valuenow="${Math.round(v === null ? c.ys[c.given] : v)}" aria-valuetext="${v === null ? 'not drawn yet' : show(v)}"><circle cx="${x(i)}" cy="${at}" r="10" class="halo"/><circle cx="${x(i)}" cy="${at}" r="${v === null ? 2.5 : 4}" class="dot"/></g>`;
      });
      if (left() === n - 1) s += `<text x="${(L + W - S) / 2}" y="${H - B - 24}" text-anchor="middle" class="b">Drag from left to right to draw your line</text>`;
      const f = document.activeElement && svg.contains(document.activeElement) ? document.activeElement.dataset.i : null; svg.innerHTML = s; if (f) { const g = svg.querySelector(`[data-i="${f}"]`); if (g) g.focus(); }
    }
    let quiet = () => {}; const put = (e) => {
      const r = svg.getBoundingClientRect(), k = W / r.width, i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) * k - x(0)) / (x(1) - x(0))))), v = cl(c.hi - ((e.clientY - r.top) * k - U) / (H - U - B) * (c.hi - c.lo));
      if (last && Math.abs(i - last.i) > 1) for (let j = Math.min(i, last.i) + 1; j < Math.max(i, last.i); j++) if (j !== c.given) G[j] = last.v + (v - last.v) * (j - last.i) / (i - last.i);
      if (i !== c.given) G[i] = v; last = { i, v }; quiet(); draw();
    };
    host.addEventListener('pointerdown', (e) => { if (shown) return; down = true; last = null; try { host.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } put(e); e.preventDefault(); });
    host.addEventListener('pointermove', (e) => { if (down && !shown) put(e); });
    ['pointerup', 'pointercancel'].forEach((t) => host.addEventListener(t, () => { down = false; last = null; }));
    host.addEventListener('keydown', (e) => { const g = e.target.closest('[data-i]'), d = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key] * (c.nudge || 1); if (!g || shown || !d) return; e.preventDefault(); const i = +g.dataset.i; G[i] = cl(Math.round(G[i] === null ? c.ys[c.given] : G[i]) + d); quiet(); draw(); });
    draw(); new ResizeObserver(() => { if (host.clientWidth && Math.abs(host.clientWidth - W) > 2) draw(); }).observe(host);
    return { left, touched: (fn) => { quiet = fn; }, off: () => G.reduce((a, v, i) => a + Math.abs(v - c.ys[i]), 0) / (n - 1), reveal: () => { shown = true; draw(); return G; } };
  }

  /* A line to draw on its own, without a figure behind it: { q, curve, say }. say gets the line that was drawn and answers in words. */
  const sketch = (p) => `<div class="guess" data-sketch><p class="ask">${inline(p.q)}</p><div class="fig wide sheet"><div></div></div><div class="row"><button type="button" class="btn" data-show>Show the correct line</button><button type="button" class="btn" data-again hidden>Draw again</button></div><p class="err" role="status"></p><div class="found" role="status"></div></div>`;
  function wireSketch(root, p) {
    const c = p.curve, show = $('[data-show]', root), again = $('[data-again]', root), e = $('.err', root), out = $('.found', root); let pad;
    const fresh = () => { const host = document.createElement('div'); $('.sheet', root).replaceChildren(host); pad = sheet(host, c); pad.touched(() => { e.textContent = ''; }); out.innerHTML = ''; }; fresh();
    show.addEventListener('click', () => { if (pad.left()) { e.textContent = empty(pad.left(), c); return; } const off = pad.off(), G = pad.reveal(); out.innerHTML = `<div class="say"><p>${inline(p.say(G, Math.round(off / 50) * 50))}</p><p class="sm">${inline(p.from)}</p></div>`; show.hidden = true; again.hidden = false; again.focus({ preventScroll: true }); });
    again.addEventListener('click', () => { fresh(); again.hidden = true; show.hidden = false; show.focus({ preventScroll: true }); });
  }
  const empty = (n, c) => (n === c.xs.length - 1 ? 'Draw your line first, then compare it.' : `Draw all the way across. ${n} ${n === 1 ? 'place is' : 'places are'} still empty.`);

  /* ---------- the box around a figure ---------- */
  const box = (p) => `<div class="many short" data-guess><div class="prose short">${md(p.body)}</div><div class="guess"></div><div data-fig="${p.fig}" hidden></div><div class="found" role="status"></div></div>`;

  /* done: it was finished before. onDone: call it when everything is found out. kept: the guess from last time, if there is one. */
  function wire(root, p, { done, kept, onGuess, onDone }) {
    const ask = $('.guess', root), fig = $('[data-fig]', root), found = $('.found', root), id = 'g' + ++uid; let guess = kept || null, seen = new Set(done ? p.finds.keys() : []), pad = null, made = false;
    const presses = [];
    function open() { // the figure appears, with the things to find out next to its controls
      if (made) return; made = true; fig.hidden = false; const f = window.FIGS[p.fig]; window.mountFig(fig, f);
      const ctl = $('.ctl', fig), list = document.createElement('div'); list.className = 'finds'; list.innerHTML = `<h3 tabindex="-1" id="${id}-f">Your tasks</h3><ul aria-labelledby="${id}-f">${p.finds.map((x, i) => `<li data-n="${i}"><i aria-hidden="true">${icon('check')}</i><span>${inline(x.t)}<span class="vh"></span></span></li>`).join('')}</ul>`; ctl.prepend(list); marks();
      const btns = $$('.row .btn', ctl); btns.forEach((b, i) => { presses[i] = 0; b.addEventListener('click', () => { presses[i]++; }); });
      let due = 0; const look = () => { cancelAnimationFrame(due); due = requestAnimationFrame(() => { const v = reading(fig, presses); let more = false; p.finds.forEach((x, i) => { if (!seen.has(i) && x.c.every((c) => holds(v, c))) { seen.add(i); more = true; } }); if (!more) return; marks(); if (seen.size === p.finds.length) { finish(true); } else announce(`Task ${seen.size} of ${p.finds.length} completed`); }); };
      ['input', 'click', 'keydown', 'change'].forEach((t) => fig.addEventListener(t, look));
    }
    const marks = () => $$('.finds li', fig).forEach((li, i) => { const on = seen.has(i); li.classList.toggle('d', on); $('.vh', li).textContent = on ? ', completed' : ''; });
    function finish(fresh) {
      const g = guess, right = g && g.ok; found.innerHTML = `<div class="say${g && !g.skip ? (right ? ' right' : ' wrong') : ''}">${g && !g.skip ? `<p><b class="${right ? 'ok' : 'no'}">${g.head}</b> ${g.reply ? inline(g.reply) : ''}</p>` : ''}<p>${inline(p.why)}</p></div>`;
      if (window.courseMath) window.courseMath(found); if (fresh && onDone) onDone();
    }
    const made1 = (g, focus = true) => { guess = g; if (onGuess) onGuess(g); told(); open(); if (focus) { const h = $(`#${id}-f`, fig); h.scrollIntoView({ block: 'nearest' }); h.focus({ preventScroll: true }); const r = fig.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) root.scrollIntoView({ block: 'start' }); } };
    const told = () => { if (p.draw && pad) { $$('.row, .err', ask).forEach((x) => x.remove()); return; } ask.innerHTML = guess && !guess.skip ? `<p class="yours"><span>${p.q ? inline(p.q) : ''}</span><b>Your answer: ${inline(guess.t)}</b></p>` : ''; };
    function question() {
      const skip = '<button type="button" class="link" data-skip>Skip the question</button>';
      if (p.draw) {
        fig.hidden = false; const f = window.FIGS[p.fig]; window.mountFig(fig, f); const c = fig.curve(); fig.replaceChildren(); fig.className = ''; fig.hidden = true; // only to read the real line
        ask.innerHTML = `<p class="ask">${inline(p.q)}</p><div class="fig wide sheet"><div></div></div><div class="row far"><button type="button" class="btn main" data-show aria-describedby="${id}-e">Show the correct line</button>${skip}</div><p class="err" id="${id}-e" role="status"></p>`;
        pad = sheet($('.sheet > div', ask), c); const e = $('.err', ask); pad.touched(() => { e.textContent = ''; });
        $('[data-show]', ask).addEventListener('click', () => { const n = pad.left(); if (n) { e.textContent = empty(n, c); return; } const off = Math.round(pad.off()); pad.reveal(); made1({ t: 'a line', ok: off <= 5, head: off <= 5 ? 'Close.' : 'Not correct.', reply: `Your line was ${off} ${c.off} off on average.` }, false); announce(`Your line was ${off} ${c.off} off on average. The figure is open now.`); $('.finds h3', fig).focus({ preventScroll: true }); });
      } else if (p.num) {
        const m = p.num, mid = Math.round((m.lo + m.hi) / 2 / m.step) * m.step, say = (v) => m.say.replace('{}', (+v).toLocaleString());
        ask.innerHTML = `<div class="dial"><label for="${id}-n"><span class="ask">${inline(p.q)}</span><output>${say(mid)}</output></label><input id="${id}-n" type="range" min="${m.lo}" max="${m.hi}" step="${m.step}" value="${mid}" aria-valuetext="${esc(say(mid))}"></div><div class="row far"><button type="button" class="btn main" data-ok>Check my answer</button>${skip}</div>`;
        const r = $('input', ask); r.addEventListener('input', () => { $('output', ask).textContent = say(r.value); r.setAttribute('aria-valuetext', say(r.value)); });
        $('[data-ok]', ask).addEventListener('click', () => { const v = +r.value, ok = Math.abs(v - m.truth) <= m.near; made1({ t: say(v), ok, head: v === m.truth ? 'Correct.' : ok ? 'Close.' : 'Not correct.', reply: v === m.truth ? '' : `You said ${say(v)}. The answer is ${m.real}.` }); });
      } else {
        ask.innerHTML = `<p class="ask" id="${id}-q">${inline(p.q)}</p><div class="opts" role="group" aria-labelledby="${id}-q">${p.a.map((a, i) => `<button type="button" class="opt" data-i="${i}"><span>${inline(a.t)}</span></button>`).join('')}</div><div class="row">${skip}</div>`;
        $('.opts', ask).addEventListener('click', (e) => { const o = e.target.closest('.opt'); if (!o) return; const a = p.a[+o.dataset.i]; made1({ t: a.t, ok: a.ok, head: a.ok ? 'Correct.' : 'Not correct.', reply: a.ok ? a.f : `You said “${a.t}”. ${a.f}` }); });
      }
      $('[data-skip]', ask).addEventListener('click', () => { pad = null; made1({ skip: 1 }); });
    }
    if (done || kept) { told(); open(); if (done) finish(false); } else question();
  }
  window.GUESS = { box, wire, sketch, wireSketch };
})();
