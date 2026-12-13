// Fourfield motion rules, in one place.
// 1. User actions (press, click, submit): scale between 0.95 and 1.05, saturation and brightness down to 85%.
// 2. User interactions (hover, focus): no scale, saturation and brightness down to 95%.
// 3. Anything wider or taller than 200px never moves, unless it is a modal.
// 4. Loading and rotation always turn clockwise.
// 5. Every transition eases in. Micro-interactions last at most 333ms; page transitions may run past 500ms.
// 6. Duration falls as an object gets wider (t = 192.7 + 10516 / width), kept between 200 and 850ms.

export const EASE = 'ease-in';
export const GSAP_EASE = 'power1.in';
export const PAGE_MS = 600;

export const durationFor = (width) => Math.round(Math.min(850, Math.max(200, 192.7 + 10516 / Math.max(1, width))));
export const microFor = (width) => Math.min(333, durationFor(width));
export const isLarge = (el) => { const r = el.getBoundingClientRect(); return (r.width > 200 || r.height > 200) && !el.closest('[data-modal]'); };

const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function tune(el) {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--t-micro', microFor(r.width) + 'ms');
  // a befitting press: small controls dip further, wide ones barely
  const s = r.width < 48 ? 0.95 : r.width < 120 ? 0.97 : 0.98;
  el.style.setProperty('--press-scale', isLarge(el) || reduce.matches ? '1' : String(s));
}

export function bindInteractive(root = document) {
  const els = root.querySelectorAll('[data-action], [data-interact]');
  els.forEach(el => {
    if (el.dataset.motionBound) { tune(el); return; }
    el.dataset.motionBound = '1';
    tune(el);
    el.addEventListener('pointerenter', () => tune(el), { passive: true });
  });
}

export function bindAll() {
  bindInteractive();
  let raf; addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => bindInteractive()); });
}

export function pageLeave(href) {
  const veil = document.createElement('div');
  veil.className = 'page-veil'; document.body.appendChild(veil);
  requestAnimationFrame(() => veil.classList.add('in'));
  setTimeout(() => { location.href = href; }, reduce.matches ? 0 : PAGE_MS);
}

export function pageEnter() {
  document.documentElement.classList.add('entering');
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('entering')));
}

export const reducedMotion = () => reduce.matches;
