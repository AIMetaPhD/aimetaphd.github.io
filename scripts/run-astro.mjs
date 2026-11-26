import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const astroBin = path.join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');

const args = process.argv.slice(2);
const env = {
  ...process.env,
  ASTRO_TELEMETRY_DISABLED: '1',
};

const result = spawnSync(process.execPath, [astroBin, ...args], {
  cwd: ROOT,
  env,
  stdio: 'inherit',
});

process.exit(result.status ?? 1);
