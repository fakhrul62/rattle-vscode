// Tokenizes every .rt and .antt file under a folder and checks that each file ends at top level.
// A file that ends inside a clause, string or comment means the grammar lost track somewhere.
//
//   node test/corpus.js [folder]      (default: ../upstream, a checkout of anthropics/rattle)
const fs = require('fs');
const path = require('path');
const { loadRegistry, tokenize, openScopes } = require('./grammar');

const folder = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'upstream'));
// Deliberately broken inputs from the compiler's own error tests. In `prove! { -- }}` the `--` starts an
// AnTT comment that hides the braces, so the grammar, like AnTT, keeps reading the clause.
const EXPECTED = new Set(['rattle/tests/errors/tests/unread_text.rt']);

const exts = new Set(process.argv.includes('--rt-only') ? ['.rt'] : ['.rt', '.antt']);

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (exts.has(path.extname(entry.name))) yield full;
  }
}

(async () => {
  if (!fs.existsSync(folder)) {
    console.error(`No such folder: ${folder}`);
    process.exit(2);
  }
  const registry = await loadRegistry();
  const grammars = {
    '.rt': await registry.loadGrammar('source.rattle'),
    '.antt': await registry.loadGrammar('source.antt'),
  };
  const stats = { '.rt': { files: 0, lines: 0, bad: [] }, '.antt': { files: 0, lines: 0, bad: [] } };
  const started = Date.now();
  for (const file of walk(folder)) {
    const ext = path.extname(file);
    const grammar = grammars[ext];
    const s = stats[ext];
    s.files++;
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    try {
      const { lines, state } = tokenize(grammar, text);
      s.lines += lines.length;
      const scopes = openScopes(grammar, state);
      const rel = path.relative(folder, file).split(path.sep).join('/');
      if (scopes.length > 1 && !EXPECTED.has(rel)) s.bad.push({ file: path.relative(folder, file), why: scopes.slice(1).join(' > ') });
    } catch (e) {
      s.bad.push({ file: path.relative(folder, file), why: e.message });
    }
  }
  let failed = false;
  for (const [ext, s] of Object.entries(stats)) {
    if (!s.files) continue;
    const ok = s.files - s.bad.length;
    console.log(`${ext}: ${ok}/${s.files} files end at top level (${s.lines} lines)`);
    for (const b of s.bad.slice(0, 25)) console.log(`  ${b.file}: ${b.why}`);
    if (s.bad.length > 25) console.log(`  ... and ${s.bad.length - 25} more`);
    if (s.bad.length) failed = true;
  }
  console.log(`took ${((Date.now() - started) / 1000).toFixed(1)}s`);
  process.exit(failed ? 1 : 0);
})();
