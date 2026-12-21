// The four visit cards replay their moment on a gentle loop (Samyak, 20 Dec: "keep the animation looping, dont stop
// after doing it once, dont go overboard with it"). Each card plays once when it scrolls in (the board adds .in to its
// row), holds the finished scene, then its moving parts fade out together (.out), reset unseen (.rs) and play again.
// Only while the card is on screen; never with Pause motion on or reduced motion. The CSS is in genSite.js.
const CYCLE = 9000; // the moment plays in about 4 s, then holds for about 5 s
const OUT = 700;

export function loopVisits() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const onScreen = new Set<Element>();
  const watched = new WeakSet<Element>();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target))), { threshold: 0.4 });
  const next = new Map<Element, number>();
  setInterval(() => {
    const now = performance.now();
    const paused = !!document.querySelector('.oc-pz-on');
    document.querySelectorAll<HTMLElement>('.oc-v').forEach((v) => {
      if (!watched.has(v)) { watched.add(v); io.observe(v); }
      if (paused || !v.closest('.in') || !onScreen.has(v)) { next.delete(v); return; }
      const t = next.get(v);
      if (t === undefined) { next.set(v, now + CYCLE); return; }
      if (now < t) return;
      next.set(v, now + CYCLE + OUT);
      v.classList.add('out');
      setTimeout(() => {
        v.classList.add('rs');
        void v.offsetWidth;
        v.classList.remove('out');
        void v.offsetWidth;
        v.classList.remove('rs');
      }, OUT);
    });
  }, 250);
}
