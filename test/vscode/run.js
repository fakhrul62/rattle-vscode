// Starts a real VS Code with this extension and runs test/vscode/suite.js in it.
const path = require('path');
const { runTests } = require('@vscode/test-electron');

(async () => {
  try {
    await runTests({
      extensionDevelopmentPath: path.join(__dirname, '..', '..'),
      extensionTestsPath: path.join(__dirname, 'suite.js'),
      launchArgs: [path.join(__dirname, '..', 'antt-project'), '--disable-extensions'],
    });
  } catch (e) {
    console.error('VS Code tests failed:', e);
    process.exit(1);
  }
})();
