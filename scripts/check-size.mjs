// Fails the build when the gzipped site is larger than the budget in SPEC.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET = 1024 * 1024;
let total = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else total += gzipSync(readFileSync(p)).length;
  }
};
walk('dist');
const kb = (total / 1024).toFixed(1);
if (total > BUDGET) {
  console.error(`Bản build ${kb} KB (gzip) vượt ngân sách 1024 KB.`);
  process.exit(1);
}
console.log(`Bản build ${kb} KB (gzip), trong ngân sách 1024 KB.`);
