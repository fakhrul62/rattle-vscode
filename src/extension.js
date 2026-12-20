// Starts `antt lsp` for .antt files: diagnostics (errors, goals, warnings), semantic highlighting,
// hover, go-to-definition and formatting. Highlighting of .rt and .antt files works without it.
const vscode = require('vscode');
const { LanguageClient } = require('vscode-languageclient/node');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const RELEASES = 'https://github.com/fakhrul62/rattle-dev/releases';
const DONT_ASK = 'antt.dontAskForBinary';

let client;
let output;

function config() {
  return vscode.workspace.getConfiguration('antt');
}

// The command to run: the setting, else `antt` on PATH, else ~/.local/bin/antt, where the release's
// install script puts it.
function anttCommand() {
  const configured = config().get('path');
  if (configured) return configured.replace(/^~(?=$|\/)/, process.env.HOME || '~');
  const local = path.join(process.env.HOME || '', '.local', 'bin', 'antt');
  return process.env.HOME && fs.existsSync(local) ? local : 'antt';
}

function runs(command) {
  return new Promise((resolve) => {
    execFile(command, ['--version'], { timeout: 10000 }, (error, stdout) => resolve(error ? null : stdout.trim()));
  });
}

async function start(context) {
  if (!config().get('languageServer.enable')) return;
  const command = anttCommand();
  const version = await runs(command);
  if (!version) {
    output.appendLine(`Could not run \`${command} --version\`, so the AnTT language server is off.`);
    // Not awaited: the message waits for a click, and activation must not.
    offerDownload(context, command);
    return;
  }
  output.appendLine(`Starting ${version} as \`${command} lsp\`.`);

  const folder = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
  const options = folder ? { cwd: folder.uri.fsPath } : {};
  client = new LanguageClient(
    'antt',
    'AnTT',
    { run: { command, args: ['lsp'], options }, debug: { command, args: ['lsp'], options } },
    {
      documentSelector: [{ scheme: 'file', language: 'antt' }],
      outputChannel: output,
    },
  );
  try {
    await client.start();
  } catch (error) {
    output.appendLine(`The AnTT language server failed to start: ${error.message || error}`);
    client = undefined;
  }
}

async function offerDownload(context, command) {
  if (context.globalState.get(DONT_ASK)) return;
  const platformNote = process.platform === 'linux' ? '' : ' It runs on x86-64 Linux, so use WSL, a dev container or a Codespace.';
  const choice = await vscode.window.showInformationMessage(
    `AnTT's language server shows proof errors and goals in .antt files, but \`${command}\` was not found.${platformNote}`,
    'Download antt',
    'Set path',
    "Don't show again",
  );
  if (choice === 'Download antt') vscode.env.openExternal(vscode.Uri.parse(RELEASES));
  else if (choice === 'Set path') vscode.commands.executeCommand('workbench.action.openSettings', 'antt.path');
  else if (choice === "Don't show again") context.globalState.update(DONT_ASK, true);
}

async function stop() {
  if (client) {
    const old = client;
    client = undefined;
    await old.stop();
  }
}

function activate(context) {
  output = vscode.window.createOutputChannel('AnTT');
  context.subscriptions.push(output);
  context.subscriptions.push(
    vscode.commands.registerCommand('antt.restartLanguageServer', async () => {
      await stop();
      await start(context);
    }),
    vscode.workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration('antt')) {
        await stop();
        await start(context);
      }
    }),
  );
  return start(context);
}

function deactivate() {
  return stop();
}

module.exports = { activate, deactivate, anttCommand };
