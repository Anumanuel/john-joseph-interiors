/**
 * `npm run deploy` — manual production deploy to Vercel from this machine.
 *
 * Normally not needed: the Vercel project is connected to the GitHub repo,
 * so every push to `main` deploys automatically. Use this to deploy local,
 * uncommitted changes (requires `npx vercel login` once).
 */
import { execSync } from 'node:child_process';

execSync('npx --yes vercel@latest deploy --prod --yes', { stdio: 'inherit' });
