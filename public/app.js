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
const NAV = [['overview', 'home', 'Overview'], ['matters', 'matters', 'Matters'], ['hearings', 'deadline', 'Hearings & deadlines'], ['documents', 'document', 'Documents'], ['messages', 'messages', 'Messages'], ['fees', 'law', 'Fees'], ['account', 'account', 'Account']];
function sidebar(d, view) {
  const unread = (d.threads || []).filter(t => t.unread).length;
  return `<div><nav class="nav" aria-label="Main"><div class="goo" aria-hidden="true"><i class="ga"></i><i class="gb"></i></div>${NAV.map(([key, ic, label]) => `<a href="#/${key}" class="${key === view ? 'on' : ''}" data-action data-view="${key}" ${key === view ? 'aria-current="page"' : ''}>${icon(ic, 16)}<span>${esc(label)}</span>${key === 'messages' && unread ? `<span class="badge">${unread}</span>` : ''}</a>`).join('')}</nav></div>
  <div class="partner user-card" id="user-card" data-name="user-card"><div><div class="label">${esc(d.partner.name)}</div><div class="body">${esc(d.partner.role)}</div></div>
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
        <div class="tl-plot" style="position:absolute;inset:0 0 0 var(--label)">${m.map(x => `<i class="tl-grid" style="left:${x.at}%"></i>`).join('')}<i class="tl-todayband" style="left:calc(${today}% - 12px)"></i><i class="tl-today" style="left:${today}%"><span>Today, ${todayLabel}</span></i></div>
        ${rows}
      </div>
    </div>
    <div class="tl-foot"><a href="#" class="btn btn-secondary" data-action data-go="matters">Open all matters</a></div>
  </section>`;
}

const naira = k => k >= 1000 ? `₦${(k / 1000).toFixed(2)}m` : `₦${k}k`;
function fees(d) {
  const max = Math.max(...d.fees.map(f => f.quoted));
  const billed = d.fees.reduce((a, f) => a + f.billed, 0), quoted = d.fees.reduce((a, f) => a + f.quoted, 0);
  return `<section class="card" id="fees"><div class="t" style="display:grid;gap:8px"><h2 class="heading">Fees, quoted against billed</h2><p class="body intro">Every step was quoted before we started. You’ve been billed ${naira(billed)} of ${naira(quoted)}</p></div>
    <div class="fees">${d.fees.map(f => { const [, def, sub] = AREA[f.area]; return `<div class="fee"><div class="labels"><b>${esc(f.title)}</b><span class="body tabular" data-count="${f.billed}" data-of="${f.quoted}">${f.billed === f.quoted ? `${naira(f.quoted)}, billed in full` : `${naira(f.billed)} of ${naira(f.quoted)}`}</span></div>
      <div class="bar" style="width:${f.quoted / max * 100}%"><i class="q" style="right:0;background:${v(sub)}"></i><i class="b" style="width:${f.billed / f.quoted * 100}%;background:${v(def)}"></i></div></div>`; }).join('')}</div>
    <div class="next-inv"><div><b class="label">${esc(d.nextInvoice.title)}</b><div class="body">${esc(d.nextInvoice.body)}</div></div><a href="#" class="btn btn-secondary" data-action data-go="fees">See every invoice</a></div></section>`;
}

function coming(d) {
  const col = a => a === 'danger' ? v('--feedback-danger-strong-100') : a === 'agri-strong' ? v('--area-agri-strong-100') : v(AREA[a][1]);
  return `<section class="card coming" id="coming"><h2 class="heading">Coming up</h2><div>${d.events.map(e => `<div class="ev" data-interact><div class="d"><b class="tabular">${e.day}</b><span class="subtle">${e.month}</span></div><div><b>${esc(e.title)}</b><div class="body">${esc(e.body)}</div></div><i class="cell" style="background:${col(e.area)}"></i></div>`).join('')}</div></section>`;
}

