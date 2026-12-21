// A small host for a canvas board: the board's Component class keeps its state in this.state and
// calls setState; we re-render its template to HTML and patch the live DOM in place (morph), so
// elements keep their identity and CSS transitions run, and what a visitor typed stays typed.
import { renderTemplate } from './render.js';

type Vals = Record<string, unknown>;
export interface BoardComponent {
  state: Vals;
  props: Vals;
  renderVals(): Vals;
  componentDidMount?(): void;
  componentWillUnmount?(): void;
}
type ComponentCtor = new () => BoardComponent;

export function makeDCLogic(onChange: () => void) {
  return class DCLogic {
    state: Vals = {};
    props: Vals = {};
    setState(patch: Vals | ((s: Vals) => Vals)) {
      const next = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = Object.assign({}, this.state, next);
      onChange();
    }
  };
}

function syncAttrs(from: Element, to: Element) {
  for (const a of Array.from(from.attributes)) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
  for (const a of Array.from(to.attributes)) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
}

function morph(from: Node, to: Node) {
  if (from.nodeType === Node.TEXT_NODE || from.nodeType === Node.COMMENT_NODE) {
    if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
    return;
  }
  const fe = from as Element;
  // an element marked data-own is run by its own script (visitDemo.ts): leave it and its children alone
  if (fe.hasAttribute('data-own')) return;
  syncAttrs(fe, to as Element);
  morphChildren(fe, to as Element);
}

function same(a: Node, b: Node) {
  return a.nodeType === b.nodeType && (a.nodeType !== Node.ELEMENT_NODE || (a as Element).tagName === (b as Element).tagName);
}

function morphChildren(from: Element | DocumentFragment, to: Element | DocumentFragment) {
  const a = Array.from(from.childNodes);
  const b = Array.from(to.childNodes);
  for (let i = 0; i < b.length; i++) {
    const cur = a[i];
    const want = b[i];
    if (!cur) from.appendChild(want.cloneNode(true));
    else if (same(cur, want)) morph(cur, want);
    else from.replaceChild(want.cloneNode(true), cur);
  }
  for (let i = b.length; i < a.length; i++) from.removeChild(a[i]);
}

export function mountBoard(root: HTMLElement, template: string, defineComponent: (DCLogic: unknown) => ComponentCtor) {
  let queued = false;
  let comp: BoardComponent;
  const tpl = document.createElement('template');
  const render = () => {
    queued = false;
    tpl.innerHTML = renderTemplate(template, comp.renderVals());
    morphChildren(root, tpl.content);
  };
  const schedule = () => {
    if (!comp || queued) return;
    queued = true;
    queueMicrotask(render);
  };
  const Ctor = defineComponent(makeDCLogic(schedule));
  comp = new Ctor();
  render();
  comp.componentDidMount?.();
  addEventListener('pagehide', () => comp.componentWillUnmount?.());
  return comp;
}
