import { bindAll, bindInteractive, durationFor, GSAP_EASE, pageEnter, pageLeave, reducedMotion } from '/motion.js';
import { icon, logo } from '/icons.js';

const name = localStorage.getItem('ff-name');
if (!name) { location.replace('/'); }
pageEnter();

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AREA = {
  land: ['--area-land-strong-100', '--area-land-default-100', '--area-land-subtle-100'],
  agri: ['--area-agri-strong-100', '--area-agri-default-100', '--area-agri-subtle-100'],
  water: ['--area-water-strong-100', '--area-water-default-100', '--area-water-subtle-100'],
  disputes: ['--area-disputes-strong-100', '--area-disputes-default-100', '--area-disputes-subtle-100'],
};
const v = n => `var(${n})`;

// ---------- toast
let toastTimer;
function toast(html) {
  const t = $('#toast'); t.innerHTML = html; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
}

// ---------- skeleton (while the "server" answers)
function skeleton() {
  $('#topnav').innerHTML = `<div class="brand">${logo()}</div><div class="topbar"><div class="sk search" style="height:48px"></div><div class="acts"><span class="spinner" style="color:var(--action-default-100)" aria-label="Loading"></span></div></div>`;
  $('#sidebar').innerHTML = `<div><nav class="nav">${Array.from({ length: 7 }, () => '<div class="sk" style="height:40px"></div>').join('')}</nav></div><div class="sk" style="height:168px"></div>`;
  $('#main').innerHTML = `
    <div style="display:grid;gap:8px"><div class="sk" style="width:384px;height:40px"></div><div class="sk" style="width:336px;height:48px"></div></div>
    <div class="sk" style="height:96px"></div>
    <div class="sk" style="height:144px"></div>
    <div class="sk" style="height:672px"></div>`;
}

// ---------- render
function sidebar(d) {
  const items = [['home', 'Overview', true], ['matters', 'Matters'], ['deadline', 'Hearings & deadlines'], ['document', 'Documents'], ['messages', 'Messages', false, d.unread], ['law', 'Fees'], ['account', 'Account']];
  return `<div><nav class="nav" aria-label="Main">${items.map(([ic, label, on, badge]) => `<a href="#" class="${on ? 'on' : ''}" data-action data-nav="${esc(label)}">${icon(ic, 16)}<span>${esc(label)}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</a>`).join('')}</nav></div>
  <div class="partner"><div><div class="label">${esc(d.partner.name)}</div><div class="body">${esc(d.partner.role)}</div></div>
    <a href="tel:${d.partner.phone.replace(/\s/g, '')}" data-action>${icon('phone', 16)}<span>${esc(d.partner.phone)}</span></a>
    <a href="mailto:${esc(d.partner.email)}" data-action>${icon('mail', 16)}<span>${esc(d.partner.email)}</span></a></div>`;
}

const D = s => new Date(s + 'T12:00:00');
const pct = (date, r) => (D(date) - D(r.from)) / (D(r.to) - D(r.from)) * 100;
function months(r) {
  const out = []; const d = D(r.from); d.setDate(1); const end = D(r.to);
  while (d <= end) { out.push({ label: d.getMonth() === 0 ? d.toLocaleString('en-GB', { month: 'short' }) + ' ' + d.getFullYear() : d.toLocaleString('en-GB', { month: 'short' }), at: pct(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, r) }); d.setMonth(d.getMonth() + 1); }
  return out;
}

