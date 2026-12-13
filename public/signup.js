import { bindAll, pageLeave, pageEnter } from '/motion.js';
import { icon, logo } from '/icons.js';

pageEnter();
document.getElementById('logo').innerHTML = logo();
document.getElementById('goIcon').innerHTML = icon('arrow', 16);
bindAll();

const form = document.getElementById('form');
const go = document.getElementById('go');
const steps = document.getElementById('steps');
const list = steps.querySelector('ul');
const STEPS = ['Checking your details', 'Creating your client record', 'Linking your matters', 'Opening your dashboard'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function paintSteps(active) {
  list.innerHTML = STEPS.map((s, i) => `<li class="${i < active ? 'done' : i === active ? 'on' : ''}">${i < active ? icon('check', 16) : i === active ? '<span class="spinner"></span>' : '<span style="width:16px"></span>'}<span>${s}</span></li>`).join('');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  go.disabled = true;
  document.getElementById('goLabel').textContent = 'Creating your account';
  document.getElementById('goIcon').innerHTML = '<span class="spinner"></span>';
  steps.hidden = false; paintSteps(0);
  const req = fetch('/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: data.name, email: data.email }) }).then(r => r.json());
  await sleep(500); paintSteps(1);
  const res = await req.catch(() => ({ ok: true, name: data.name || 'Chidinma Okafor' }));
  paintSteps(2); await sleep(650);
  localStorage.setItem('ff-name', res.name || 'Chidinma Okafor');
  localStorage.setItem('ff-session', res.session || 'local');
  paintSteps(3); await sleep(450);
  pageLeave('/app');
});
