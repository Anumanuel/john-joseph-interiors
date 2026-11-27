/**
 * Pre-renders the React app into dist/index.html so the full page content
 * is in the HTML (search engines, link previews, and visitors whose
 * JavaScript fails still get every section). The client then hydrates it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(root, 'dist', 'index.html');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render } = await import(pathToFileURL(ssrEntry).href);
const appHtml = render();
const template = fs.readFileSync(indexPath, 'utf8');
if (!template.includes('<!--app-html-->')) throw new Error('Placeholder <!--app-html--> not found in dist/index.html');
fs.writeFileSync(indexPath, template.replace('<!--app-html-->', appHtml));
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Pre-rendered ${(appHtml.length / 1024).toFixed(1)} KB of HTML into dist/index.html`);