function timeline(d) {
  const r = d.range; const m = months(r); const today = pct(d.today, r);
  const rows = d.matters.map(x => {
    const [strong, def, sub] = AREA[x.area]; const s = pct(x.start, r), e = pct(x.end, r);
    const ms = [...x.done.map(t => ({ t, k: 'done' })), ...x.upcoming.map(t => ({ t, k: 'open' })), ...(x.deadline ? [{ t: x.deadline, k: 'deadline' }] : [])];
    return `<div class="tl-row"><div class="lbl"><b class="crop1">${esc(x.title)}</b><span class="body crop1">${esc(x.next)}</span></div>
      <div class="tl-track">
        <i class="tl-span" style="left:${s}%;width:${e - s}%;background:${v(sub)}"></i>
        <i class="tl-elapsed" style="left:${s}%;width:${Math.max(0, today - s)}%;background:${v(def)}"></i>
        ${ms.map(o => `<i class="tl-ms ${o.k === 'done' ? '' : 'open'}" title="${esc(o.t)}" style="left:${pct(o.t, r)}%;background:${o.k === 'deadline' ? v('--feedback-danger-strong-100') : v(strong)}"></i>`).join('')}
      </div></div>`;
  }).join('');
  const todayLabel = D(d.today).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `<section class="card" id="timeline">
    <div class="card-head"><div class="t"><h2 class="heading">Where each matter stands</h2><p class="body intro">Each bar runs from the day you instructed us to the day we expect to close. Filled cells are steps done</p></div>
      <div class="legend"><span><i class="cell" style="background:var(--action-strong-100)"></i>Step done</span><span><i class="cell" style="background:#fff;box-shadow:inset 0 0 0 1.5px var(--action-strong-100)"></i>Next step</span><span><i class="cell" style="background:#fff;box-shadow:inset 0 0 0 1.5px var(--feedback-danger-strong-100)"></i>Deadline</span></div></div>
    <div class="timeline">
      <div class="tl-months">${m.map(x => `<span style="left:${x.at}%">${x.label}</span>`).join('')}</div>
      <div class="tl-body">
        <div style="position:absolute;inset:0 0 0 var(--label)">${m.map(x => `<i class="tl-grid" style="left:${x.at}%"></i>`).join('')}<i class="tl-today" style="left:${today}%"><span>Today, ${todayLabel}</span></i></div>
        ${rows}
      </div>
    </div>
    <div class="tl-foot"><a href="#" class="btn btn-secondary" data-action data-mock="All matters">Open all matters</a></div>
  </section>`;
}

const naira = k => k >= 1000 ? `₦${(k / 1000).toFixed(2)}m` : `₦${k}k`;
function fees(d) {
  const max = Math.max(...d.fees.map(f => f.quoted));
  const billed = d.fees.reduce((a, f) => a + f.billed, 0), quoted = d.fees.reduce((a, f) => a + f.quoted, 0);
  return `<section class="card" id="fees"><div class="t" style="display:grid;gap:8px"><h2 class="heading">Fees, quoted against billed</h2><p class="body intro">Every step was quoted before we started. You’ve been billed ${naira(billed)} of ${naira(quoted)}</p></div>
    <div class="fees">${d.fees.map(f => { const [, def, sub] = AREA[f.area]; return `<div class="fee"><div class="labels"><b>${esc(f.title)}</b><span class="body tabular" data-count="${f.billed}" data-of="${f.quoted}">${f.billed === f.quoted ? `${naira(f.quoted)}, billed in full` : `${naira(f.billed)} of ${naira(f.quoted)}`}</span></div>
      <div class="bar" style="width:${f.quoted / max * 100}%"><i class="q" style="right:0;background:${v(sub)}"></i><i class="b" style="width:${f.billed / f.quoted * 100}%;background:${v(def)}"></i></div></div>`; }).join('')}</div>
    <div class="next-inv"><div><b class="label">${esc(d.nextInvoice.title)}</b><div class="body">${esc(d.nextInvoice.body)}</div></div><a href="#" class="btn btn-secondary" data-action data-mock="Invoices">See every invoice</a></div></section>`;
}

function coming(d) {
  const col = a => a === 'danger' ? v('--feedback-danger-strong-100') : a === 'agri-strong' ? v('--area-agri-strong-100') : v(AREA[a][1]);
  return `<section class="card coming" id="coming"><h2 class="heading">Coming up</h2><div>${d.events.map(e => `<div class="ev" data-interact><div class="d"><b class="tabular">${e.day}</b><span class="subtle">${e.month}</span></div><div><b>${esc(e.title)}</b><div class="body">${esc(e.body)}</div></div><i class="cell" style="background:${col(e.area)}"></i></div>`).join('')}</div></section>`;
}

function documents(d) {
  return `<section class="card" id="documents"><div class="card-head" style="align-items:center"><h2 class="heading">Documents on record</h2><a href="#" class="btn btn-secondary" data-action data-mock="All documents">All documents</a></div>
    <table class="docs"><colgroup><col style="width:46%"><col style="width:24%"><col style="width:30%"></colgroup>
      <thead><tr><th class="txt">Document</th><th class="num">Added</th><th class="txt">Status</th></tr></thead>
      <tbody>${d.documents.map(x => `<tr data-interact data-doc="${esc(x.title)}" tabindex="0">
        <td class="txt"><div class="doc"><span style="color:var(--action-default-100)">${icon('document', 24)}</span><div><b class="crop">${esc(x.title)}</b><span class="body crop">${esc(x.matter)}</span></div></div></td>
        <td class="num body">${esc(x.added)}</td>
        <td class="txt">${x.flag ? `<button class="btn btn-primary" data-action data-review="${esc(x.title)}">Review</button>` : `<span class="body crop">${esc(x.status)}</span>`}</td></tr>`).join('')}</tbody></table></section>`;
}

