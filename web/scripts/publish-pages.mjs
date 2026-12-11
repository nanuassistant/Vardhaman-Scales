/**
 * Publish the built SPA to the repository root so GitHub Pages (main / root)
 * serves the app instead of rendering README.md.
 *
 * Run from web/:  npm run build:pages
 */
import { copyFileSync, cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(scriptDir, '..');
const repoDir = path.resolve(webDir, '..');
const distDir = path.join(webDir, 'dist');

if (!existsSync(path.join(distDir, 'index.html'))) {
  console.error('dist/index.html is missing. Run the production build first.');
  process.exit(1);
}

const rootAssets = path.join(repoDir, 'assets');
rmSync(rootAssets, { recursive: true, force: true });
cpSync(path.join(distDir, 'assets'), rootAssets, { recursive: true });

copyFileSync(path.join(distDir, 'index.html'), path.join(repoDir, 'index.html'));
copyFileSync(path.join(distDir, 'index.html'), path.join(repoDir, '404.html'));

// Serve files exactly as built; do not run Jekyll on the app bundle.
writeFileSync(path.join(repoDir, '.nojekyll'), '');

console.log('Published web/dist to the repository root for GitHub Pages.');
console.log('Open https://nanuassistant.github.io/Vardhaman-Scales/ after pushing.');
