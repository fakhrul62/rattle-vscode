// Renders a .rt file to HTML with colors close to VS Code's Dark+ theme, for the README's screenshot.
//   node test/render.js test/fixtures/screenshot.rt > out.html
const fs = require('fs');
const { loadRegistry, tokenize } = require('./grammar');

// First matching rule wins, checked against the innermost scope first.
const theme = [
  ['comment', '#6A9955'],
  ['string', '#CE9178'],
  ['constant.character.escape', '#D7BA7D'],
  ['constant.numeric', '#B5CEA8'],
  ['keyword.other.contract', '#C586C0'],
  ['storage.modifier.ghost', '#C586C0'],
  ['keyword.control', '#C586C0'],
  ['entity.name.label', '#4FC1FF'],
  ['entity.name.function', '#DCDCAA'],
  ['entity.name.type', '#4EC9B0'],
  ['support.type', '#4EC9B0'],
  ['variable.other.ghost', '#9CDCFE'],
  ['keyword.operator', '#D4D4D4'],
  ['keyword', '#569CD6'],
  ['storage', '#569CD6'],
  ['constant.language', '#569CD6'],
  ['variable.language', '#569CD6'],
  ['meta.attribute', '#9CDCFE'],
  ['variable', '#9CDCFE'],
  ['entity.name', '#4EC9B0'],
];

function color(scopes) {
  for (let i = scopes.length - 1; i >= 0; i--) {
    for (const [prefix, c] of theme) if (scopes[i].startsWith(prefix)) return c;
  }
  return null;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

(async () => {
  const registry = await loadRegistry();
  const grammar = await registry.loadGrammar('source.rattle');
  const text = fs.readFileSync(process.argv[2], 'utf8').replace(/\s+$/, '');
  const { lines } = tokenize(grammar, text);
  const body = lines
    .map(({ tokens }) =>
      tokens
        .map(({ text, scopes }) => {
          const c = color(scopes);
          const embedded = scopes.some((s) => s.startsWith('meta.embedded'));
          const style = [c ? `color:${c}` : '', embedded ? 'background:#2a2d3a' : ''].filter(Boolean).join(';');
          return style ? `<span style="${style}">${esc(text)}</span>` : esc(text);
        })
        .join('') || ' ')
    .map((l, i) => `<div><span class="n">${i + 1}</span>${l}</div>`)
    .join('');
  process.stdout.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#1e1e1e}
pre{margin:0;padding:18px 24px 18px 8px;font:15px/1.5 Consolas,"Cascadia Code","DejaVu Sans Mono",monospace;color:#D4D4D4;background:#1e1e1e;display:inline-block}
.n{display:inline-block;width:2.5em;margin-right:1.2em;text-align:right;color:#6e7681;user-select:none}
</style></head><body><pre>${body}</pre></body></html>`);
})();
