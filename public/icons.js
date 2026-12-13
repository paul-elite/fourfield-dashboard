// Fourfield icons: Lucide (ISC) redrawn with sharp corners and slanted 5.36° to match the cell.
const B = {
  home: '<path d="M15 21 L15 13 L15 12 L14 12 L10 12 L9 12 L9 13 L9 21"/><path d="M3 10 L3.709 8.472 L10.709 2.472 L13.291 2.472 L20.291 8.472 L21 10 L21 19 L21 21 L19 21 L5 21 L3 21 L3 19 Z"/>',
  matters: '<path d="M20 20 L22 20 L22 18 L22 8 L22 6 L20 6 L12.1 6 L10.41 5.1 L9.6 3.9 L7.93 3 L4 3 L2 3 L2 5 L2 18 L2 20 L4 20 Z"/>',
  deadline: '<circle cx="12" cy="12" r="10"/><path d="M12 6 L12 12 L16 14"/>',
  document: '<path d="M6 22 L4 22 L4 20 L4 4 L4 2 L6 2 L14 2 L15.704 2.706 L19.292 6.294 L20 8 L20 20 L20 22 L18 22 Z"/><path d="M14 2 L14 7 L14 8 L15 8 L20 8"/><path d="M10 9 L8 9"/><path d="M16 13 L8 13"/><path d="M16 17 L8 17"/>',
  messages: '<path d="M22 19 L7.5 19 L2 22.5 L2 3 L22 3 Z"/>',
  law: '<path d="M12 3 L12 21"/><path d="M19 8 L22 16 A5 5 0 0 1 16 16 Z L19 7"/><path d="M3 7 L4 7 A17 17 0 0 0 12 5 A17 17 0 0 0 20 7 L21 7"/><path d="M5 8 L8 16 A5 5 0 0 1 2 16 Z L5 7"/><path d="M7 21 L17 21"/>',
  account: '<path d="M19 21 L19 19 A4 4 0 0 0 15 15 L9 15 A4 4 0 0 0 5 19 L5 21"/><circle cx="12" cy="7" r="4"/>',
  search: '<path d="M21 21 L16.66 16.66"/><circle cx="11" cy="11" r="8"/>',
  phone: '<path d="M13.832 16.568 L15.045 16.265 L15.4 15.8 L17 15 L20 15 L22 15 L22 17 L22 20 L22 22 L20 22 A18 18 0 0 1 2 4 L4 2 L7 2 L9 2 L9 4 L9 7 L8.2 8.6 L7.732 8.951 L7.44 10.184 A14 14 0 0 0 13.832 16.568"/>',
  mail: '<path d="M22 7 L13.009 12.727 L11 12.727 L2 7"/><rect x="2" y="4" width="20" height="16"/>',
  chevron: '<path d="M9 18 L15 12 L9 6"/>',
  arrow: '<path d="M5 12 L19 12"/><path d="M12 5 L19 12 L12 19"/>',
  calendar: '<path d="M8 2 L8 5"/><path d="M16 2 L16 5"/><rect x="3" y="3" width="18" height="18"/><path d="M3 9 L21 9"/>',
  check: '<path d="M20 6 L9 17 L4 12"/>',
  close: '<path d="M6 6 L18 18"/><path d="M18 6 L6 18"/>',
};
export const icon = (name, size = 16, cls = '') => `<svg class="ic ic-${size} ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${size === 16 ? 1.875 : +(36 / size).toFixed(3)}" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><g transform="translate(1.125 0) skewX(-5.36)">${B[name]}</g></svg>`;
export const mark = (size = 44) => `<svg width="${size}" height="${Math.round(size * 40 / 44)}" viewBox="0 0 88 80" fill="none" aria-hidden="true"><g stroke="#0088FF" stroke-width="4" stroke-linejoin="miter">
  <path d="M5 2 L37 2 L34 34 L2 34 Z"/><path d="M51 2 L83 2 L80 34 L48 34 Z" fill="#9CDBF0"/><path d="M5 44 L37 44 L34 76 L2 76 Z"/><path d="M51 44 L83 44 L80 76 L48 76 Z"/></g></svg>`;
export const logo = () => `<a class="logo" href="/app" data-action>${mark(40)}<span><b>Fourfield</b><small><i>Land</i><i>Agriculture</i><i>Law</i></small></span></a>`;
