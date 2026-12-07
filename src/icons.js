const paths = {
  book: '<path d="M12 5.5C9 3.5 6 3.5 2.5 4.5v14c3.5-1 6.5-1 9.5 1 3-2 6-2 9.5-1v-14c-3.5-1-6.5-1-9.5 1Zm0 0v14"/>',
  external: '<path d="M7 17 17 7M7 7h10v10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20.5 14A8.8 8.8 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
  layout: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  code: '<path d="m7.5 7-5 5 5 5m9-10 5 5-5 5m-3-13-3 16"/>',
  preview: '<rect x="2.5" y="3.5" width="19" height="14" rx="2.5"/><path d="M12 17.5v3m-4 0h8"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  collapse: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  nodes: '<rect x="8.5" y="2.5" width="7" height="5" rx="1"/><path d="M12 7.5V12m-7 4v-4h14v4"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>',
  minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14m-7-7v14"/>',
  fit: '<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4"/><rect x="7" y="8" width="10" height="8" rx="1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  export: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10L13 3Zm0 0v7h7"/><path d="M12 12v6m-2.5-2.5L12 18l2.5-2.5"/>',
  file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10L13 3Zm0 0v7h7"/>',
  disk: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7.5 10l2.5 2.5 5-5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  alert: '<path d="m10.4 4-8 14a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7l-8-14a1.85 1.85 0 0 0-3.2 0ZM12 9v4m0 3v.2"/>'
}
export function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + paths[name] + '</svg>'
}
export function fillIcons() {
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
}
