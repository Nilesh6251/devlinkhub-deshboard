import fs from 'node:fs';
import path from 'node:path';

const PAGES_DIR = path.resolve('src/pages');
const EXEMPT_PAGES = new Set(['MotionPlaygroundPage.tsx']);
const MOTION_MARKERS = [
  'MotionPage',
  'MotionStack',
  'MotionSection',
  'MotionCard',
  'MotionList',
  'MotionTabs',
  "from 'framer-motion'",
];

const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.tsx'));
let failed = false;

console.log('\nDevLinkHub Motion Audit');
console.log('─'.repeat(60));

for (const file of files.sort()) {
  const fullPath = path.join(PAGES_DIR, file);
  const src = fs.readFileSync(fullPath, 'utf8');
  const hasMotion =
    EXEMPT_PAGES.has(file) || MOTION_MARKERS.some((marker) => src.includes(marker));
  const hasRawTabs =
    src.includes("from '@radix-ui/react-tabs'") || src.includes('from "@radix-ui/react-tabs"');
  const hasRawDialog =
    src.includes("from '@radix-ui/react-dialog'") || src.includes('from "@radix-ui/react-dialog"');

  const issues: string[] = [];
  if (!hasMotion) issues.push('missing Motion wrapper/primitive');
  if (hasRawTabs) issues.push('uses raw @radix-ui/react-tabs instead of MotionTabs');
  if (hasRawDialog) issues.push('uses raw @radix-ui/react-dialog instead of Modal/Drawer');

  if (issues.length > 0) {
    failed = true;
    console.error(`FAIL  ${file.padEnd(32)} -> ${issues.join(', ')}`);
  } else {
    console.log(`PASS  ${file}`);
  }
}

// Verify core motion files exist
const requiredFiles = [
  'src/lib/motion.ts',
  'src/lib/navOrder.ts',
  'src/components/motion/MotionProvider.tsx',
  'src/components/motion/MotionPage.tsx',
  'src/components/motion/MotionTabs.tsx',
  'src/components/motion/MotionOverlays.tsx',
  'src/components/motion/MotionDrawer.tsx',
  'src/components/motion/MotionToast.tsx',
];
for (const rf of requiredFiles) {
  if (!fs.existsSync(path.resolve(rf))) {
    failed = true;
    console.error(`FAIL  Missing core motion file: ${rf}`);
  }
}

console.log('─'.repeat(60));
if (failed) {
  console.error('Motion audit failed.');
  process.exit(1);
}
console.log(`Motion audit passed (${files.length} pages verified).`);
