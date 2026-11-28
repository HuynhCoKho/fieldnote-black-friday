import { mkdirSync, existsSync, readdirSync, copyFileSync, lstatSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const source = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
for (const name of ['app', 'screenshots']) {
  const input = join(source, name);
  if (!existsSync(input)) throw new Error(`Required directory missing: ${name}`);
  if (output === input || output.startsWith(input + sep)) throw new Error('Output must be outside source assets.');
}
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true, mode: 0o755 });
  for (const item of readdirSync(from, { withFileTypes: true })) {
    const input = join(from, item.name);
    const destination = join(to, item.name);
    if (lstatSync(input).isSymbolicLink()) throw new Error(`Symlinks are not supported: ${relative(source, input)}`);
    if (item.isDirectory()) copyTree(input, destination);
    else if (item.isFile()) copyFileSync(input, destination);
    else throw new Error(`Unsupported source file: ${item.name}`);
  }
}
copyTree(join(source, 'app'), join(output, 'app'));
copyTree(join(source, 'screenshots'), join(output, 'screenshots'));
const dossier = buildDossier(output, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
writeFileSync(join(output, 'dossier.json'), dossier, { mode: 0o644 });
console.log(`Fieldnote packaged: ${dossier.length} dossier bytes`);
