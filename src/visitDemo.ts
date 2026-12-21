// "Try a visit" (Samyak, 21 Dec): talk to Shadi Maha in your own words, examine her and order tests, while her chart
// fills in. No AI and no server (Samyak: "we don't want to use AI, but we want to make it look like it's using AI"):
// what you type is matched by keywords to her real answers. Answers, readings and results come word for word from
// her case (Shadi-Maha-65f0cb31fde2ab416b50ac4c.json); "It has been gradual" fixes the case's typo ("I has been").
// Nothing here names a diagnosis. The board (runtime.ts) leaves the [data-own] element to this file.

import { EXAM_ICONS } from './examIcons';

type Intent = { re: RegExp; a: string; note?: string; ask: string };

// Checked in order: the more specific ones first.
const INTENTS: Intent[] = [
  { re: /(med|pill|drug|tablet|metoprolol|diltiazem).*(how long|when|start|new|recent)|(how long|when|start|new|recent|change).*(med|pill|drug|tablet|metoprolol|diltiazem)/, a: 'I have been taking Metoprolol for 3 years, and Diltiazem for the last 2 weeks.', note: 'Diltiazem started 2 weeks ago', ask: 'When did you start them?' },
  { re: /dose|mg\b|how much.*(take|med)|strength/, a: 'Yes, the Metoprolol is 47.5mg and the Diltiazem is 180mg.', note: 'Metoprolol 47.5 mg, Diltiazem 180 mg', ask: 'What doses do you take?' },
  { re: /(med|pill|tablet|take them|take it).*(often|daily|a day|times)/, a: 'I take both of them twice daily.', note: 'Both twice daily', ask: 'How often do you take them?' },
  { re: /med|pill|drug|prescri|tablet|taking anything|on anything|supplement/, a: 'I am on Metoprolol and Diltiazem for my high blood pressure.', note: 'Metoprolol and Diltiazem', ask: 'Are you taking any medicines?' },
  { re: /blood pressure|condition|illness|medical history|health (problem|issue)|diseas|past history|any history/, a: 'Yes, I have high blood pressure.', note: 'High blood pressure', ask: 'Any medical conditions?' },
  { re: /family|father|mother|dad|mum|mom|parent|sibling|brother|sister|relative|run in/, a: 'My father died at 71 from a heart attack.', note: 'Father died at 71 of a heart attack', ask: 'Anything in your family?' },
  { re: /blood|bleed|\bred\b|black|tarry/, a: 'I do not see blood.', note: 'No blood', ask: 'Any blood?' },
  { re: /strain|push/, a: 'Yes, a lot of straining.', note: 'A lot of straining', ask: 'Do you have to strain?' },
  { re: /last (time|bowel|movement|went|go)|when did you (last|go)/, a: 'Two days ago.', note: 'Last went 2 days ago', ask: 'When did you last go?' },
  { re: /how often|how many times|frequen|per week|a week|times a/, a: 'Only twice a week.', note: 'Twice a week', ask: 'How often do you go?' },
  { re: /colou?r/, a: 'No, normal poop brown.', note: 'Normal colour', ask: 'What colour is it?' },
  { re: /look like|consisten|hard|soft|texture|shape|stool|poo/, a: 'It’s been thick and hardish.', note: 'Thick, hard stools', ask: 'What are your stools like?' },
  { re: /sudden|gradual|quick|slowly|all at once/, a: 'It has been gradual.', note: 'Came on gradually', ask: 'Did it come on suddenly?' },
  { re: /when|how long|start|began|begin|since|duration/, a: 'Almost a week, but I am not sure the exact day.', note: 'About a week', ask: 'When did it start?' },
  { re: /pain|hurt|ache|cramp|sore|discomfort|uncomfortable/, a: 'No, but when I try go it’s so uncomfortable.', note: 'Uncomfortable when she tries to go', ask: 'Is there any pain?' },
  { re: /better|relie|tried|help(ed|s)? (it|with)|laxative/, a: 'I haven’t found anything to make it better.', note: 'Nothing has helped', ask: 'Has anything helped?' },
  { re: /worse/, a: 'I don’t know.', ask: 'What makes it worse?' },
  { re: /come and go|constant|all the time|on and off/, a: 'No, it is constant.', note: 'Constant', ask: 'Does it come and go?' },
  { re: /appetite|\beat|hungry|food|diet|meal/, a: 'Maybe less because it takes so long to go to the bathroom.', note: 'Eating a little less', ask: 'How is your appetite?' },
  { re: /lump|mass|swell/, a: 'I haven’t noticed any lumps.', note: 'No lumps', ask: 'Any lumps?' },
  { re: /work|job|employ|occupation|for a living/, a: 'I am unemployed.', note: 'Unemployed', ask: 'What do you do for work?' },
  { re: /live with|at home|partner|married|alone/, a: 'With my partner.', note: 'Lives with her partner', ask: 'Who do you live with?' },
  { re: /hobb|free time|for fun|enjoy/, a: 'I like to sew dresses and make new fashion designs.', ask: 'What do you enjoy doing?' },
  { re: /exercis|active|sport|walk|gym/, a: 'Not very much.', note: 'Not very active', ask: 'Do you exercise?' },
  { re: /\bname|how old|\bage\b/, a: 'My name is Shadi Maha, I’m 51 years.', ask: 'How old are you?' },
  { re: /what brings|why.*(here|come|today)|what.*(wrong|problem|matter)|how can i help|tell me (about|what)/, a: 'I’ve been dealing with constipation for the past week.', ask: 'What brings you in?' },
];
const HELLO = /^(hi|hello|hey|good (morning|afternoon|evening))\b/;
const THANKS = /^(thanks|thank you|ok thanks)/;
const PICKS = ['When did it start?', 'How often do you go?', 'Do you have to strain?', 'Any blood?', 'Are you taking any medicines?', 'When did you start them?', 'Anything in your family?', 'Is there any pain?'];

