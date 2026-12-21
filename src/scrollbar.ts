/**
 * 18 Dec (Samyak, of the slim scroll bar: "yeah but does it need this bg?"): on Windows the browser's own scroll bar
 * always keeps a strip of its own down the right edge, whatever colour its track is. So the site hides it and draws a
 * thin handle that floats over the page instead, like a Mac's: it shows while you scroll or point at the right edge,
 * fades after a moment, and can be dragged. Wheel, keys and touch scroll the page as before. Phones and touch screens
 * already have floating bars, so there it does nothing and the native one stays.
 */
export function floatingScrollbar() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  root.classList.add('oc-fsb-on');
  const bar = document.createElement('div');
  bar.className = 'oc-fsb';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'oc-fsb-t';
  bar.append(thumb);
  document.body.append(bar);

  /** Is the page under this height of the right edge dark (the navy sections)? The first painted background wins. */
  const onDark = (y: number) => {
    let el = document.elementFromPoint(innerWidth - 24, Math.min(innerHeight - 2, Math.max(2, y))) as Element | null;
    for (; el && el !== root; el = el!.parentElement) {
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m || (m[3] !== undefined && +m[3] < 0.5)) continue;
      return 0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2] < 128;
    }
    return false;
  };
  let hide = 0;
  const show = () => { bar.classList.add('on'); clearTimeout(hide); hide = window.setTimeout(() => { if (!bar.matches(':hover') && !drag) bar.classList.remove('on'); }, 1100); };
  const place = () => {
    const vh = innerHeight, sh = root.scrollHeight;
    if (sh <= vh + 1) { bar.style.display = 'none'; return; }
    bar.style.display = '';
    const h = Math.max(40, (vh * vh) / sh);
    const y = (scrollY / (sh - vh)) * (vh - h - 8) + 4;
    thumb.style.height = h + 'px';
    thumb.style.transform = `translateY(${y}px)`;
    bar.classList.toggle('dark', onDark(y + h / 2));
  };
  let drag: { y: number; s: number } | null = null;
  thumb.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, s: scrollY }; thumb.setPointerCapture(e.pointerId); bar.classList.add('drag'); e.preventDefault(); });
  thumb.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const vh = innerHeight, sh = root.scrollHeight, h = thumb.offsetHeight;
    scrollTo({ top: drag.s + ((e.clientY - drag.y) * (sh - vh)) / (vh - h - 8), behavior: 'instant' as ScrollBehavior });
  });
  const end = () => { drag = null; bar.classList.remove('drag'); show(); };
  thumb.addEventListener('pointerup', end);
  thumb.addEventListener('pointercancel', end);
  addEventListener('scroll', () => { place(); show(); }, { passive: true });
  addEventListener('resize', place);
  addEventListener('pointermove', (e) => { if (innerWidth - e.clientX < 16) show(); }, { passive: true });
  new ResizeObserver(place).observe(document.body);
  place();
}
