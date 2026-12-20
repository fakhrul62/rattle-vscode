// Writes THIRD_PARTY_NOTICES.md: the license of each package that esbuild bundled into dist/extension.js.
const fs = require('fs');
const path = require('path');
const meta = JSON.parse(fs.readFileSync('dist/meta.json', 'utf8'));
const packages = new Map();
for (const input of Object.keys(meta.inputs)) {
  const m = input.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\//);
  if (m) packages.set(m[1], path.join('node_modules', m[1]));
}
let out = '# Third-party notices\n\n`dist/extension.js` bundles these packages.\n';
for (const [name, dir] of [...packages].sort()) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const file = fs.readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f));
  if (!file) throw new Error(`no license file in ${name}`);
  out += `\n## ${name} ${pkg.version} (${pkg.license})\n\n\`\`\`\n${fs.readFileSync(path.join(dir, file), 'utf8').trim()}\n\`\`\`\n`;
}
fs.writeFileSync('THIRD_PARTY_NOTICES.md', out);
fs.unlinkSync('dist/meta.json');
console.log(`THIRD_PARTY_NOTICES.md: ${packages.size} packages: ${[...packages.keys()].join(', ')}`);