function upload(d) {
  return `<section class="card upload" id="upload"><div style="display:grid;gap:8px"><h2 class="heading" style="display:flex;gap:8px;align-items:center"><span style="color:var(--action-default-100)">${icon('document', 24)}</span>Send us a document</h2><p class="body intro">We’ll file it to the right matter and confirm within 48 hours</p></div>
    <form id="sendForm" class="upload" novalidate>
      <label class="field"><span>Matter</span><select class="select" name="matter" data-interact>${d.matterOptions.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
      <label class="field"><span>Document type</span><select class="select" name="type" data-interact>${d.typeOptions.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
      <label class="drop" id="drop" data-action><input type="file" name="file" accept="application/pdf,image/*" hidden><span style="color:var(--action-default-100)">${icon('document', 24)}</span><b class="label" id="dropTitle">Drop a PDF or photo here</b><span class="body" id="dropHint">Up to 20 MB</span><span class="btn btn-secondary" style="margin-top:8px">Browse files</span></label>
      <label class="field"><span>Plot or title number</span><input class="input" name="plot" placeholder="e.g. FCT/ABJ/2024/0187" data-interact><span class="hint">As it appears on your certificate of occupancy.</span></label>
      <label class="check" data-interact><input type="checkbox" name="original" checked><span class="body" style="color:var(--text-strong-100)">This is the signed original</span></label>
      <div><button class="btn btn-md btn-primary" type="submit" id="sendBtn" data-action><span>Send to Adaeze</span>${icon('arrow', 16)}</button></div>
    </form></section>`;
}

