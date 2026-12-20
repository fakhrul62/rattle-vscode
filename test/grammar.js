// Loads the Rattle and AnTT grammars with the same engine that VS Code uses.
const fs = require('fs');
const path = require('path');
const vsctm = require('vscode-textmate');
const oniguruma = require('vscode-oniguruma');

const root = path.join(__dirname, '..');
const grammarFiles = {
  'source.rattle': path.join(root, 'syntaxes', 'rattle.tmLanguage.json'),
  'source.antt': path.join(root, 'syntaxes', 'antt.tmLanguage.json'),
};

async function loadRegistry() {
  const wasm = fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm')).buffer;
  await oniguruma.loadWASM(wasm);
  return new vsctm.Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (sources) => new oniguruma.OnigScanner(sources),
      createOnigString: (s) => new oniguruma.OnigString(s),
    }),
    loadGrammar: async (scopeName) => {
      const file = grammarFiles[scopeName];
      if (!file) return null;
      return vsctm.parseRawGrammar(fs.readFileSync(file, 'utf8'), file);
    },
  });
}

// Returns [{ line, tokens: [{ text, scopes }] }] and the final state.
function tokenize(grammar, text) {
  let state = vsctm.INITIAL;
  const lines = text.split(/\r?\n/);
  const out = [];
  for (const line of lines) {
    const r = grammar.tokenizeLine(line, state, 1000);
    if (r.stoppedEarly) throw new Error(`tokenizing stopped early (time limit) on: ${line.slice(0, 80)}`);
    out.push({
      line,
      tokens: r.tokens.map((t, i) => ({
        text: line.slice(t.startIndex, i + 1 < r.tokens.length ? r.tokens[i + 1].startIndex : line.length),
        scopes: t.scopes,
      })),
    });
    state = r.ruleStack;
  }
  return { lines: out, state };
}

// The scopes that a fresh line would start in, after the given state. At top level this is just the root.
function openScopes(grammar, state) {
  const r = grammar.tokenizeLine('\u2063', state);
  return r.tokens[0].scopes;
}

module.exports = { loadRegistry, tokenize, openScopes };
