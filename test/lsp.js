// Talks to `antt lsp` the way VS Code does, over stdio with JSON-RPC, and checks its answers.
//   node test/lsp.js ANTT_BINARY ANTT_LIB
// It opens test/antt-project/src/Demo.antt, which has a proof, an open hole and a wrong proof.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const rpc = require('vscode-jsonrpc/node');

const [antt, lib] = process.argv.slice(2);
if (!antt || !lib) {
  console.error('usage: node test/lsp.js ANTT_BINARY ANTT_LIB');
  process.exit(2);
}

// A copy of the project whose project file mounts the given std library.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antt-lsp-'));
fs.cpSync(path.join(__dirname, 'antt-project'), dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'antt-project.json'), JSON.stringify({ name: 'demo', mounts: { std: path.resolve(lib) } }));
const file = path.join(dir, 'src', 'Demo.antt');
const uri = 'file://' + file;
const text = fs.readFileSync(file, 'utf8');
const lineOf = (s) => text.split('\n').findIndex((l) => l.includes(s));

let failures = 0;
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failures++;
};

(async () => {
  const server = spawn(antt, ['lsp'], { cwd: dir });
  server.stderr.on('data', (d) => process.stderr.write(d));
  const conn = rpc.createMessageConnection(new rpc.StreamMessageReader(server.stdout), new rpc.StreamMessageWriter(server.stdin));
  const diagnostics = new Promise((resolve) =>
    conn.onNotification('textDocument/publishDiagnostics', (p) => p.uri === uri && resolve(p.diagnostics)),
  );
  conn.listen();

  const init = await conn.sendRequest('initialize', { processId: process.pid, rootUri: 'file://' + dir, capabilities: {} });
  const caps = init.capabilities || {};
  check(!!caps.hoverProvider, 'the server offers hover');
  check(!!caps.definitionProvider, 'the server offers go-to-definition');
  check(!!caps.semanticTokensProvider, 'the server offers semantic tokens');
  check(!!caps.documentFormattingProvider, 'the server offers formatting');
  conn.sendNotification('initialized', {});
  conn.sendNotification('textDocument/didOpen', { textDocument: { uri, languageId: 'antt', version: 1, text } });

  const diags = await Promise.race([diagnostics, new Promise((_, no) => setTimeout(() => no(new Error('no diagnostics in 120 s')), 120000))]);
  for (const d of diags) console.log(`     line ${d.range.start.line + 1}: [${d.severity}] ${d.message.split('\n')[0].slice(0, 110)}`);
  const at = (line) => diags.filter((d) => d.range.start.line === line);
  check(at(lineOf('wrong = refl')).some((d) => d.severity === 1) || at(lineOf('pub wrong')).some((d) => d.severity === 1), 'an error on the wrong proof');
  check(at(lineOf('open_goal = ?')).length > 0, 'a goal at the hole');
  check(at(lineOf('two_is_two = refl')).every((d) => d.severity !== 1), 'no error on the right proof');

  const hover = await conn.sendRequest('textDocument/hover', { textDocument: { uri }, position: { line: lineOf('two_is_two = refl'), character: 0 } });
  const hoverText = hover && JSON.stringify(hover.contents);
  console.log(`     hover: ${hoverText && hoverText.slice(0, 110)}`);
  check(!!hoverText && hoverText.includes('≡'), 'hover on two_is_two shows its type');

  const def = await conn.sendRequest('textDocument/definition', { textDocument: { uri }, position: { line: lineOf('pub two_is_two'), character: text.split('\n')[lineOf('pub two_is_two')].indexOf('two ≡') } });
  const target = Array.isArray(def) ? def[0] : def;
  check(!!target && (target.uri || target.targetUri) === uri && (target.range || target.targetRange).start.line === lineOf('pub two :'), 'go-to-definition of two finds its declaration');

  const tokens = await conn.sendRequest('textDocument/semanticTokens/full', { textDocument: { uri } });
  check(!!tokens && tokens.data.length > 20, `semantic tokens (${tokens ? tokens.data.length / 5 : 0} tokens)`);

  await conn.sendRequest('shutdown');
  conn.sendNotification('exit');
  setTimeout(() => server.kill(), 2000).unref();
  console.log(failures ? `${failures} checks failed` : 'all checks pass');
  process.exitCode = failures ? 1 : 0;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
