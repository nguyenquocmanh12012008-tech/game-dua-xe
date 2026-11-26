// Dev helper: screenshot the running dev server. Usage: node scripts-shot.mjs <url> <outPrefix> [actions-json]
import { chromium } from '@playwright/test';
const [url, out, actionsJson = '[]'] = process.argv.slice(2);
const actions = JSON.parse(actionsJson);
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const logs = [];
for (const [name, vp] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport: vp, hasTouch: name === 'phone' });
  page.on('console', (m) => logs.push(`[${name}] ${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push(`[${name}] PAGEERROR ${e.message}`));
  await page.goto(url);
  await page.waitForTimeout(1500);
  let i = 0;
  for (const a of actions) {
    if (a.key) await page.keyboard.press(a.key);
    if (a.click) await page.click(a.click);
    if (a.fill) await page.fill(a.fill[0], a.fill[1]);
    if (a.wait) await page.waitForTimeout(a.wait);
    if (a.eval) logs.push(`[${name}] eval: ${JSON.stringify(await page.evaluate(a.eval))}`);
    if (a.shot) await page.screenshot({ path: `${out}-${name}-${a.shot}.png` });
    i++;
  }
  await page.screenshot({ path: `${out}-${name}.png` });
  await page.close();
}
await browser.close();
console.log(logs.join('\n') || 'no console output');