// ---------- 8-column, 12-row modular grid: every block spans whole rows (48px rows, 24px gutters)
const ROW = 48, GUT = 24;
function snapRows() {
  const main = $('#main'); if (!main) return;
  for (const el of main.children) {
    if (el.classList.contains('grid-overlay')) continue;
    el.style.gridRow = 'auto'; el.style.alignSelf = 'start';
    const h = el.offsetHeight + Math.min(0, parseFloat(getComputedStyle(el).marginTop) || 0);
    const n = Math.max(1, Math.ceil((h + GUT) / (ROW + GUT)));
    el.style.gridRow = 'span ' + n; el.style.alignSelf = 'stretch';
    if (el.classList.contains('row2')) for (const c of el.children) c.style.height = '100%';
  }
  drawOverlay();
}
function drawOverlay() {
  const main = $('#main'); let o = main.querySelector('.grid-overlay');
  if (!o) { o = document.createElement('div'); o.className = 'grid-overlay'; o.setAttribute('aria-hidden', 'true'); main.appendChild(o); }
  const w = main.clientWidth - parseFloat(getComputedStyle(main).paddingLeft) - parseFloat(getComputedStyle(main).paddingRight);
  const col = (w - GUT * 7) / 8;
  const rows = Math.ceil((main.scrollHeight) / (ROW + GUT));
  o.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="left:${i * (col + GUT)}px;width:${col}px"></i>`).join('') +
    Array.from({ length: rows }, (_, r) => `<b style="top:${r * (ROW + GUT) + 12}px">${(r % 12) + 1}</b>`).join('');
}
addEventListener('keydown', e => { if ((e.key === 'g' || e.key === 'G') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { document.body.classList.toggle('show-grid'); drawOverlay(); } });
if (new URLSearchParams(location.search).has('grid')) document.body.classList.add('show-grid');
let snapRaf; addEventListener('resize', () => { cancelAnimationFrame(snapRaf); snapRaf = requestAnimationFrame(snapRows); });

function render(d) {
  $('#sidebar').innerHTML = sidebar(d);
  $('#topnav').innerHTML = `<div class="brand">${logo()}</div><div class="topbar"><label class="search" data-interact>${icon('search', 16)}<input id="q" placeholder="Search matters, documents or plot numbers" aria-label="Search"></label><div class="acts">
      <button class="btn btn-primary" data-action id="msgBtn">Message ${esc(d.partner.name.split(' ')[0])} ${icon('messages', 16)}</button>
      <button class="avatar" data-action id="avatar" title="Sign out" style="border:0">${esc(d.client.initials)}</button></div></div>`;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  $('#main').innerHTML = `
    <div style="display:grid;gap:8px"><h1 class="display">${greet}, ${esc(d.client.firstName)}</h1><p class="body intro">Four matters are open. One objection needs your review before 2 March.</p></div>
    <div class="notice ad-div" id="ad-div" data-name="ad-div">${icon('deadline', 24)}<div class="grow"><b class="label">${esc(d.notice.title)}</b><div class="body">${esc(d.notice.body)}</div></div><a href="#" class="btn btn-primary" data-action data-mock="The notice">Read the notice</a></div>
    <section class="card stats info-tab" id="info-tab" data-name="info-tab">${d.stats.map(s => `<div class="stat"><span class="display tabular" data-stat='${JSON.stringify(s)}'>${s.format === 'naira-m' ? '₦' + s.value.toFixed(2) + 'm' : s.value}</span><span class="body">${esc(s.label)}</span></div>`).join('')}</section>
    ${timeline(d)}
    <div class="row2">${fees(d)}${coming(d)}</div>
    <div class="row2">${documents(d)}${upload(d)}</div>`;
  bindInteractive();
  wire(d);
  snapRows(); document.fonts.ready.then(snapRows);
  animate();
}

// ---------- GSAP: charts and counters animate in; cards only fade (cards never move)
function animate() {
  if (!window.gsap) return;
  const g = window.gsap; const t = el => durationFor(el.getBoundingClientRect().width) / 1000;
  const fast = reducedMotion();
  document.querySelectorAll('.card, .notice').forEach((c, i) => g.from(c, { opacity: 0, duration: t(c), ease: GSAP_EASE, delay: i * 0.05 }));
  if (fast) return;
  document.querySelectorAll('[data-stat]').forEach((el, i) => {
    const s = JSON.parse(el.dataset.stat); if (s.format === 'text') return;
    const o = { v: 0 }; g.to(o, { v: s.value, duration: t(el.parentElement), ease: GSAP_EASE, delay: 0.15 + i * 0.06, onUpdate: () => { el.textContent = s.format === 'naira-m' ? '₦' + o.v.toFixed(2) + 'm' : Math.round(o.v); } });
  });
  const tl = g.timeline({ delay: 0.25, defaults: { ease: GSAP_EASE } });
  document.querySelectorAll('.tl-row').forEach((row, i) => {
    const span = row.querySelector('.tl-span'), el = row.querySelector('.tl-elapsed');
    tl.from(span, { scaleX: 0, duration: t(span) }, i * 0.08);
    tl.from(el, { scaleX: 0, duration: t(el) }, i * 0.08 + 0.1);
    tl.from(row.querySelectorAll('.tl-ms'), { opacity: 0, scale: 0.95, duration: 0.2, stagger: 0.05 }, i * 0.08 + 0.2);
  });
  const today = document.querySelector('.tl-today'); if (today) tl.from(today, { scaleY: 0, duration: durationFor(2) / 1000 }, 0.2);
  document.querySelectorAll('.fee').forEach((f, i) => {
    const q = f.querySelector('.q'), b = f.querySelector('.b');
    g.from(q, { scaleX: 0, duration: t(q), ease: GSAP_EASE, delay: 0.35 + i * 0.08 });
    g.from(b, { scaleX: 0, duration: t(b), ease: GSAP_EASE, delay: 0.45 + i * 0.08 });
  });
}

// ---------- interactions (all mocked)
function wire(d) {
  document.querySelectorAll('[data-nav]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (a.dataset.nav !== 'Overview') toast(`${esc(a.dataset.nav)} isn’t built in this test yet`); }));
  document.querySelectorAll('[data-mock]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast(`${esc(a.dataset.mock)}: not built in this test yet`); }));
  document.querySelectorAll('[data-review]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); toast(`Opening “${esc(b.dataset.review)}” for your review (mock)`); }));
  document.querySelectorAll('[data-doc]').forEach(r => { const open = () => toast(`Opening “${esc(r.dataset.doc)}” (mock)`); r.addEventListener('click', open); r.addEventListener('keydown', e => { if (e.key === 'Enter') open(); }); });
  $('#avatar').addEventListener('click', () => { localStorage.removeItem('ff-name'); localStorage.removeItem('ff-session'); pageLeave('/'); });
  $('#msgBtn').addEventListener('click', () => openMessage(d));
  // search filters the table and the list
  $('#q').addEventListener('input', e => { const q = e.target.value.toLowerCase(); document.querySelectorAll('[data-doc], .ev').forEach(n => { n.style.display = !q || n.textContent.toLowerCase().includes(q) ? '' : 'none'; }); snapRows(); });
  // upload
  const drop = $('#drop'), file = drop.querySelector('input');
  const setFile = f => { if (!f) return; drop.classList.add('has'); $('#dropTitle').textContent = f.name; $('#dropHint').textContent = (f.size / 1048576).toFixed(1) + ' MB · ready to send'; };
  file.addEventListener('change', () => setFile(file.files[0]));
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.style.filter = 'saturate(0.95) brightness(0.95)'; });
  drop.addEventListener('dragleave', () => { drop.style.filter = ''; });
  drop.addEventListener('drop', e => { e.preventDefault(); drop.style.filter = ''; const f = e.dataTransfer.files[0]; if (f) { const dt = new DataTransfer(); dt.items.add(f); file.files = dt.files; setFile(f); } });
  $('#sendForm').addEventListener('submit', async e => {
    e.preventDefault(); const btn = $('#sendBtn');
    if (!file.files[0]) { $('#dropHint').textContent = 'Add a file first: drop it here or browse'; $('#dropHint').style.color = 'var(--feedback-danger-strong-100)'; return; }
    btn.disabled = true; const was = btn.innerHTML; btn.innerHTML = '<span class="spinner"></span><span>Sending</span>';
    const r = await fetch('/api/documents', { method: 'POST', body: new FormData(e.target) }).then(x => x.json()).catch(() => ({ reference: 'FF-DOC-LOCAL' }));
    btn.disabled = false; btn.innerHTML = was; toast(`${icon('check', 16)} Sent to Adaeze. Reference ${esc(r.reference)}`);
    e.target.reset(); drop.classList.remove('has'); $('#dropTitle').textContent = 'Drop a PDF or photo here'; $('#dropHint').textContent = 'Up to 20 MB'; $('#dropHint').style.color = '';
  });
}

function openMessage(d) {
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="modal" data-modal role="dialog" aria-modal="true" aria-label="Message ${esc(d.partner.name)}">
    <div class="card-head" style="align-items:center"><h2 class="heading">Message ${esc(d.partner.name)}</h2><button class="btn" data-action id="x" aria-label="Close">${icon('close', 16)}</button></div>
    <label class="field"><span>Matter</span><select class="select" data-interact>${d.matterOptions.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
    <label class="field"><span>Your message</span><textarea class="input" placeholder="Ask anything about your matter" data-interact></textarea></label>
    <div><button class="btn btn-md btn-primary" data-action id="send"><span>Send message</span>${icon('arrow', 16)}</button></div></div>`;
  document.body.appendChild(s); bindInteractive(s);
  requestAnimationFrame(() => s.classList.add('on'));
  const close = () => { s.classList.remove('on'); setTimeout(() => s.remove(), 400); };
  s.addEventListener('click', e => { if (e.target === s) close(); });
  s.querySelector('#x').addEventListener('click', close);
  addEventListener('keydown', function esc_(e) { if (e.key === 'Escape') { close(); removeEventListener('keydown', esc_); } });
  s.querySelector('#send').addEventListener('click', async () => {
    const b = s.querySelector('#send'); b.disabled = true; b.innerHTML = '<span class="spinner"></span><span>Sending</span>';
    await new Promise(r => setTimeout(r, 900)); close(); toast(`${icon('check', 16)} Sent. ${esc(d.partner.name.split(' ')[0])} usually replies within a day`);
  });
  setTimeout(() => s.querySelector('textarea').focus(), 50);
}

// ---------- boot: skeleton, then the simulated server
skeleton();
snapRows();
bindAll();
fetch('/api/dashboard?name=' + encodeURIComponent(name || ''))
  .then(r => r.json())
  .then(render)
  .catch(() => { $('#main').innerHTML = '<div class="card"><h2 class="heading">We couldn’t load your matters</h2><p class="body">Refresh to try again.</p></div>'; });
