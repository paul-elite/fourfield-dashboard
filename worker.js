// Mock server for the Fourfield client dashboard. Every response waits a little,
// like a real backend would, so the front end's loading states are honest.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jitter = (min, max) => min + Math.random() * (max - min);
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

const DASHBOARD = (name) => ({
  client: { name, firstName: name.split(' ')[0], initials: name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() },
  today: '2026-12-12',
  partner: { name: 'Adaeze Nwosu', role: 'Partner, Land & title', phone: '+234 803 000 4471', email: 'adaeze@fourfield.law' },
  unread: 2,
  notice: { title: 'Objection due 14 March 2027', body: 'Plot 118, Kuje. We’ll have the draft ready for you by 2 March' },
  stats: [
    { value: 4, format: 'int', label: 'matters open, one partner each' },
    { value: 1.62, format: 'naira-m', label: 'billed of ₦2.40m quoted' },
    { value: '3 Feb', format: 'text', label: 'next hearing, Federal High Court' },
    { value: 11, format: 'int', label: 'documents on record' },
  ],
  range: { from: '2026-10-01', to: '2027-05-31' },
  matters: [
    { area: 'land', title: 'Perfection of title, Plot 118', next: 'Next: survey on site, 9 Jan', start: '2026-10-08', end: '2027-05-06', done: ['2026-10-10', '2026-11-28'], upcoming: ['2027-01-09', '2027-04-24'], deadline: '2027-03-14' },
    { area: 'agri', title: 'Outgrower contract, Mararaba Co-op', next: 'Next: your comments on draft 2', start: '2026-10-28', end: '2027-02-06', done: ['2026-10-30', '2026-12-08'], upcoming: ['2027-01-12', '2027-02-04'] },
    { area: 'water', title: 'Irrigation licence renewal', next: 'Next: ministry decision, mid Feb', start: '2026-10-01', end: '2027-04-10', done: ['2026-10-18', '2026-12-08'], upcoming: ['2027-02-15'] },
    { area: 'disputes', title: 'Boundary claim, Kuje', next: 'Next: hearing, 3 Feb', start: '2026-10-25', end: '2027-05-31', done: ['2026-11-21'], upcoming: ['2027-01-15', '2027-04-02'] },
  ],
  fees: [
    { area: 'land', title: 'Perfection of title, Plot 118', billed: 620, quoted: 850 },
    { area: 'disputes', title: 'Boundary claim, Kuje', billed: 420, quoted: 800 },
    { area: 'agri', title: 'Outgrower contract, Mararaba Co-op', billed: 400, quoted: 400 },
    { area: 'water', title: 'Irrigation licence renewal', billed: 180, quoted: 350 },
  ],
  nextInvoice: { title: 'Next invoice: ₦180k on 15 Jan', body: 'Survey fee for Plot 118, as quoted in October' },
  events: [
    { day: '09', month: 'Jan', title: 'Survey on site, Plot 118', body: '10:00 at Kuje. Bring your C of O', area: 'land' },
    { day: '15', month: 'Jan', title: 'Survey fee invoice', body: '₦180k, as quoted', area: 'agri-strong' },
    { day: '20', month: 'Jan', title: 'Sign the outgrower contract', body: 'At our Abuja office or by e-signature', area: 'agri' },
    { day: '03', month: 'Feb', title: 'Hearing, boundary claim', body: 'Federal High Court, Abuja. You don’t need to attend', area: 'disputes' },
    { day: '02', month: 'Mar', title: 'Objection draft ready', body: 'We’ll post it here for your review', area: 'land' },
    { day: '14', month: 'Mar', title: 'Objection deadline', body: 'Plot 118. Filing closes at 16:00', area: 'danger' },
  ],
  documents: [
    { title: 'Survey plan, signed', matter: 'Perfection of title, Plot 118', added: '28 Nov 2026', status: 'Filed' },
    { title: 'Outgrower agreement, draft 2', matter: 'Outgrower contract', added: '06 Dec 2026', status: 'Needs your review', flag: true },
    { title: 'Ministry acknowledgement', matter: 'Irrigation licence renewal', added: '02 Dec 2026', status: 'On record' },
    { title: 'Statement of claim', matter: 'Boundary claim, Kuje', added: '19 Nov 2026', status: 'Filed' },
    { title: 'Certificate of occupancy', matter: 'Perfection of title, Plot 118', added: '14 Oct 2026', status: 'On record' },
  ],
  matterOptions: ['Perfection of title, Plot 118', 'Outgrower contract, Mararaba Co-op', 'Irrigation licence renewal', 'Boundary claim, Kuje'],
  typeOptions: ['Survey plan', 'Certificate of occupancy', 'Deed of assignment', 'Lease', 'Correspondence', 'Other'],
});

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/signup' && req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      await sleep(jitter(900, 1400));
      const name = String(body.name || '').trim() || 'Chidinma Okafor';
      return json({ ok: true, session: crypto.randomUUID(), name });
    }
    if (url.pathname === '/api/dashboard') {
      await sleep(jitter(700, 1200));
      const name = url.searchParams.get('name') || 'Chidinma Okafor';
      return json(DASHBOARD(name.slice(0, 60)));
    }
    if (url.pathname === '/api/documents' && req.method === 'POST') {
      await sleep(jitter(1000, 1600));
      return json({ ok: true, reference: 'FF-DOC-' + Math.floor(1000 + Math.random() * 9000) });
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    const res = await env.ASSETS.fetch(req);
    const out = new Response(res.body, res); out.headers.set('x-robots-tag', 'noindex'); return out;
  },
};
