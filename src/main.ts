import './site.css';
import { mountBoard } from './runtime';
import { floatingScrollbar } from './scrollbar';
import { loopVisits } from './loopVisits';
import { visitDemo } from './visitDemo';
import { skillsDemo } from './skillsDemo';
import { phoneMenu, heroTap } from './phoneMenu';

/** Each page's entry (src/pages/<name>/entry.ts, written by the sync script) calls this with its own board. */
export function start(template: string, defineComponent: unknown) {
  const root = document.getElementById('app');
  if (root) mountBoard(root, template, defineComponent as Parameters<typeof mountBoard>[2]);
  floatingScrollbar();
  loopVisits();
  visitDemo();
  skillsDemo();
  phoneMenu();
  heroTap();
  // ?film marks the visit cards as stages so the stageshow film script (its rehearsal gate) can find and film them.
  if (new URLSearchParams(location.search).has('film')) {
    // and shows only that section, at the top, so the script's viewport shots reach them
    const st = document.createElement('style');
    st.textContent = '#app section:not(#visit), #app .oc-top, #app .oc-edu, #app .r8-hero, #app .oc-ph, #app .hb-dark, #app .oc-join, #app .hb-foot { display: none !important; }';
    const n = Number(new URLSearchParams(location.search).get('film'));
    if (n) st.textContent += ` #visit ol > li:not(:nth-child(${n})) { display: none !important; }`;
    document.head.append(st);
    setInterval(() => document.querySelectorAll('.oc-v').forEach((el) => el.parentElement?.classList.add('ss-stage')), 100);
  }
}
