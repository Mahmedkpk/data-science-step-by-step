/* Small parts every page uses: icons, messages, word definitions, labels on the map, options, boxes that scroll. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const icon = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const vh = (t) => `<span class="vh">${t}</span>`; // only for screen readers

  /* Read out by screen readers, seen by nobody. */
  function announce(text) { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = text; }, 60); }

  /* ---------- messages ---------- */
  /* One at a time. With an action ("Undo") it stays until it is used or closed, otherwise it goes after 8 seconds. */
  let timer = null;
  function toast(text, action, run) {
    clearTimeout(timer);
    const t = document.createElement('div'), words = document.createElement('span'); t.className = 'toast'; words.textContent = text; t.append(words);
    const button = (html, name, fn) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; if (name) b.setAttribute('aria-label', name);
      b.addEventListener('click', () => { const back = t.contains(document.activeElement); t.remove(); if (fn) fn(); else if (back) $('#main').focus({ preventScroll: true }); });
      t.append(b);
    };
    if (action) button(action, '', run);
    button(icon('x'), 'Close this message');
    $('#toasts').replaceChildren(t);
    if (!action) { const start = () => { timer = setTimeout(() => t.remove(), 8000); }; t.addEventListener('pointerenter', () => clearTimeout(timer)); t.addEventListener('pointerleave', start); start(); }
  }

  /* Puts a small box under its anchor, or above it when there is no room below. */
  function place(box, anchor) {
    const r = anchor.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, floor = innerHeight - (innerWidth < 840 ? 72 : 8), below = r.bottom + 8 + h < floor || r.top < h + 16;
    box.style.left = Math.max(16, Math.min(r.left + (box.classList.contains('tip') ? (r.width - w) / 2 : 0), document.documentElement.clientWidth - w - 16)) + 'px';
    box.style.top = (below ? r.bottom + 8 : r.top - h - 8) + scrollY + 'px';
  }

  /* ---------- word definitions: press a dotted word ---------- */
  let term = null, pop = null;
  function closeTerm() { if (pop) pop.remove(); if (term) term.setAttribute('aria-expanded', 'false'); term = pop = null; }
  function openTerm(t) {
    closeTerm(); pop = document.createElement('div'); pop.className = 'pop'; pop.textContent = t.dataset.def; $('#main').append(pop);
    term = t; t.setAttribute('aria-expanded', 'true'); place(pop, t); announce(t.dataset.def);
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('.term'); if (t && t !== term) openTerm(t); else if (!e.target.closest('.pop')) closeTerm(); });

  /* ---------- labels on the map: on hover and on keyboard focus ---------- */
  let tip = null, tipFor = null, wait = null;
  function closeTip() { clearTimeout(wait); if (tip) tip.remove(); tip = tipFor = null; }
  function openTip(el) {
    closeTip(); const [title, more] = el.dataset.tip.split('|'); tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); tip.textContent = title;
    if (more) { const s = document.createElement('small'); s.textContent = more; tip.append(s); }
    document.body.append(tip); tipFor = el; place(tip, el);
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('[data-tip]'); if (el === tipFor && el) return;
    const quick = !!tip; closeTip(); if (el) wait = setTimeout(() => openTip(el), quick ? 0 : 300);
  });
  document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) openTip(el); else closeTip(); });
  document.addEventListener('focusout', closeTip);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeTerm(); closeTip(); } });

  /* ---------- one of two to five short options ---------- */
  const segs = (name, legend, list, value) => `<fieldset class="segs"><legend>${legend}</legend><div>${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === value ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;

  /* ---------- boxes that scroll ---------- */
  /* A box with more inside than it shows can be reached and scrolled by keyboard, and fades at the side where it goes on. One that fits is left alone. */
  const edges = (b) => { const end = b.scrollWidth - b.clientWidth, more = [b.scrollLeft > 8 && 'start', b.scrollLeft < end - 8 && 'end'].filter(Boolean).join(' '); if (more) b.dataset.more = more; else delete b.dataset.more; };
  function boxes(root) {
    $$('.scroll, .prose pre, .tex.blk, .out', root).forEach((b) => {
      const over = b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 2;
      if (over && !b.hasAttribute('tabindex')) { b.tabIndex = 0; b.setAttribute('role', 'group'); b.setAttribute('aria-label', (b.dataset.label || (b.matches('pre') ? 'Code' : b.matches('.tex') ? 'Formula' : b.matches('.out') ? 'Output' : 'Table')) + ', scrolls'); }
      if (!over && b.getAttribute('tabindex') === '0' && b.getAttribute('role') === 'group') { b.removeAttribute('tabindex'); b.removeAttribute('role'); b.removeAttribute('aria-label'); }
      if (b.matches('.scroll')) { edges(b); b.onscroll = () => edges(b); }
    });
  }

  window.UI = { $, $$, icon, vh, announce, toast, closeTerm, closeTip, segs, boxes };
})();