function documents(d) {
  return `<section class="card documents-on-record" id="documents-on-record" data-name="documents on record"><div class="card-head" style="align-items:center"><h2 class="heading">Documents on record</h2><a href="#" class="btn btn-secondary" data-action data-go="documents">All documents</a></div>
    <table class="docs"><colgroup><col style="width:46%"><col style="width:24%"><col style="width:30%"></colgroup>
      <thead><tr><th class="txt">Document</th><th class="num">Added</th><th class="txt">Status</th></tr></thead>
      <tbody>${d.documents.map(x => `<tr data-interact data-doc="${esc(x.title)}" tabindex="0">
        <td class="txt"><div class="doc"><span style="color:var(--action-default-100)">${icon('document', 24)}</span><div><b class="crop">${esc(x.title)}</b><span class="body crop">${esc(x.matter)}</span></div></div></td>
        <td class="num body">${esc(x.added)}</td>
        <td class="txt">${x.flag ? `<button class="btn btn-primary" data-action data-review="${esc(x.title)}">Review</button>` : `<span class="body crop">${esc(x.status)}</span>`}</td></tr>`).join('')}</tbody></table></section>`;
}

function upload(d) {
  return `<section class="card upload send-us-a-document" id="send-us-a-document" data-name="send us a document"><div style="display:grid;gap:8px"><h2 class="heading" style="display:flex;gap:8px;align-items:center"><span style="color:var(--action-default-100)">${icon('document', 24)}</span>Send us a document</h2><p class="body intro">We’ll file it to the right matter and confirm within 48 hours</p></div>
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
  const g = main.querySelector(':scope > .greeting'); if (g && g.nextElementSibling) g.nextElementSibling.style.marginTop = '';
  for (const el of main.children) {
    if (el.classList.contains('grid-overlay')) continue;
    el.style.gridRow = 'auto'; el.style.alignSelf = 'start';
    const h = el.offsetHeight + Math.min(0, parseFloat(getComputedStyle(el).marginTop) || 0);
    const n = Math.max(1, Math.ceil((h + GUT) / (ROW + GUT)));
    el.style.gridRow = 'span ' + n; el.style.alignSelf = (el.classList.contains('ad-div') || el.classList.contains('info-tab')) ? 'start' : 'stretch';
    if (el.classList.contains('row2')) for (const c of el.children) c.style.height = '100%';
    if (el.classList.contains('greeting') && el.nextElementSibling) {
      // the gap from the greeting to the next block is cut by two-thirds (≈68 → 24px)
      const gapNow = n * (ROW + GUT) - GUT - h + GUT;
      el.nextElementSibling.style.marginTop = -(gapNow - 24) + 'px';
    }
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

function needsYou(d) {
  if (!d.todos || !d.todos.length) return '';
  return `<section class="card needs-you" id="needs-you" data-name="needs you"><div><h2 class="heading">Needs you</h2><p class="body">${d.todos.length} things only you can do, in date order</p></div>
    <div class="todo-list">${d.todos.map(t => `<div class="todo" data-search><div class="todo-t"><b class="label">${esc(t.title)}</b><span class="body">${esc(t.meta)}</span></div><span class="body tabular todo-when">${esc(t.when)}</span>
      <button class="btn btn-primary" data-action ${t.go ? `data-go="${t.go}"` : t.compose ? `data-compose="${esc(t.compose)}"` : `data-mock="${esc(t.mock)}"`}>${esc(t.action)}</button></div>`).join('')}</div></section>`;
}
const head = (title, intro) => `<div style="display:grid;gap:8px"><h1 class="display">${esc(title)}</h1>${intro ? `<p class="body intro">${esc(intro)}</p>` : ''}</div>`;
const VIEWS = {
  overview: d => {
    const hour = new Date().getHours(); const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    return `<div class="greeting" style="display:grid;gap:4px"><h1 class="heading">${greet}, ${esc(d.client.firstName)}</h1><p class="body intro">Four matters are open. One objection needs your review before 2 March.</p></div>
    <section class="card stats info-tab" id="info-tab" data-name="info-tab">${d.stats.map(s => `<a href="#/${s.go || 'overview'}" class="stat" data-interact data-go="${s.go || 'overview'}"><span class="display tabular" data-stat='${JSON.stringify(s)}'>${s.format === 'naira-m' ? '₦' + s.value.toFixed(2) + 'm' : s.value}</span><span class="stat-ic">${icon(s.icon || 'document', 36)}</span><span class="body stat-label">${esc(s.label)}</span></a>`).join('')}</section>
    ${needsYou(d)}
    ${timeline(d)}
    <div class="row2">${fees(d)}${coming(d)}</div>
    <div class="row2">${documents(d)}${upload(d)}</div>`;
  },
  matters: d => `${head('Matters', 'Four open matters, one partner each. Each card shows where it stands and what happens next.')}
    ${timeline(d).replace(/<div class="tl-foot">[\s\S]*?<\/div>\s*<\/section>$/, '</section>')}
    <div class="grid8">${d.matters.map(m => { const f = d.fees.find(x => x.title.startsWith(m.title.split(',')[0])) || {}; const [, def] = AREA[m.area]; const done = Math.round(Math.max(0, Math.min(1, (D(d.today) - D(m.start)) / (D(m.end) - D(m.start)))) * 100);
      return `<section class="card span4 matter" data-search><div class="card-head" style="align-items:center"><h2 class="heading">${esc(m.title)}</h2><i class="cell" style="background:${v(def)}"></i></div>
        <p class="body">${esc(m.next)}</p>
        <div class="fee"><div class="labels"><span class="body">Time elapsed</span><span class="body tabular">${done}%</span></div><div class="bar"><i class="q" style="right:0;background:${v(AREA[m.area][2])}"></i><i class="b" style="width:${done}%;background:${v(def)}"></i></div></div>
        <div class="labels" style="display:flex;justify-content:space-between"><span class="body">Billed</span><span class="body tabular">${f.billed ? naira(f.billed) + ' of ' + naira(f.quoted) : '—'}</span></div>
        <div class="btns"><button class="btn btn-primary" data-action data-compose="${esc(m.title)}">Message about this</button><a href="#/documents" class="btn btn-secondary" data-action data-go="documents">Documents</a></div></section>`; }).join('')}</div>`,
  hearings: d => `${head('Hearings & deadlines', 'Everything with a date on it, in order. Add any of them to your calendar.')}
    <section class="card"><div class="evlist">${d.events.map(e => `<div class="ev" data-interact data-search><div class="d"><b class="tabular">${e.day}</b><span class="subtle">${e.month}</span></div><div><b>${esc(e.title)}</b><div class="body">${esc(e.body)}</div></div><button class="btn btn-secondary" data-action data-mock="Added “${esc(e.title)}” to your calendar">Add to calendar</button></div>`).join('')}</div></section>`,
  documents: d => `${head('Documents', 'Everything on record across your matters, and a place to send us new ones.')}<div class="row2">${documents(d).replace(/<a href="#\/documents"[^>]*>All documents<\/a>/, '')}${upload(d)}</div>`,
  messages: d => { const t = d.threads.find(x => x.id === state.thread) || d.threads[0]; state.thread = t.id;
    return `${head('Messages', 'Write to your lawyers directly. Replies usually come the same working day.')}
    <div class="row2 msgs"><section class="card" style="padding:0">${d.threads.map(x => `<a href="#/messages" class="thread ${x.id === t.id ? 'on' : ''}" data-action data-thread="${x.id}" data-search><div class="tt"><b class="crop1">${esc(x.from)}</b><span class="body tabular">${esc(x.time)}</span></div><span class="body crop1">${esc(x.subject)}</span>${x.unread ? '<i class="dot"></i>' : ''}</a>`).join('')}</section>
    <section class="card convo"><div><h2 class="heading">${esc(t.subject)}</h2><p class="body">With ${esc(t.from)}</p></div>
      <div class="bubbles" id="bubbles">${t.messages.map(bubble).join('')}</div>
      <form id="replyForm" class="reply"><textarea class="input" name="text" placeholder="Write a reply" data-interact required></textarea><div><button class="btn btn-md btn-primary" data-action type="submit">Send</button></div></form></section></div>`; },
  fees: d => `${head('Fees', 'Every step was quoted before we started. Pay invoices here when they fall due.')}
    <div class="row2">${fees(d).replace(/<div class="next-inv">[\s\S]*?<\/div><\/section>$/, '</section>')}
    <section class="card"><h2 class="heading">Invoices</h2><table class="docs"><colgroup><col style="width:30%"><col style="width:24%"><col style="width:20%"><col style="width:26%"></colgroup>
      <thead><tr><th class="txt">Invoice</th><th class="num">Date</th><th class="num">Amount</th><th class="txt">Status</th></tr></thead>
      <tbody>${d.invoices.map(x => `<tr data-interact data-search><td class="txt"><span class="crop label">${esc(x.no)}</span><span class="crop body">${esc(x.matter)}</span></td><td class="num body">${esc(x.date)}</td><td class="num body">${naira(x.amount)}</td><td class="txt">${x.due ? `<button class="btn btn-primary" data-action data-pay="${esc(x.no)}">Pay ${naira(x.amount)}</button>` : `<span class="body crop">${esc(x.status)}</span>`}</td></tr>`).join('')}</tbody></table></section></div>`,
  account: d => `${head('Account', 'Your details and how we keep in touch.')}
    <div class="row2"><section class="card"><form id="accountForm" class="upload">
      <h2 class="heading">Your details</h2>
      <label class="field"><span>Full name</span><input class="input" name="name" value="${esc(d.client.name)}" data-interact></label>
      <label class="field"><span>Email</span><input class="input" name="email" type="email" placeholder="you@example.com" value="${esc(localStorage.getItem('ff-email') || '')}" data-interact></label>
      <label class="field"><span>Phone</span><input class="input" name="phone" placeholder="+234" data-interact></label>
      <div class="btns"><button class="btn btn-md btn-primary" data-action type="submit">Save changes</button><button class="btn btn-md btn-secondary" data-action type="button" id="signOut">Sign out</button></div></form></section>
    <section class="card upload"><h2 class="heading">Notifications</h2>
      ${['Email me when a document needs review', 'Remind me a week before each hearing', 'Send invoices by email', 'Text me on deadline days'].map((x, i) => `<label class="check" data-interact><input type="checkbox" ${i < 3 ? 'checked' : ''}><span class="body" style="color:var(--text-strong-100)">${x}</span></label>`).join('')}</section></div>`,
};
const bubble = m => `<div class="bubble ${m.me ? 'me' : ''}"><div class="body" style="color:inherit">${esc(m.text)}</div><span class="body at">${esc(m.at)}</span></div>`;
const state = { view: 'overview', thread: null, data: null };

function banner(d) {
  const el = $('#banner'); if (!el) return;
  const n = d.notice;
  if (!n || n.kind !== 'official' || sessionStorage.getItem('ff-banner-closed') === n.title) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = `<div class="banner-in">${icon('deadline', 16)}<p class="body"><b class="label">${esc(n.title)}</b> · ${esc(n.body)}</p><button class="btn btn-primary" data-action data-notice>Read the notice</button><button class="btn" data-action id="bannerX" aria-label="Dismiss">${icon('close', 16)}</button></div>`;
  bindInteractive(el);
  el.querySelector('[data-notice]').addEventListener('click', () => openNotice(d));
  el.querySelector('#bannerX').addEventListener('click', () => { sessionStorage.setItem('ff-banner-closed', n.title); el.hidden = true; snapRows(); });
}

function render(d) {
  state.data = d;
  $('#topnav').innerHTML = `<div class="brand">${logo()}</div><div class="topbar"><label class="search" data-interact>${icon('search', 16)}<input id="q" placeholder="Search matters or documents" aria-label="Search"></label><div class="acts">
      <button class="btn btn-primary" data-action id="msgBtn">Message ${esc(d.partner.name.split(' ')[0])} ${icon('messages', 16)}</button>
      <button class="avatar" data-action id="avatar" title="Sign out" style="border:0">${esc(d.client.initials)}</button></div></div>`;
  wireTop(d);
  route(true);
}

function route(first) {
  const d = state.data; if (!d) return;
  const key = (location.hash.replace(/^#\/?/, '') || 'overview');
  const view = VIEWS[key] ? key : 'overview';
  state.view = view;
  if (!$('#sidebar .goo')) $('#sidebar').innerHTML = sidebar(d, view);
  moveGoo(view, first);
  const main = $('#main');
  const paint = () => {
    main.innerHTML = VIEWS[view](d);
    document.title = NAV.find(n => n[0] === view)[2] + ' · Fourfield client portal';
    bindInteractive(); wireView(d);
    const q = $('#q'); if (q && q.value) q.dispatchEvent(new Event('input'));
    snapRows(); document.fonts.ready.then(snapRows);
    animate();
    if (!first) { main.style.opacity = '1'; scrollTo({ top: 0 }); }
  };
  bindInteractive($('#sidebar'));
  if (first || reducedMotion()) return paint();
  main.style.transition = `opacity ${PAGE_FADE}ms var(--ease)`; main.style.opacity = '0';
  setTimeout(paint, PAGE_FADE);
}
const PAGE_FADE = 300;

// ---------- side nav: the selected highlight travels on translateY and morphs (SVG goo filter + GSAP)
function moveGoo(view, instant) {
  const nav = $('#sidebar .nav'); if (!nav) return;
  const links = [...nav.querySelectorAll('a[data-view]')];
  links.forEach(l => { const on = l.dataset.view === view; l.classList.toggle('on', on); on ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
  const target = links.find(l => l.dataset.view === view); if (!target) return;
  const y = target.offsetTop; const ga = nav.querySelector('.ga'), gb = nav.querySelector('.gb');
  if (instant || reducedMotion() || !window.gsap) { [ga, gb].forEach(b => b.style.transform = `translateY(${y}px)`); return; }
  const lead = durationFor(target.offsetWidth) / 1000;      // inverse-to-width timing
  const trail = Math.min(0.333, lead * 1.45);                // micro-interaction cap
  gsap.killTweensOf([ga, gb]);
  gsap.to(ga, { y, duration: lead, ease: GSAP_EASE });
  gsap.to(gb, { y, duration: trail, ease: GSAP_EASE });
}
addEventListener('hashchange', () => route(false));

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

// ---------- chat: message squares rise on translateY from beneath the composer
function riseFromComposer(els, stagger = 0) {
  const form = $('#replyForm'); if (!form || !window.gsap || reducedMotion()) return;
  const floor = form.getBoundingClientRect().bottom;
  [].concat(els).forEach((el, i) => {
    const r = el.getBoundingClientRect(); const dy = Math.max(0, floor - r.top);
    gsap.fromTo(el, { y: dy, opacity: 0 }, { y: 0, opacity: 1, duration: durationFor(r.width) / 1000, ease: GSAP_EASE, delay: i * stagger });
  });
}

// ---------- interactions
function wireTop(d) {
  $('#avatar').addEventListener('click', () => { localStorage.removeItem('ff-name'); localStorage.removeItem('ff-session'); pageLeave('/'); });
  $('#msgBtn').addEventListener('click', () => openMessage(d));
  $('#q').addEventListener('input', e => { const q = e.target.value.toLowerCase(); document.querySelectorAll('#main [data-doc], #main .ev, #main [data-search]').forEach(n => { n.style.display = !q || n.textContent.toLowerCase().includes(q) ? '' : 'none'; }); snapRows(); });
}

// ---------- timeline follows the mouse
function wireTimeline(d) {
  const body = $('#main .tl-body'); if (!body) return;
  const plot = body.querySelector('.tl-plot'); const r = d.range;
  const cur = document.createElement('i'); cur.className = 'tl-cursor'; cur.innerHTML = '<span></span>'; plot.appendChild(cur);
  const tip = document.createElement('div'); tip.className = 'tl-tip'; tip.setAttribute('role', 'status'); body.appendChild(tip);
  const rows = [...body.querySelectorAll('.tl-row')];
  const fmt = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const day = 864e5;
  const hide = () => { cur.style.display = 'none'; tip.classList.remove('on'); rows.forEach(x => x.classList.remove('hl')); };
  body.addEventListener('pointerleave', hide);
  body.addEventListener('pointermove', e => {
    const pr = plot.getBoundingClientRect(), br = body.getBoundingClientRect();
    const x = e.clientX - pr.left; if (x < 0 || x > pr.width) return hide();
    const t = D(r.from).getTime() + (x / pr.width) * (D(r.to) - D(r.from));
    cur.style.display = 'block'; cur.style.left = x + 'px'; cur.firstChild.textContent = fmt(t);
    const i = rows.findIndex(row => { const rr = row.getBoundingClientRect(); return e.clientY >= rr.top && e.clientY < rr.bottom; });
    rows.forEach((row, k) => row.classList.toggle('hl', k === i));
    if (i < 0) { tip.classList.remove('on'); return; }
    const m = d.matters[i]; const today = D(d.today).getTime();
    const status = t < D(m.start) ? 'Not started yet' : t > D(m.end) ? 'Expected to be closed' : t <= today ? 'In progress' : 'Planned';
    const marks = [...m.done.map(s => ['Step done', s]), ...m.upcoming.map(s => ['Next step', s]), ...(m.deadline ? [['Deadline', m.deadline]] : [])];
    const near = marks.map(([k, s]) => [k, s, Math.abs(D(s) - t)]).sort((a, b) => a[2] - b[2])[0];
    tip.innerHTML = `<b class="label">${esc(m.title)}</b><span class="body">${fmt(t)} · ${status}</span>${near && near[2] < 10 * day ? `<span class="body">${near[0]} · ${fmt(D(near[1]))}</span>` : ''}`;
    let tx = e.clientX - br.left + 16; const ty = rows[i].getBoundingClientRect().bottom - br.top + 8;
    tip.classList.add('on'); if (tx + tip.offsetWidth > br.width) tx = e.clientX - br.left - tip.offsetWidth - 16;
    tip.style.transform = `translate(${tx}px, ${ty}px)`;
  });
}

function wireView(d) {
  wireTimeline(d);
  document.querySelectorAll('#main [data-notice]').forEach(b => b.addEventListener('click', () => openNotice(d)));
  document.querySelectorAll('#main [data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); location.hash = '#/' + a.dataset.go; }));
  document.querySelectorAll('#main [data-mock]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); toast(`${icon('check', 16)} ${esc(a.dataset.mock)}`); }));
  document.querySelectorAll('#main [data-review]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); toast(`Opening “${esc(b.dataset.review)}” for your review (mock)`); }));
  document.querySelectorAll('#main [data-doc]').forEach(r => { const open = () => toast(`Opening “${esc(r.dataset.doc)}” (mock)`); r.addEventListener('click', open); r.addEventListener('keydown', e => { if (e.key === 'Enter') open(); }); });
  document.querySelectorAll('#main [data-compose]').forEach(b => b.addEventListener('click', () => openMessage(d, b.dataset.compose)));
  document.querySelectorAll('#main [data-thread]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); state.thread = a.dataset.thread; const t = d.threads.find(x => x.id === a.dataset.thread); if (t) t.unread = false; route(false); }));
  document.querySelectorAll('#main [data-pay]').forEach(b => b.addEventListener('click', async e => {
    e.stopPropagation(); b.disabled = true; const was = b.innerHTML; b.innerHTML = '<span class="spinner"></span><span>Paying</span>';
    const r = await fetch('/api/invoices/pay', { method: 'POST' }).then(x => x.json()).catch(() => ({ receipt: 'FF-RCT-LOCAL' }));
    const inv = d.invoices.find(x => x.no === b.dataset.pay); if (inv) { inv.due = false; inv.status = 'Paid'; }
    toast(`${icon('check', 16)} Test payment recorded. Receipt ${esc(r.receipt)}`); route(false);
  }));
  const reply = $('#replyForm');
  if (reply) requestAnimationFrame(() => riseFromComposer([...document.querySelectorAll('#bubbles .bubble')], 0.06));
  if (reply) reply.addEventListener('submit', async e => {
    e.preventDefault(); const ta = reply.querySelector('textarea'); const text = ta.value.trim(); if (!text) return;
    const t = d.threads.find(x => x.id === state.thread); const box = $('#bubbles');
    const mine = { me: true, at: 'Sending…', text }; t.messages.push(mine); box.insertAdjacentHTML('beforeend', bubble(mine)); ta.value = ''; snapRows(); riseFromComposer(box.lastElementChild);
    await fetch('/api/messages', { method: 'POST' }).catch(() => {}); mine.at = 'Just now'; box.lastElementChild.querySelector('.at').textContent = 'Just now';
    box.insertAdjacentHTML('beforeend', `<div class="bubble typing" id="typing"><span class="spinner"></span><span class="body">${esc(t.from.split(' ')[0])} is writing</span></div>`); snapRows(); riseFromComposer(box.lastElementChild);
    const r = await fetch('/api/messages/reply').then(x => x.json()).catch(() => ({ at: 'Just now', text: 'Thanks, noted.' }));
    $('#typing')?.remove(); const theirs = { me: false, at: r.at, text: r.text }; t.messages.push(theirs); box.insertAdjacentHTML('beforeend', bubble(theirs)); snapRows(); riseFromComposer(box.lastElementChild);
  });
  const acc = $('#accountForm');
  if (acc) {
    acc.addEventListener('submit', async e => {
      e.preventDefault(); const b = acc.querySelector('[type=submit]'); b.disabled = true; const was = b.innerHTML; b.innerHTML = '<span class="spinner"></span><span>Saving</span>';
      const f = Object.fromEntries(new FormData(acc)); await fetch('/api/account', { method: 'POST' }).catch(() => {});
      if (f.name) { localStorage.setItem('ff-name', f.name); d.client.name = f.name; d.client.firstName = f.name.split(' ')[0]; d.client.initials = f.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase(); $('#avatar').textContent = d.client.initials; }
      if (f.email) localStorage.setItem('ff-email', f.email);
      b.disabled = false; b.innerHTML = was; toast(`${icon('check', 16)} Saved`);
    });
    $('#signOut').addEventListener('click', () => { localStorage.removeItem('ff-name'); localStorage.removeItem('ff-session'); pageLeave('/'); });
  }
  const drop = $('#drop'); if (!drop) return;
  const file = drop.querySelector('input');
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

function openNotice(d) {
  const s = document.createElement('div'); s.className = 'scrim';
  const rows = [['Objection deadline', '14 Mar 2027'], ['Draft ready for your review', '2 Mar 2027'], ['Filing closes', '16:00']];
  s.innerHTML = `<div class="modal" data-modal role="dialog" aria-modal="true" aria-labelledby="nt">
    <div class="card-head" style="align-items:center"><h2 class="heading" id="nt">${esc(d.notice.title)}</h2><button class="btn" data-action id="x" aria-label="Close">${icon('close', 16)}</button></div>
    <p class="body">A neighbouring claim has been registered against Plot 118, Kuje. To protect your title we will file an objection with the Abuja Geographic Information Systems office before the deadline.</p>
    <div>${rows.map(([k, v]) => `<div class="kv"><span class="body">${k}</span><span class="body tabular">${v}</span></div>`).join('')}</div>
    <p class="body">We’ll have the draft ready for you by 2 March. You only need to read and approve it; we handle the filing.</p>
    <div class="btns"><button class="btn btn-md btn-primary" data-action id="cal">Add to calendar</button><button class="btn btn-md btn-secondary" data-action id="ask">Message Adaeze</button></div></div>`;
  document.body.appendChild(s); bindInteractive(s);
  requestAnimationFrame(() => s.classList.add('on'));
  const close = () => { s.classList.remove('on'); setTimeout(() => s.remove(), 250); removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', onKey);
  s.addEventListener('click', e => { if (e.target === s) close(); });
  s.querySelector('#x').addEventListener('click', close);
  s.querySelector('#cal').addEventListener('click', () => { close(); toast(`${icon('check', 16)} Objection deadline added to your calendar`); });
  s.querySelector('#ask').addEventListener('click', () => { close(); setTimeout(() => openMessage(d, 'Perfection of title, Plot 118'), 270); });
  setTimeout(() => s.querySelector('#x').focus(), 50);
}

function openMessage(d, matter) {
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="modal" data-modal role="dialog" aria-modal="true" aria-label="Message ${esc(d.partner.name)}">
    <div class="card-head" style="align-items:center"><h2 class="heading">Message ${esc(d.partner.name)}</h2><button class="btn" data-action id="x" aria-label="Close">${icon('close', 16)}</button></div>
    <label class="field"><span>Matter</span><select class="select" data-interact>${d.matterOptions.map(o => `<option ${o === matter ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
    <label class="field"><span>Your message</span><textarea class="input" placeholder="Ask anything about your matter" data-interact></textarea></label>
    <div><button class="btn btn-md btn-primary" data-action id="send"><span>Send message</span>${icon('arrow', 16)}</button></div></div>`;
  document.body.appendChild(s); bindInteractive(s);
  requestAnimationFrame(() => s.classList.add('on'));
  const close = () => { s.classList.remove('on'); setTimeout(() => s.remove(), 250); };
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
