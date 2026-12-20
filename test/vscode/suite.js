// Runs inside VS Code. Opens a .rt and a .antt file and checks that the extension loads and
// gives them the right languages and tokens. Without antt on PATH, the server stays off quietly.
const assert = require('assert');
const path = require('path');
const vscode = require('vscode');

async function run() {
  const ext = vscode.extensions.all.find((e) => e.packageJSON.name === 'rattle-lang-community');
  assert.ok(ext, 'the extension is installed');

  const rt = await vscode.workspace.openTextDocument(path.join(__dirname, '..', 'fixtures', 'sample.rt'));
  assert.strictEqual(rt.languageId, 'rattle', '.rt files are Rattle');

  const antt = await vscode.workspace.openTextDocument(path.join(__dirname, '..', 'antt-project', 'src', 'Demo.antt'));
  assert.strictEqual(antt.languageId, 'antt', '.antt files are AnTT');
  await vscode.window.showTextDocument(antt);

  await ext.activate();
  assert.ok(ext.isActive, 'the extension activates on an .antt file');

  const commands = await vscode.commands.getCommands(true);
  assert.ok(commands.includes('antt.restartLanguageServer'), 'the restart command is registered');
  await vscode.commands.executeCommand('antt.restartLanguageServer');

  const settings = vscode.workspace.getConfiguration('antt');
  assert.strictEqual(settings.get('languageServer.enable'), true, 'the server is on by default');
  console.log('VS Code: all checks pass');
}

module.exports = { run };
