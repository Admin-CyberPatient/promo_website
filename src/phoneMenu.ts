/** Phone menu (21 Dec): the Menu button in the bar opens the pages and Sign in in a panel under it. */
export function phoneMenu() {
  const btn = document.querySelector<HTMLButtonElement>('.oc-mb');
  const panel = document.getElementById('oc-mnav');
  if (!btn || !panel) return;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    panel.hidden = !open;
  };
  btn.addEventListener('click', () => set(panel.hidden));
  panel.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !(e.target as Element).closest('.oc-top')) set(false); });
  matchMedia('(min-width: 601px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

/** Phone hero (21 Dec): the patients sit under the visit card, so tapping one scrolls back up to show their visit. */
export function heroTap() {
  document.addEventListener('click', (e) => {
    if (!matchMedia('(max-width: 600px)').matches || !(e.target as Element).closest('.r8-hero .wv-card')) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => document.querySelector('.r8-hero .wv-visit')?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' }), 60);
  });
}
