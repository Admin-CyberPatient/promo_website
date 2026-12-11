// Fills a board template: {{path}} holes and <sc-for list="{{path}}" as="name"> loops.
// Plain string functions, so the sync script can prerender the page in Node with the same code.
const get = (scope, p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (str, scope) =>
  str.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (m, p) => {
    const v = get(scope, p);
    return v == null ? '' : esc(v);
  });
const LOOP = /<sc-for list="\{\{([\w.$]+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/;

export function renderTemplate(tpl, vals) {
  let str = tpl;
  let m;
  while ((m = LOOP.exec(str))) {
    const list = get(vals, m[1]) || [];
    const body = list.map((it) => fill(m[3], Object.assign({}, vals, { [m[2]]: it }))).join('');
    str = str.slice(0, m.index) + body + str.slice(m.index + m[0].length);
  }
  return fill(str, vals);
}
