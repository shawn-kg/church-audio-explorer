/*
  The Checklists page: the audio manual as tickable checklists, a levels guide,
  troubleshooting and weekly notes. Ticks and notes are saved in this browser only.
*/
window.Guide = (() => {
  const G = window.GUIDE;
  const h = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem('guide-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('guide-' + k, JSON.stringify(v)); } catch (e) { /* private mode: ticks last for this visit */ } }
  };
  let checks = store.get('checks', {});
  let tab = store.get('tab', 'setup');
  let moment = 'worship';
  let query = '';
  let root = null, dock = null, sentinel = null, jumps = [];
  const TABS = G.sections.map(s => [s.id, s.label]).concat([['levels', 'Levels'], ['trouble', 'Troubleshoot'], ['notes', 'Notes']]);

  /* ---------- small pieces ---------- */
  // Turns "Press [[Unmute Spotify]]" into text with a Stream Deck key.
  function rich(text) {
    const span = h('span', 'g-text');
    text.split(/(\[\[[^\]]+\]\])/).forEach(part => {
      const m = /^\[\[(.+)\]\]$/.exec(part);
      span.appendChild(m ? h('kbd', 'deck', m[1]) : document.createTextNode(part));
    });
    return span;
  }
  function showMe(show) {
    const b = h('button', 'g-show', show.stop ? 'Show on stage' : 'Open in mixer');
    b.addEventListener('click', () => {
      if (show.stop) window.dispatchEvent(new CustomEvent('show-stop', { detail: { id: show.stop } }));
      else window.dispatchEvent(new CustomEvent('open-mixer', { detail: show.ch ? { channel: show.ch } : { mtx: show.mtx } }));
    });
    return b;
  }
  // A link to another checklist, e.g. "Do Set up" opens the Set up list.
  function goTo(id) {
    const name = (TABS.find(([v]) => v === id) || [id, id])[1];
    const b = h('button', 'g-show g-go', `Open ${name} ›`);
    b.addEventListener('click', () => pickTab(id, true));
    return b;
  }
  const keyOf = (sec, gi, si) => `${sec}.${gi}.${si}`;
  function counts(sec) {
    let done = 0, total = 0;
    sec.groups.forEach((g, gi) => g.steps.forEach((_, si) => { if (g.optional) return; total++; if (checks[keyOf(sec.id, gi, si)]) done++; }));
    return [done, total];
  }
  function save() { store.set('checks', checks); }
  // A button that needs a second tap, so ticks aren't cleared by accident.
  function confirmButton(label, sure, act) {
    const b = h('button', 'g-btn', label);
    let armed = null;
    b.addEventListener('click', () => {
      if (armed) { clearTimeout(armed); armed = null; act(); return; }
      b.textContent = sure;
      b.classList.add('armed');
      armed = setTimeout(() => { armed = null; b.textContent = label; b.classList.remove('armed'); }, 3000);
    });
    return b;
  }

  /* ---------- checklists ---------- */
  function checklist(sec) {
    const wrap = h('div', 'g-list');
    if (sec.intro) wrap.appendChild(h('p', 'g-intro', sec.intro));
    sec.groups.forEach((g, gi) => {
      const card = h('section', 'mx-card g-group' + (g.optional ? ' optional' : ''));
      const head = h('div', 'g-head');
      head.appendChild(h('h3', 'mx-title', g.title));
      const n = h('span', 'g-count');
      head.appendChild(n);
      card.appendChild(head);
      const ol = h('ol', 'g-steps');
      const update = () => {
        const done = g.steps.filter((_, si) => checks[keyOf(sec.id, gi, si)]).length;
        n.textContent = g.optional ? (done ? `${done} of ${g.steps.length}` : 'When needed') : `${done} of ${g.steps.length}`;
        card.classList.toggle('done', done === g.steps.length);
      };
      g.steps.forEach((st, si) => {
        const k = keyOf(sec.id, gi, si);
        const li = h('li', 'g-step' + (checks[k] ? ' checked' : ''));
        const label = h('label', 'g-check');
        const box = h('input');
        box.type = 'checkbox';
        box.checked = !!checks[k];
        box.addEventListener('change', () => {
          if (box.checked) checks[k] = 1; else delete checks[k];
          save();
          li.classList.toggle('checked', box.checked);
          update();
          progress();
        });
        label.appendChild(box);
        label.appendChild(rich(st.t));
        li.appendChild(label);
        const links = [st.go, st.go2].filter(Boolean);
        if (st.why || st.show || links.length) {
          const extra = h('div', 'g-extra');
          if (st.why) {
            const why = h('button', 'g-why', 'Why?');
            why.setAttribute('aria-expanded', 'false');
            const p = h('p', 'g-why-text', st.why);
            p.hidden = true;
            why.addEventListener('click', () => {
              p.hidden = !p.hidden;
              why.setAttribute('aria-expanded', String(!p.hidden));
            });
            extra.appendChild(why);
            if (st.show) extra.appendChild(showMe(st.show));
            links.forEach(g => extra.appendChild(goTo(g)));
            li.appendChild(extra);
            li.appendChild(p);
          } else {
            if (st.show) extra.appendChild(showMe(st.show));
            links.forEach(g => extra.appendChild(goTo(g)));
            li.appendChild(extra);
          }
        }
        ol.appendChild(li);
      });
      card.appendChild(ol);
      update();
      wrap.appendChild(card);
    });
    return wrap;
  }

  /* ---------- levels ---------- */
  // Same fader scale as the X32: 0 dB sits three-quarters of the way up.
  const LAW = [[10, 1], [0, 0.75], [-10, 0.5], [-20, 0.375], [-30, 0.25], [-40, 0.165], [-60, 0.06]];
  function pos(d) {
    for (let i = 0; i < LAW.length - 1; i++) {
      const [a, pa] = LAW[i], [b, pb] = LAW[i + 1];
      if (d <= a && d >= b) return pb + (d - b) / (a - b) * (pa - pb);
    }
    return d > 10 ? 1 : 0;
  }
  const sdb = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  function levels() {
    const wrap = h('div', 'g-list');
    wrap.appendChild(h('p', 'g-intro', 'Where the DCAs sit in each part of the service. Ranges come from the manual; where it gives no number, it says which way to move.'));
    const pick = h('div', 'seg-box g-moments');
    G.moments.forEach(m => {
      const b = h('button', 'seg-btn' + (m.id === moment ? ' on' : ''), m.label);
      b.setAttribute('aria-pressed', String(m.id === moment));
      b.addEventListener('click', () => { moment = m.id; render(); });
      pick.appendChild(b);
    });
    wrap.appendChild(pick);
    const m = G.moments.find(x => x.id === moment);
    const card = h('section', 'mx-card g-group');
    card.appendChild(h('h3', 'mx-title', 'DCAs: ' + m.label));
    const rows = h('div', 'g-dcas');
    Object.entries(m.dca).forEach(([name, v]) => {
      const r = h('div', 'g-dca');
      r.appendChild(h('span', 'g-dca-name', name === 'Room' ? 'Room mics' : name));
      const track = h('span', 'g-track');
      [-30, -10, 0, 10].forEach(t => {
        const tick = h('span', 'g-tick' + (t === 0 ? ' zero' : ''));
        tick.style.left = pos(t) * 100 + '%';
        tick.title = sdb(t) + ' dB';
        track.appendChild(tick);
      });
      let text;
      if (Array.isArray(v)) {
        const band = h('span', 'g-band');
        const a = pos(v[0]) * 100, b = pos(v[1]) * 100;
        band.style.left = a + '%';
        band.style.width = Math.max(b - a, 1.6) + '%';
        track.appendChild(band);
        text = v[0] === v[1] ? sdb(v[0]) + ' dB' : `${sdb(v[0])} to ${sdb(v[1])} dB`;
      } else {
        r.classList.add('word');
        text = { muted: 'Muted', down: 'Fully down', lower: 'Lower' }[v] || v;
      }
      r.appendChild(track);
      r.appendChild(h('span', 'g-dca-val', text));
      rows.appendChild(r);
    });
    card.appendChild(rows);
    const scale = h('div', 'g-scale');
    [['−30', -30], ['−10', -10], ['0', 0], ['+10', 10]].forEach(([t, d]) => { const s = h('span', null, t); s.style.left = pos(d) * 100 + '%'; scale.appendChild(s); });
    card.appendChild(scale);
    card.appendChild(h('p', 'mx-note', m.note));
    wrap.appendChild(card);

    const meters = h('section', 'mx-card g-group');
    meters.appendChild(h('h3', 'mx-title', 'Meter targets'));
    wrap.appendChild(table(meters, ['What', 'Aim for'], G.meters));
    const wl = h('section', 'mx-card g-group');
    wl.appendChild(h('h3', 'mx-title', 'Wireless mics'));
    wrap.appendChild(table(wl, ['Mic', 'Channel', 'Tape', 'Note'], G.wireless));
    return wrap;
  }
  function table(card, head, rows) {
    const t = h('table', 'mx-table');
    const tr = h('tr');
    head.forEach(x => tr.appendChild(h('th', null, x)));
    t.appendChild(tr);
    rows.forEach(r => { const row = h('tr'); r.forEach(x => row.appendChild(h('td', null, x))); t.appendChild(row); });
    const w = h('div', 'mx-table-wrap');
    w.appendChild(t);
    card.appendChild(w);
    return card;
  }

  /* ---------- troubleshooting ---------- */
  function trouble() {
    const wrap = h('div', 'g-list');
    const search = h('input', 'g-search');
    search.type = 'search';
    search.placeholder = 'What\'s wrong? Try "feedback", "P16", "stream"…';
    search.value = query;
    search.setAttribute('aria-label', 'Search problems');
    wrap.appendChild(search);
    const list = h('div');
    const draw = () => {
      list.replaceChildren();
      const q = query.trim().toLowerCase();
      let any = false;
      G.trouble.forEach(cat => {
        const rows = cat.rows.filter(r => !q || (cat.title + ' ' + r.slice(0, 3).join(' ')).toLowerCase().includes(q));
        if (!rows.length) return;
        any = true;
        const card = h('section', 'mx-card g-group');
        card.appendChild(h('h3', 'mx-title', cat.title));
        rows.forEach(([symptom, check, fix, show]) => {
          const d = h('details', 'g-fault');
          if (q) d.open = true;
          d.appendChild(h('summary', null, symptom));
          const dl = h('dl', 'mx-kv');
          dl.appendChild(h('dt', null, 'Check'));
          dl.appendChild(h('dd', null, check));
          dl.appendChild(h('dt', null, 'Fix'));
          dl.appendChild(h('dd', null, fix));
          d.appendChild(dl);
          if (show) d.appendChild(showMe(show));
          card.appendChild(d);
        });
        list.appendChild(card);
      });
      if (!any) list.appendChild(h('p', 'mx-note', 'Nothing matches. Try a shorter word.'));
      sections();
    };
    search.addEventListener('input', () => { query = search.value; draw(); });
    wrap.appendChild(list);
    draw();
    return wrap;
  }

  /* ---------- notes ---------- */
  function notes() {
    const wrap = h('div', 'g-list');
    wrap.appendChild(h('p', 'g-intro', 'Jot down what happened this week. Saved in this browser only; copy it into the audio chat to share.'));
    const card = h('section', 'mx-card g-group');
    card.appendChild(h('h3', 'mx-title', 'This week'));
    const saved = store.get('notes', {});
    const fields = [];
    G.notes.forEach(label => {
      const l = h('label', 'g-note');
      l.appendChild(h('span', null, label));
      const ta = h('textarea');
      ta.rows = 2;
      ta.value = saved[label] || '';
      ta.addEventListener('input', () => { saved[label] = ta.value; store.set('notes', saved); });
      l.appendChild(ta);
      card.appendChild(l);
      fields.push([label, ta]);
    });
    const row = h('div', 'g-actions');
    const copy = h('button', 'g-btn', 'Copy notes');
    copy.addEventListener('click', async () => {
      const text = fields.filter(([, ta]) => ta.value.trim()).map(([l, ta]) => `${l}: ${ta.value.trim()}`).join('\n');
      try { await navigator.clipboard.writeText(text || 'No notes'); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Copy failed'; }
      setTimeout(() => { copy.textContent = 'Copy notes'; }, 1800);
    });
    row.appendChild(copy);
    row.appendChild(confirmButton('Clear notes', 'Tap again to clear', () => { store.set('notes', {}); render(); }));
    card.appendChild(row);
    wrap.appendChild(card);
    return wrap;
  }

  /* ---------- dock, progress and section chips ---------- */
  function progress() {
    const el = dock && dock.querySelector('.g-progress');
    if (!el) return;
    const sec = G.sections.find(s => s.id === tab);
    if (!sec) { el.hidden = true; return; }
    const [done, total] = counts(sec);
    el.hidden = false;
    el.querySelector('.g-progress-text').textContent = `${done} of ${total} done`;
    el.querySelector('.g-progress-fill').style.width = (total ? done / total * 100 : 0) + '%';
  }
  function sections() {
    const row = dock.querySelector('.mx-jump');
    row.replaceChildren();
    jumps = [];
    root.querySelectorAll('.g-list > .mx-card, .g-list > div > .mx-card').forEach(card => {
      const t = card.querySelector('.mx-title');
      const b = h('button', 'mx-chip', t.textContent.replace(/^\d+ · /, '').replace(/^DCAs: .*/, 'DCAs'));
      b.addEventListener('click', () => { pinned = card; card.scrollIntoView({ block: 'start', behavior: 'smooth' }); track(); });
      row.appendChild(b);
      jumps.push([b, card]);
    });
    row.hidden = jumps.length < 3;
    track();
  }
  // Which section chip is lit. A tapped chip stays lit until the person scrolls themselves, and at the
  // bottom of the page the last visible section wins, because the last few can never reach the top.
  let pinned = null;
  function scrollerOf(el) {
    const v = el.closest('#consoleView, #guideView');
    return v && getComputedStyle(v).overflowY !== 'visible' && v.scrollHeight > v.clientHeight + 1 ? v : document.scrollingElement;
  }
  function activeJump(list, barBottom) {
    if (pinned) { const hit = list.find(([, c]) => c === pinned); if (hit) return hit[0]; pinned = null; }
    let active = null;
    list.forEach(([b, card]) => { if (card.getBoundingClientRect().top <= barBottom + 40) active = b; });
    const sc = scrollerOf(root);
    const page = sc === document.scrollingElement;
    const atBottom = page ? innerHeight + scrollY >= sc.scrollHeight - 4 : sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4;
    if (atBottom) {
      const viewBottom = page ? innerHeight : sc.getBoundingClientRect().bottom;
      list.forEach(([b, card]) => { if (card.getBoundingClientRect().top < viewBottom - 40) active = b; });
    }
    return active || (list[0] && list[0][0]);
  }
  ['wheel', 'touchstart', 'keydown'].forEach(t => document.addEventListener(t, e => {
    if (pinned && !(e.target.closest && e.target.closest('.mx-chip'))) { pinned = null; requestAnimationFrame(track); }
  }, { capture: true, passive: true }));
  function track() {
    if (!dock || !root || root.offsetParent === null) return;
    const r = dock.getBoundingClientRect();
    dock.classList.toggle('stuck', sentinel.getBoundingClientRect().top < r.top - 1);
    const active = activeJump(jumps, r.bottom);
    jumps.forEach(([b]) => b.classList.toggle('on', b === active));
    if (active) {
      const row = active.parentElement;
      const l = active.offsetLeft - row.offsetLeft;
      if (l < row.scrollLeft || l + active.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = l - 16;
    }
    root.style.setProperty('--mx-dock-h', r.height + 'px');
  }
  function pickTab(v, toTop) {
    const wasStuck = sentinel && sentinel.getBoundingClientRect().top < dock.getBoundingClientRect().top - 1;
    tab = v;
    store.set('tab', v);
    render();
    if (wasStuck || toTop) sentinel.scrollIntoView({ block: 'start' });
  }

  function render() {
    if (!root) return;
    root.replaceChildren();
    const top = h('div', 'mx-top');
    const head = h('div', 'mx-heading');
    head.appendChild(h('h2', null, 'Checklists'));
    head.appendChild(h('p', null, 'From the audio manual. Tick as you go: ticks stay in this browser until you clear them.'));
    top.appendChild(head);
    root.appendChild(top);

    sentinel = h('div', 'mx-sentinel');
    dock = h('div', 'mx-dock g-dock');
    const row = h('div', 'g-dock-row');
    const tabs = h('div', 'seg-box g-tabs');
    TABS.forEach(([v, label]) => {
      const b = h('button', 'seg-btn' + (v === tab ? ' on' : ''), label);
      b.setAttribute('aria-pressed', String(v === tab));
      b.addEventListener('click', () => pickTab(v));
      tabs.appendChild(b);
    });
    row.appendChild(tabs);
    const sel = h('select', 'mx-sel g-tab-sel');
    sel.setAttribute('aria-label', 'Checklist');
    TABS.forEach(([v, label]) => { const o = h('option', null, label); o.value = v; o.selected = v === tab; sel.appendChild(o); });
    sel.addEventListener('change', () => pickTab(sel.value));
    row.appendChild(sel);
    dock.appendChild(row);

    const sec = G.sections.find(s => s.id === tab);
    const bar = h('div', 'g-progress');
    const track = h('span', 'g-progress-track');
    track.appendChild(h('span', 'g-progress-fill'));
    bar.appendChild(track);
    bar.appendChild(h('span', 'g-progress-text'));
    if (sec) {
      bar.appendChild(confirmButton('Clear this list', 'Tap again', () => {
        Object.keys(checks).forEach(k => { if (k.startsWith(sec.id + '.')) delete checks[k]; });
        save();
        render();
      }));
    }
    bar.appendChild(confirmButton('Clear all checks', 'Tap again to clear all', () => { checks = {}; save(); render(); }));
    dock.appendChild(bar);
    dock.appendChild(h('nav', 'mx-jump'));
    root.appendChild(sentinel);
    root.appendChild(dock);

    if (sec) root.appendChild(checklist(sec));
    else if (tab === 'levels') root.appendChild(levels());
    else if (tab === 'trouble') root.appendChild(trouble());
    else root.appendChild(notes());
    progress();
    if (!sec) bar.hidden = false;
    if (!sec) bar.querySelector('.g-progress-track').hidden = true;
    if (!sec) bar.querySelector('.g-progress-text').textContent = Object.keys(checks).length ? `${Object.keys(checks).length} ticked across all lists` : 'No ticks yet';
    sections();
  }

  /* ---------- quick reference for the side panel ---------- */
  const DECK = [
    ['Load Sunday Scene', 'Loads the FOH scene for Sunday.'],
    ['Save Sunday Scene', 'Saves the FOH X32 as it is now.'],
    ['Load English Ears / Load Malayalam Ears', 'Loads the singers\' in-ear mixes on the monitor X32.'],
    ['Save English Ears', 'Keeps the singers\' monitor changes for next time.'],
    ['Waves', 'Routes channels 8–16 and the livestream through SuperRack.'],
    ['Unmute / Mute Spotify', 'Unmutes or mutes playback (Aux In 5–6) on the X32. Spotify itself is played from the visuals computer.'],
    ['Shutdown', 'Puts both consoles into shutdown mode.']
  ];
  function panel(el) {
    el.replaceChildren();
    el.appendChild(h('p', 'gear', 'Quick reference'));
    el.appendChild(h('h2', null, 'Running sound'));
    el.appendChild(h('p', null, 'One person runs FOH and monitors. The iPad in the booth controls the monitor X32 through Mixing Station. After power-on, give the iPad and Stream Deck 1–2 minutes to find the monitor X32.'));
    el.appendChild(h('h3', null, 'Stream Deck buttons'));
    const dl = h('dl', 'g-deck');
    DECK.forEach(([k, v]) => { const dt = h('dt'); dt.appendChild(h('kbd', 'deck', k)); dl.appendChild(dt); dl.appendChild(h('dd', null, v)); });
    el.appendChild(dl);
    el.appendChild(h('h3', null, 'Meter targets'));
    const m = h('dl', 'kv');
    G.meters.forEach(([k, v]) => { m.appendChild(h('dt', null, k)); m.appendChild(h('dd', null, v)); });
    el.appendChild(m);
  }

  function build(container) {
    root = container;
    document.addEventListener('scroll', () => requestAnimationFrame(track), { capture: true, passive: true });
    window.addEventListener('resize', () => requestAnimationFrame(track));
  }
  return { build, render, panel };
})();
