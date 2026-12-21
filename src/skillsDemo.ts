// The six skills section (21 Dec): the radar fills patient by patient once it is in view, the skills list counts up
// with it, and the rotation's certificate is earned when every skill passes 80%; then the next rotation, in a loop. Hovering or focusing a skill, on the
// radar or in the list, highlights it in both. A rotation button jumps to that rotation.
// Scores are illustrative (01: "Scores and history are illustrative"). Plain DOM: the board runtime skips #sk-demo.

const ROTS = ['Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology', 'Musculoskeletal', 'Neurology', 'OB-GYN', 'Ophthalmology', 'Pediatrics', 'Respirology', 'Surgery', 'Urology'];
const TARGET = 80;
const C = 180, R = 118;
const pt = (i: number, v: number) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [C + Math.cos(a) * R * v / 100, C + Math.sin(a) * R * v / 100]; };

export function skillsDemo() {
  const root = document.querySelector<HTMLElement>('#sk-demo');
  if (!root) return;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll(s)] as T[];
  const shape = $<SVGPolygonElement>('.sk-shape');
  const dots = $$<SVGCircleElement>('.sk-dot');
  const vals = $$<SVGTSpanElement>('.sk-v');
  const nums = $$('.sk-num');
  const bars = $$('.sk-bar i');
  const pips = $$('.sk-pips li');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = () => reduce || !!document.querySelector('.oc-pz-on');

  let cur = [0, 0, 0, 0, 0, 0];
  let raf = 0;
  const timers: number[] = [];
  const clear = () => { timers.forEach(clearTimeout); timers.length = 0; cancelAnimationFrame(raf); };
  const later = (f: () => void, ms: number) => { timers.push(window.setTimeout(f, ms)); };

  const draw = (v: number[]) => {
    shape.setAttribute('points', v.map((x, i) => pt(i, x).map((n) => n.toFixed(1)).join(',')).join(' '));
    v.forEach((x, i) => {
      const [cx, cy] = pt(i, x);
      dots[i].setAttribute('cx', cx.toFixed(1)); dots[i].setAttribute('cy', cy.toFixed(1));
      const r = Math.round(x), ok = r >= TARGET;
      vals[i].textContent = r + '%'; vals[i].classList.toggle('ok', ok);
      nums[i].textContent = r + '%'; nums[i].classList.toggle('ok', ok);
      bars[i].style.width = x + '%';
    });
  };
  const tween = (to: number[], ms: number) => {
    cancelAnimationFrame(raf);
    const from = cur.slice(), t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 4);
      cur = from.map((f, i) => f + (to[i] - f) * e);
      draw(cur);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const setPatient = (n: number) => {
    $('.sk-pt').textContent = `Patient ${Math.max(n, 1)} of 6`;
    pips.forEach((p, i) => p.classList.toggle('on', i < n));
  };
  const earn = (on: boolean) => root.classList.toggle('earned', on);

  // 21 Dec (Samyak: "replay the whole time, but every time it changes the rotation ... with different scores for each
  // one ... and then loops back to the first one"). Each rotation has its own scores; after its certificate it moves on
  // to the next rotation, round all twelve and back. It holds while the pointer or keyboard is on the panel, and stops
  // while the panel is off screen.
  const scoresFor = (r: number) => {
    // a different final shape per rotation: five skills at 82 to 92, one just over the line at 80 to 82
    const weak = (r * 5 + 2) % 6;
    const fin = [0, 1, 2, 3, 4, 5].map((i) => (i === weak ? 80 + ((r * 7 + i) % 3) : 82 + ((r * 13 + i * 7) % 11)));
    const start = [0, 1, 2, 3, 4, 5].map((i) => 28 + ((r * 11 + i * 17) % 26));
    return [1, 2, 3, 4, 5, 6].map((n) => start.map((s0, i) => Math.round(s0 + (fin[i] - s0) * Math.pow(n / 6, 0.8))));
  };
  let rot = ROTS.indexOf('Respirology');
  let visible = false;
  const canHover = matchMedia('(hover: hover)');
  let touched = false; // a finger leaves :hover stuck on the panel, so only a mouse pauses the loop
  addEventListener('pointerdown', (e) => { touched = e.pointerType === 'touch'; }, { passive: true });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') touched = false; }, { passive: true });
  const held = () => root.classList.contains('picking') || (!touched && canHover.matches && root.matches(':hover')) || (root.contains(document.activeElement) && root.matches(':focus-within:has(:focus-visible)'));
  const setRot = (i: number) => {
    rot = i;
    const b = $$<HTMLButtonElement>('[data-rot]')[i];
    $$('[data-rot]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const cs = getComputedStyle(b.parentElement!);
    root.style.setProperty('--rt', cs.getPropertyValue('--t').trim());
    root.style.setProperty('--rc', cs.getPropertyValue('--c').trim());
    $('.sk-rn').textContent = ROTS[i];
    $('.sk-rn2').textContent = ROTS[i];
    const big = $('.sk-big');
    big.replaceChildren(b.querySelector('svg')!.cloneNode(true));
    for (const el of [big, $('.sk-rn')]) { el.classList.remove('swap'); void (el as HTMLElement).offsetWidth; el.classList.add('swap'); }
  };
  const showFinal = () => { clear(); cur = scoresFor(rot)[5].slice(); draw(cur); setPatient(6); earn(true); };
  const next = () => {
    if (!visible) return;
    if (held()) { later(next, 500); return; }
    setRot((rot + 1) % ROTS.length);
    play();
  };
  const play = () => {
    clear(); earn(false);
    if (paused()) { showFinal(); return; }
    const v = scoresFor(rot);
    tween(cur.map((x) => x * 0.35), 400); setPatient(0);
    v.forEach((s0, i) => later(() => { setPatient(i + 1); tween(s0, 650); }, 450 + i * 760));
    const at = 450 + 5 * 760 + 750;
    later(() => earn(true), at);
    later(next, at + 2400);
  };

  // Highlight one skill in the radar and the list together.
  const hi = (i: string | null) => { if (i === null) delete root.dataset.hi; else root.dataset.hi = i; };
  root.addEventListener('pointerover', (e) => { const el = (e.target as Element).closest('[data-i]'); if (el && root.contains(el)) hi((el as HTMLElement).dataset.i ?? el.getAttribute('data-i')); });
  root.addEventListener('pointerout', (e) => { const to = (e.relatedTarget as Element | null)?.closest?.('[data-i]'); if (!to || !root.contains(to)) hi(null); });
  root.addEventListener('focusin', (e) => { const el = (e.target as HTMLElement).closest<HTMLElement>('.sk-list [data-i]'); if (el) hi(el.dataset.i!); });
  root.addEventListener('focusout', () => hi(null));

  // A rotation button jumps the loop to that rotation.
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-rot]');
    if (!b) return;
    setRot(+b.dataset.rot!);
    play();
  });

  // On phones the rotation name opens the list of rotations; picking one closes it.
  const pickb = root.querySelector<HTMLButtonElement>('.sk-pickb');
  const pick = (open: boolean) => { root.classList.toggle('picking', open); pickb?.setAttribute('aria-expanded', String(open)); };
  pickb?.addEventListener('click', () => pick(!root.classList.contains('picking')));
  root.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-rot]')) { pick(false); (document.activeElement as HTMLElement | null)?.blur(); } });
  document.addEventListener('click', (e) => { if (root.classList.contains('picking') && !(e.target as Element).closest('.sk-head')) pick(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('picking')) { pick(false); pickb?.focus(); } });

  // Runs while the panel is in view; the rotation icons draw themselves in the first time.
  const io = new IntersectionObserver((es) => {
    const on = es.some((x) => x.isIntersecting);
    if (on === visible) return;
    visible = on;
    if (on) { $('.sk-rots').classList.add('in'); play(); } else clear();
  }, { threshold: 0.3 });
  io.observe(root);
  // Pausing motion in the footer shows the finished state.
  document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('[data-pause]')) later(() => { if (paused()) showFinal(); }, 50); });
}
