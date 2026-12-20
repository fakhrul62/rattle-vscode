// Checks the scopes of chosen tokens in test/fixtures/sample.rt.
// Each check: [text on the line, token text, scope it must have] or with '!' to say it must not have it.
const fs = require('fs');
const path = require('path');
const { loadRegistry, tokenize, openScopes } = require('./grammar');

const EMBED = 'meta.embedded.block.antt';
const checks = [
  ['//! Pieces', '//! Pieces of real Rattle, from the guide, the reference and the tests.', 'comment.line.documentation.rattle'],
  ['#![never_panics]', 'never_panics', 'keyword.other.contract.attribute.rattle'],
  ['ghost { from std.List', 'ghost', 'storage.modifier.ghost.rattle'],
  ['ghost { from std.List', 'from', EMBED],
  ['pub fn max', 'max', 'entity.name.function.rattle'],
  ['pub fn max', 'u8', 'entity.name.type.primitive.rattle'],
  ['ensures { result ≡ specs.larger', 'ensures', 'keyword.other.contract.rattle'],
  ['ensures { result ≡ specs.larger', '≡', EMBED],
  ['if x < y', 'if', 'keyword.control.rattle'],
  ['if x < y', 'if', '!' + EMBED],
  ['requires small', 'small', 'entity.name.label.clause.rattle'],
  ['ensures sum', 'sum', 'entity.name.label.clause.rattle'],
  ['requires io {', 'io', 'keyword.other.contract.io.rattle'],
  ['always io {', 'always', 'keyword.other.contract.rattle'],
  ['always io {', 'λ', EMBED],
  ['ensures io { elim', 'elim', EMBED],
  ['io::write(1, b"hi")', 'write', 'entity.name.function.rattle'],
  ['io::write(1, b"hi")', 'write', '!' + EMBED],
  ['requires* {', '*', 'keyword.operator.contract.raw.rattle'],
  ['total_if {', 'total_if', 'keyword.other.contract.rattle'],
  ['panics_only_if {', '⊥', EMBED],
  ['spec { λ run', 'spec', 'keyword.other.contract.rattle'],
  ['while forever {}', 'while', '!' + EMBED],
  ['ghost even:', 'even', 'variable.other.ghost.rattle'],
  ['ghost even:', '%', EMBED],
  ['ghost Value = { ℕ }', 'ℕ', EMBED],
  ['result ≡ (record { a = n }).a', 'record', EMBED],
  ['let (left, right)', 'let', '!' + EMBED],
  ['prove! { left', 'prove', 'keyword.other.contract.prove.rattle'],
  ['prove! { left', '<', EMBED],
  ['/* a block', ' comment ', 'comment.block.rattle'],
  ['left + right', 'left', '!comment.block.rattle'],
  ['impl Ord for Point as ByX', 'ByX', 'entity.name.type.impl.rattle'],
  ["fn borrow<'a>", 'a', 'entity.name.type.lifetime.rattle'],
  ["let quote = '\\'';", "'\\''", 'string.quoted.single.char.rattle'],
  ['let raw = r#', 'r', 'string.quoted.double.raw.rattle'],
  ['let pinned: &pin mut', 'pin', 'storage.modifier.pin.rattle'],
  ['let pinned: &pin mut', 'todo', 'entity.name.function.macro.rattle'],
];

(async () => {
  const registry = await loadRegistry();
  const grammar = await registry.loadGrammar('source.rattle');
  const text = fs.readFileSync(path.join(__dirname, 'fixtures', 'sample.rt'), 'utf8');
  const { lines, state } = tokenize(grammar, text);
  let failures = 0;
  for (const [where, tokenText, want] of checks) {
    const negate = want.startsWith('!');
    const scope = negate ? want.slice(1) : want;
    const line = lines.find((l) => l.line.includes(where));
    if (!line) {
      console.log(`FAIL no line contains ${JSON.stringify(where)}`);
      failures++;
      continue;
    }
    const token = line.tokens.find((t) => t.text.trim() === tokenText.trim() || t.text === tokenText);
    if (!token) {
      console.log(`FAIL no token ${JSON.stringify(tokenText)} on ${JSON.stringify(line.line.trim())}`);
      console.log('     tokens: ' + line.tokens.map((t) => JSON.stringify(t.text)).join(' '));
      failures++;
      continue;
    }
    const has = token.scopes.some((s) => s === scope || s.split(' ').includes(scope));
    if (has === negate) {
      console.log(`FAIL ${JSON.stringify(tokenText)} on ${JSON.stringify(line.line.trim())} ${negate ? 'has' : 'lacks'} ${scope}`);
      console.log('     scopes: ' + token.scopes.join(' > '));
      failures++;
    }
  }
  const open = openScopes(grammar, state);
  if (open.length > 1) {
    console.log(`FAIL the fixture ends inside ${open.slice(1).join(' > ')}`);
    failures++;
  }
  console.log(`${checks.length - failures}/${checks.length} scope checks pass`);
  process.exit(failures ? 1 : 0);
})();
