import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const ENTRY_MAX_GZIP_KB = 200;
const ROUTE_MAX_GZIP_KB = 150;
// Pure third-party visualization/export/editor libs that load lazily via React.lazy or dynamic import()
const LAZY_VENDOR_CHUNKS = new Set(['charts', 'editor', 'xlsx', 'map']);

if (!fs.existsSync(DIST_DIR) || !fs.existsSync(ASSETS_DIR)) {
  console.error('dist/assets not found. Run npm run build first.');
  process.exit(1);
}

const indexHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
const entryMatch = indexHtml.match(/<script[^>]+type="module"[^>]+src="\/assets\/([^"]+\.js)"/);
const entryFile = entryMatch?.[1];

const jsFiles = fs.readdirSync(ASSETS_DIR).filter((f) => f.endsWith('.js'));
let hasFailure = false;

console.log('\nBundle Gzip Budget Check:');
console.log('─'.repeat(64));

for (const file of jsFiles.sort()) {
  const buf = fs.readFileSync(path.join(ASSETS_DIR, file));
  const gzipKB = Number((zlib.gzipSync(buf).length / 1024).toFixed(2));
  const chunkBase = file.replace(/-[A-Za-z0-9_-]+\.js$/, '');
  const isEntry = file === entryFile;
  const isLazyVendor = LAZY_VENDOR_CHUNKS.has(chunkBase);

  let status = 'OK';
  if (isEntry && gzipKB > ENTRY_MAX_GZIP_KB) {
    status = `FAIL (>${ENTRY_MAX_GZIP_KB} KB entry budget)`;
    hasFailure = true;
  } else if (!isEntry && !isLazyVendor && gzipKB > ROUTE_MAX_GZIP_KB) {
    status = `FAIL (>${ROUTE_MAX_GZIP_KB} KB route budget)`;
    hasFailure = true;
  }

  console.log(
    `${file.padEnd(40)} ${String(gzipKB).padStart(8)} KB gzip  ${isEntry ? '[entry]' : isLazyVendor ? '[lazy-vendor]' : '[chunk]'}  ${status}`
  );
}

console.log('─'.repeat(64));
if (hasFailure) {
  console.error('Bundle budget check failed.');
  process.exit(1);
}
console.log('All bundle gzip budgets passed.');
