// Builds the GitHub Pages site: the landing page (site/) at the root and the Expo web demo under /app.
// Usage: node scripts/build-site.mjs   (SITE_BASE defaults to /Spaced-Cards)
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const base = process.env.SITE_BASE ?? '/Spaced-Cards';
execSync('npm run build:web -w @spaced/app', { stdio: 'inherit', env: { ...process.env, EXPO_BASE_URL: `${base}/app` } });
fs.rmSync('_site', { recursive: true, force: true });
fs.cpSync('site', '_site', { recursive: true });
fs.cpSync('app/dist', '_site/app', { recursive: true });
console.log(`Site built in _site (base ${base})`);