// Samyak, 21 Dec: the exam uses our hand assets on her square body views, so it's the methods her case has
// (physicalExam.baseExams: auscultation, percussion, superficial and deep palpation on her abdomen and back),
// not the vital signs. Samyak, 21 Dec: the learner controls it: tap a spot, the hand goes there and works, and the
// chart records each area examined. Her case has no written findings for these, so none are invented.
// Spots are fractions of the square view; the hands come from Doctor/Phys exam hand assets.
type Hand = 'steth' | 'palm' | 'press' | 'tap';
type Spot = [number, number, string];
// Lying face up, her right is on the viewer's left; seen from behind, her left is on the viewer's left.
const BELLY: Spot[] = [[0.34, 0.47, 'right upper'], [0.56, 0.45, 'left upper'], [0.47, 0.56, 'around the navel'], [0.36, 0.69, 'right lower'], [0.55, 0.66, 'left lower']];
const BACK: Spot[] = [[0.39, 0.33, 'left upper'], [0.6, 0.33, 'right upper'], [0.41, 0.53, 'left lower'], [0.58, 0.53, 'right lower']];
const ICON: Record<Hand, string> = { steth: 'stethoscope', tap: 'percussion', palm: 'palpSoft', press: 'palpDeep' };
const EXAMS: { id: string; name: string; where: string; view: string; hand: Hand; spots: Spot[] }[] = [
  { id: 'aus-abd', name: 'Auscultation', where: 'Abdomen', view: 'belly', hand: 'steth', spots: BELLY },
  { id: 'aus-back', name: 'Auscultation', where: 'Back', view: 'backzoom', hand: 'steth', spots: BACK },
  { id: 'per-abd', name: 'Percussion', where: 'Abdomen', view: 'belly', hand: 'tap', spots: BELLY },
  { id: 'per-back', name: 'Percussion', where: 'Back', view: 'backzoom', hand: 'tap', spots: BACK },
  { id: 'sup-abd', name: 'Superficial palpation', where: 'Abdomen', view: 'belly', hand: 'palm', spots: BELLY },
  { id: 'deep-abd', name: 'Deep palpation', where: 'Abdomen', view: 'belly', hand: 'press', spots: BELLY },
];
// Her lab results (labTests), the fields a learner would read first.
const TESTS: { id: string; name: string; note: string; text?: string; img?: string; rows?: string[][] }[] = [
  { id: 'cbc', name: 'Blood count', rows: [['Hemoglobin', '130 g/L'], ['White cells', '5 ×10⁹/L'], ['Platelets', '230 ×10⁹/L']], note: 'Blood count: normal range' },
  { id: 'thy', name: 'Thyroid', rows: [['TSH', '3 mU/L'], ['Free T4', '22 pmol/L']], note: 'Thyroid: TSH 3, free T4 22' },
  { id: 'glu', name: 'Blood sugar', rows: [['Fasting glucose', '4 mmol/L'], ['HbA1c', '5.2%']], note: 'Sugar: fasting 4, HbA1c 5.2%' },
  { id: 'stool', name: 'Stool tests', rows: [['Hidden blood', 'Negative'], ['C. difficile', 'Negative'], ['Culture', 'Negative']], note: 'Stool tests negative' },
  { id: 'axr', name: 'Abdominal X‑ray', img: '/img/exam/shadi-axr.webp', text: 'Moderate colonic retained fecal material. No features of mechanical bowel obstruction.', note: 'Abdominal X-ray: retained stool, no obstruction' },
  { id: 'cxr', name: 'Chest X‑ray', img: '/img/exam/shadi-cxr.webp', text: 'Cardiothoracic ratio is normal. No active intrathoracic process is demonstrated.', note: 'Chest X-ray: no active process' },
];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const MIC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function match(raw: string) {
  const t = raw.toLowerCase().replace(/[’']/g, "'").trim();
  if (HELLO.test(t) && t.split(/\s+/).length <= 3) return { a: 'Hello, doctor.' } as Intent;
  if (THANKS.test(t)) return { a: 'You’re welcome.' } as Intent;
  return INTENTS.find((x) => x.re.test(t)) || null;
}

export function visitDemo() {
  const tryMount = () => {
    const root = document.querySelector<HTMLElement>('#oc-demo');
    if (!root) return false;
    build(root);
    return true;
  };
  if (!tryMount()) { const iv = setInterval(() => { if (tryMount()) clearInterval(iv); }, 200); setTimeout(() => clearInterval(iv), 10000); }
}

function build(root: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Samyak, 21 Dec: Talk, Examine and Tests sit above the frame, under the heading; the panel and the patient
  // share the frame at one height; the chart opens from the side when the learner wants it.
  root.innerHTML = `
  <div class="vd-tabs" role="tablist" aria-label="What to do with Shadi">
    <button type="button" role="tab" class="on" aria-selected="true" data-tab="talk">Talk</button>
    <button type="button" role="tab" aria-selected="false" data-tab="exam">Examine</button>
    <button type="button" role="tab" aria-selected="false" data-tab="tests">Tests</button>
  </div>
  <div class="vd-frame">
  <div class="vd-panel">
    <div class="vd-pane on" data-pane="talk">
      <div class="vd-hd"><b>Take the history</b><span><b class="vd-left">30</b> left</span></div>
      <div class="vd-log" aria-live="polite"><p class="oc-bub them">I’ve been dealing with constipation for the past week.</p></div>
      <div class="vd-sugs" aria-label="Suggested questions"></div>
      <form class="vd-ask" autocomplete="off"><label class="vd-sr" for="vd-in">Ask Shadi a question</label><input id="vd-in" maxlength="120" placeholder="Ask Shadi anything…" enterkeyhint="send"><button type="submit" aria-label="Ask">${MIC}</button></form>
    </div>
    <div class="vd-pane" data-pane="exam" hidden>
      <div class="vd-hd"><b>Examine</b><span>Pick a check</span></div>
      <div class="vd-grid">${EXAMS.map((e) => `<button type="button" class="vd-tile vd-etile" data-exam="${e.id}"><svg class="vd-ico" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${EXAM_ICONS[ICON[e.hand]]}"/></svg><span class="vd-et"><span>${e.name}</span><b class="vd-val">${e.where}</b></span></button>`).join('')}</div>
    </div>
    <div class="vd-pane" data-pane="tests" hidden>
      <div class="vd-hd"><b>Order tests</b><span>Results come back here</span></div>
      <div class="vd-grid">${TESTS.map((e) => `<button type="button" class="vd-tile" data-test="${e.id}"><span>${e.name}</span><b class="vd-val"></b></button>`).join('')}</div>
    </div>
  </div>
  <div class="vd-stage">
    <img class="vd-room" src="/img/scene/patient-room.webp" alt="">
    <div class="vd-sh"><i></i></div>
    <img class="vd-view" alt="">
    <div class="vd-spots" role="group" aria-label="Places to examine"></div>
    <div class="vd-hand" aria-hidden="true"><img class="h1" alt=""><img class="h2" alt=""></div>
    <div class="vd-read" aria-live="polite"><span></span><b></b></div>
    <div class="vd-report"><p class="vd-rt"></p><div class="vd-rb"></div></div>
    <button type="button" class="vd-chartbtn" data-chart="open" aria-label="Open the patient chart">Patient chart <b class="vd-n">1</b></button>
    <span class="vd-tag" aria-hidden="true"><img src="/img/patient/shadi-maha-avatar.webp" alt=""><span><b>Shadi Maha</b>51 · Female</span></span>
  </div>
  <nav class="vd-rail" aria-label="Patient chart">
    <p class="vd-rail-h"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>Patient chart</p>
    ${[['hx', 'History', 1], ['ex', 'Exam', 0], ['lab', 'Tests', 0]].map(([k, l, n]) => `<button type="button" class="vd-rail-t${k === 'hx' ? ' now' : ''}" data-rail="${k}" aria-expanded="false" aria-controls="vd-chart"><span>${l}</span><b class="vd-rail-n">${n}</b></button>`).join('')}
  </nav>
  <aside class="vd-chart" id="vd-chart" data-show="hx" aria-label="Shadi’s chart">
    <div class="vd-chd"><b>Patient chart</b><button type="button" class="vd-x" data-chart="close" aria-label="Close chart">×</button></div>
    <div class="vd-sec has" data-sec="hx"><h4>History</h4><ul><li>Complaint: constipation for the past week</li></ul><p class="vd-empty">Ask her questions</p></div>
    <div class="vd-sec" data-sec="ex"><h4>Exam</h4><ul></ul><p class="vd-empty">Examine her</p></div>
    <div class="vd-sec" data-sec="lab"><h4>Tests</h4><ul></ul><p class="vd-empty">Order tests</p></div>
  </aside>
  </div>`;

  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const log = $('.vd-log'), input = $<HTMLInputElement>('#vd-in'), sugs = $('.vd-sugs'), sh = $('.vd-sh'), stage = $('.vd-stage');
  const view = $<HTMLImageElement>('.vd-view');
  let left = 30, notes = 1, touched = false, busy = false;
  const asked = new Set<string>();
  const later = (fn: () => void, ms: number) => window.setTimeout(fn, reduce ? 0 : ms);

  const note = (sec: string, text: string, key?: string) => {
    const ul = $(`[data-sec="${sec}"] ul`);
    if (Array.from(ul.children).some((li) => li.textContent === text)) return;
    const old = key ? ul.querySelector<HTMLElement>(`[data-key="${key}"]`) : null;
    if (old) { old.textContent = text; old.classList.remove('new'); void old.offsetWidth; old.classList.add('new'); return; }
    const li = document.createElement('li'); li.textContent = text; li.className = 'new'; if (key) li.dataset.key = key; ul.append(li);
    $(`[data-sec="${sec}"]`).classList.add('has');
    notes++; $('.vd-n').textContent = String(notes);
    const rn = root.querySelector(`[data-rail="${sec}"] .vd-rail-n`); if (rn) { rn.textContent = String(ul.children.length); rn.classList.remove('ping'); void (rn as HTMLElement).offsetWidth; rn.classList.add('ping'); }
    $('.vd-chartbtn').classList.remove('ping'); void (root as HTMLElement).offsetWidth; $('.vd-chartbtn').classList.add('ping');
  };
  const scrollLog = () => { log.scrollTop = log.scrollHeight; };
  const bubble = (cls: string, html: string) => { const p = document.createElement('p'); p.className = 'oc-bub ' + cls; p.innerHTML = html; log.append(p); scrollLog(); return p; };

  const renderSugs = () => {
    const t = input.value.toLowerCase().trim();
    let list = PICKS.filter((q) => !asked.has(q));
    if (t.length > 1) {
      const words = t.split(/\s+/).filter((w) => w.length > 2);
      const hits = INTENTS.filter((x) => x.re.test(t) || words.some((w) => x.ask.toLowerCase().includes(w))).map((x) => x.ask).filter((q) => !asked.has(q));
      list = Array.from(new Set([...hits, ...list]));
    }
    sugs.innerHTML = list.slice(0, 3).map((q) => `<button type="button" class="vd-sug" data-sug="${esc(q)}">${esc(q)}</button>`).join('');
  };

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || busy || left <= 0) return;
    busy = true;
    bubble('you', esc(q));
    left--; $('.vd-left').textContent = String(left);
    const hit = match(q);
    if (hit && hit.ask) asked.add(hit.ask);
    const them = bubble('them vd-wait', '<span class="oc-dots" aria-hidden="true"><i></i><i></i><i></i></span>');
    later(() => {
      them.classList.remove('vd-wait');
      if (hit) {
        them.textContent = hit.a;
        if (hit.note) note('hx', hit.note);
      } else {
        them.textContent = 'Sorry, I’m not sure what you mean.';
        them.classList.add('vd-miss');
      }
      scrollLog();
      sh.classList.remove('talk'); void sh.offsetWidth; sh.classList.add('talk');
      busy = false;
      renderSugs();
      if (!hit) sugs.classList.add('flash');
    }, 900 + Math.min(q.length * 12, 600));
  };

  const typeOut = (text: string, done: () => void) => {
    let i = 0;
    const step = () => {
      if (touched) return;
      input.value = text.slice(0, ++i);
      if (i < text.length) later(step, 55 + Math.random() * 40); else later(() => { if (touched) return; input.value = ''; ask(text); done(); }, 450);
    };
    step();
  };

  // Before anyone touches it: it types two questions in plain words, the way a person would, then hands over.
  const demo = () => {
    if (touched) return;
    typeOut('how long has this been going on?', () => later(() => typeOut('any meds?', () => later(() => { if (!touched) { input.placeholder = 'Your turn. Ask her anything…'; renderSugs(); } }, 2200)), 2600));
  };
  const stopDemo = () => {
    if (touched) return;
    touched = true;
    input.value = '';
    input.placeholder = 'Ask Shadi anything…';
    renderSugs();
  };

  root.addEventListener('pointerdown', stopDemo, { capture: true });
  input.addEventListener('focus', stopDemo);
  input.addEventListener('input', () => { sugs.classList.remove('flash'); renderSugs(); });
  $('.vd-ask').addEventListener('submit', (e) => { e.preventDefault(); stopDemo(); const v = input.value; input.value = ''; ask(v); renderSugs(); });

  const setStage = (mode: string) => { stage.dataset.mode = mode; };
  // Samyak, 21 Dec: three separate charts, one per tab (Talk writes History, Examine writes Exam, Tests writes
  // Tests). The drawer shows only the one picked; on the rail, the current tab's chart is marked.
  const SEC: Record<string, string> = { talk: 'hx', exam: 'ex', tests: 'lab' };
  let curTab = 'talk';
  const showChart = (k: string) => { const ch = $('.vd-chart'); ch.dataset.show = k; ch.scrollTop = 0; };
  // Tap a spot: the hand moves there and works (the stethoscope rests, percussion taps twice, deep palpation
  // presses), the spot is marked done and the chart line for that method lists the areas examined so far.
  const hand = $('.vd-hand'), h1 = $<HTMLImageElement>('.vd-hand .h1'), h2 = $<HTMLImageElement>('.vd-hand .h2'), spotsEl = $('.vd-spots');
  const SRC: Record<Hand, [string, string]> = { steth: ['tool-steth', ''], palm: ['tool-palm', ''], press: ['tool-palm', 'tool-press'], tap: ['tool-tap-up', 'tool-tap-down'] };
  const VERB: Record<Hand, string> = { steth: 'Listening', palm: 'Feeling', press: 'Pressing', tap: 'Tapping' };
  const doneSpots: Record<string, Set<number>> = {};
  let cur: (typeof EXAMS)[number] | null = null;
  const runHand = (x: (typeof EXAMS)[number]) => {
    cur = x;
    const [a, b] = SRC[x.hand];
    hand.className = 'vd-hand ' + x.hand + ' idle';
    h1.src = `/img/exam/${a}.webp`;
    if (b) h2.src = `/img/exam/${b}.webp`; else h2.removeAttribute('src');
    const done = doneSpots[x.id] || (doneSpots[x.id] = new Set());
    spotsEl.innerHTML = x.spots.map(([l, t, n], i) => `<button type="button" class="vd-spot${done.has(i) ? ' done' : ''}" data-spot="${i}" style="left:${l * 100}%;top:${t * 100}%" aria-label="${x.name}, ${n} ${x.where.toLowerCase()}"><i></i></button>`).join('');
    hand.classList.add('jump'); hand.style.left = '82%'; hand.style.top = '86%'; void hand.offsetWidth; hand.classList.remove('jump');
    $('.vd-read span').textContent = x.name;
    $('.vd-read b').textContent = `${fine ? 'Click' : 'Tap a spot'} on her ${x.where.toLowerCase()}`;
  };
  const act = (i: number, at?: boolean) => {
    if (!cur) return;
    const x = cur, [l, t, n] = x.spots[i];
    hand.classList.remove('idle');
    if (!at) { hand.style.left = l * 100 + '%'; hand.style.top = t * 100 + '%'; }
    root.querySelectorAll('.vd-spot').forEach((b) => b.classList.toggle('here', (b as HTMLElement).dataset.spot === String(i)));
    const done = doneSpots[x.id];
    later(() => {
      if (cur !== x) return;
      if (SRC[x.hand][1]) { hand.classList.add('alt'); window.setTimeout(() => hand.classList.remove('alt'), 220); if (x.hand === 'tap') window.setTimeout(() => { hand.classList.add('alt'); window.setTimeout(() => hand.classList.remove('alt'), 200); }, 480); }
      $('.vd-read span').textContent = `${x.name} · ${x.where}`;
      $('.vd-read b').textContent = `${VERB[x.hand]}: ${n}`;
      stage.classList.remove('pop'); void stage.offsetWidth; stage.classList.add('pop');
      done.add(i);
      root.querySelector(`.vd-spot[data-spot="${i}"]`)?.classList.add('done');
      const areas = x.spots.filter((_, k) => done.has(k)).map((sp) => sp[2]);
      note('ex', `${x.name}, ${x.where.toLowerCase()}: ${areas.join(', ')}`, x.id);
      const tile = root.querySelector(`[data-exam="${x.id}"] .vd-val`);
      if (tile) tile.textContent = `${x.where} · ${done.size} of ${x.spots.length}`;
    }, at ? 150 : 750);
  };
  // With a mouse, the hand follows the cursor over her body and a click examines where it is (the nearest area
  // counts; the dots stay as a guide). On touch screens the learner taps the dots.
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    stage.classList.add('vd-mouse');
    const pos = (e: MouseEvent): [number, number] => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    stage.addEventListener('pointermove', (e) => {
      if (stage.dataset.mode !== 'exam-on' || !cur || (e.target as HTMLElement).closest('.vd-chartbtn,.vd-chart')) { hand.classList.remove('follow'); return; }
      const [x, y] = pos(e);
      hand.classList.add('follow'); hand.classList.remove('idle');
      hand.style.left = x * 100 + '%'; hand.style.top = y * 100 + '%';
    });
    stage.addEventListener('pointerleave', () => { hand.classList.remove('follow'); if (cur) hand.classList.add('idle'); });
    stage.addEventListener('click', (e) => {
      if (stage.dataset.mode !== 'exam-on' || !cur || (e.target as HTMLElement).closest('.vd-chartbtn')) return;
      e.stopPropagation();
      const [x, y] = pos(e);
      let best = -1, bd = 1;
      cur.spots.forEach(([sx, sy], k) => { const d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = k; } });
      if (bd > 0.17) { $('.vd-read span').textContent = cur.name; $('.vd-read b').textContent = `Try on her ${cur.where.toLowerCase()}`; return; }
      act(best, true);
    });
  }
  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-tab],[data-sug],[data-exam],[data-test],[data-chart],[data-spot],[data-rail]');
    if (!el) return;
    if (el.dataset.spot) { act(+el.dataset.spot); return; }
    if (el.dataset.chart) { if (el.dataset.chart === 'open') showChart(SEC[curTab]); root.classList.toggle('chart-open', el.dataset.chart === 'open'); if (el.dataset.chart === 'close') root.querySelectorAll('[data-rail]').forEach((b) => b.setAttribute('aria-expanded', 'false')); return; }
    if (el.dataset.rail) {
      // Like the visit: the chart's sections are tabs down the right edge; a tab opens the chart on its section,
      // the same tab (or the x) closes it.
      const k = el.dataset.rail, open = el.getAttribute('aria-expanded') === 'true';
      root.querySelectorAll('[data-rail]').forEach((b) => b.setAttribute('aria-expanded', String(!open && b === el)));
      root.classList.toggle('chart-open', !open);
      if (!open) showChart(k);
      return;
    }
    if (el.dataset.sug) { ask(el.dataset.sug); return; }
    if (el.dataset.tab) {
      const tab = el.dataset.tab;
      curTab = tab;
      root.querySelectorAll<HTMLElement>('[data-rail]').forEach((b) => b.classList.toggle('now', b.dataset.rail === SEC[tab]));
      if (root.classList.contains('chart-open')) { showChart(SEC[tab]); root.querySelectorAll('[data-rail]').forEach((b) => b.setAttribute('aria-expanded', String((b as HTMLElement).dataset.rail === SEC[tab]))); }
      root.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      root.querySelectorAll<HTMLElement>('[data-pane]').forEach((p) => { const on = p.dataset.pane === tab; p.classList.toggle('on', on); p.hidden = !on; });
      setStage(tab === 'talk' ? '' : stage.dataset.last && stage.dataset.last.startsWith(tab) ? stage.dataset.last : tab);
      if (tab === 'exam') { const on = root.querySelector<HTMLElement>('[data-exam].on'); if (on) runHand(EXAMS.find((v) => v.id === on.dataset.exam)!); }
      return;
    }
    if (el.dataset.exam) {
      const x = EXAMS.find((v) => v.id === el.dataset.exam)!;
      root.querySelectorAll('[data-exam]').forEach((b) => b.classList.toggle('on', b === el));
      view.src = `/img/exam/shadi-${x.view}.webp`;
      $('.vd-read span').textContent = x.name;
      $('.vd-read b').textContent = x.where;
      runHand(x);
      setStage('exam-on'); stage.dataset.last = 'exam-on';
      return;
    }
    if (el.dataset.test) {
      const x = TESTS.find((v) => v.id === el.dataset.test)!;
      root.querySelectorAll('[data-test]').forEach((b) => b.classList.toggle('on', b === el));
      $('.vd-rt').textContent = x.name;
      const rb = $('.vd-rb'), rep = $('.vd-report');
      rep.classList.remove('has-img');
      const done = el.classList.contains('done');
      const show = () => {
        rep.classList.toggle('has-img', !!x.img);
        rb.innerHTML = x.img ? `<img class="vd-xr" src="${x.img}" alt="Shadi’s ${x.name.toLowerCase()}"><p>${x.text}</p>` : x.text ? `<p>${x.text}</p>` : `<dl>${x.rows!.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
        el.classList.add('done'); el.querySelector('.vd-val')!.textContent = 'Result in';
        note('lab', x.note, x.id);
      };
      setStage('tests-on'); stage.dataset.last = 'tests-on';
      if (done) { show(); return; }
      rb.innerHTML = '<p class="vd-sending"><span class="oc-dots" aria-hidden="true"><i></i><i></i><i></i></span> Sent to the lab</p>';
      el.querySelector('.vd-val')!.textContent = 'Ordered';
      later(show, 1300);
    }
  });

  renderSugs();
  // The demo starts when the section is well in view, once.
  const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); later(demo, 700); } }, { threshold: 0.5 });
  io.observe(root);
}
