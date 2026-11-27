/**
 * `npm run deploy` — builds the site and publishes dist/ to the `gh-pages`
 * branch of this repository's `origin` remote (served by GitHub Pages).
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' });
const out = (cmd, cwd = root) => execSync(cmd, { cwd }).toString().trim();

const remote = out('git remote get-url origin');
run('npm run build');
fs.writeFileSync(path.join(dist, '.nojekyll'), '');

fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
run('git init -q -b gh-pages', dist);
run('git add -A', dist);
run(`git commit -q -m "Deploy ${new Date().toISOString().slice(0, 16).replace('T', ' ')}"`, dist);
run(`git push -f -q "${remote}" gh-pages`, dist);
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
console.log('\nDeployed to gh-pages.');
