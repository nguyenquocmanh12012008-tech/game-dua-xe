import { expect, test, type Page } from '@playwright/test';

/** Builds a quiz in the editor and returns the share link. */
async function makeLink(page: Page, rows: string[], lives: number): Promise<string> {
  page.on('dialog', (d) => d.accept());
  await page.goto('./#editor');
  await page.getByRole('button', { name: 'Dán từ Excel' }).click();
  await page.fill('.paste-input', rows.join('\n'));
  await page.getByRole('button', { name: 'Thay toàn bộ' }).click();
  await page.locator('#set-lives').getByRole('radio', { name: String(lives) }).click();
  // Shortest reading time keeps the race quick.
  await page.locator('#set-seconds').evaluate((el: HTMLInputElement) => {
    el.value = el.min;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.fill('#set-title', 'Lớp kiểm thử');
  return page.locator('#share-link').inputValue();
}

/** Keep the car in the leftmost (A) or rightmost lane for the whole race. */
async function holdLane(page: Page, key: 'ArrowLeft' | 'ArrowRight', until: () => Promise<boolean>) {
  while (!(await until())) {
    for (let i = 0; i < 4; i++) await page.keyboard.press(key);
    await page.waitForTimeout(400);
  }
}

test('teacher makes a quiz, student wins it with the keyboard', async ({ page, context }) => {
  const link = await makeLink(
    page,
    ['1 + 1 = ?\t2\t3\t\t\tA', 'Thủ đô Việt Nam?\tHà Nội\tHuế\t\t\tA', '3 × 3 = ?\t9\t6\t\t\tA'],
    1,
  );
  expect(link).toContain('#q=');

  const student = await context.newPage();
  await student.goto(link);
  await expect(student.locator('.brand-name')).toHaveText('Lớp kiểm thử');
  await expect(student.locator('.facts')).toContainText('3');
  await student.fill('#player-name', 'Học sinh A');
  await student.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(student.locator('.heart')).toHaveCount(1);

  const result = student.locator('.sheet-title');
  await holdLane(student, 'ArrowLeft', () => result.isVisible());
  await expect(result).toHaveText('Về đích!');
  await expect(student.locator('.stats')).toContainText('Đúng3');
  await expect(student.locator('.result-who')).toContainText('Học sinh A');
  await expect(student.locator('.review-none')).toBeVisible();
});

test('a wrong answer with one life ends the race', async ({ page, context }) => {
  const link = await makeLink(page, ['1 + 1 = ?\t2\t3\t\t\tA', '2 + 2 = ?\t4\t5\t\t\tA'], 1);
  const student = await context.newPage();
  await student.goto(link);
  await student.getByRole('button', { name: 'Bắt đầu' }).click();
  const result = student.locator('.sheet-title');
  await holdLane(student, 'ArrowRight', () => result.isVisible());
  await expect(result).toHaveText('Hết mạng!');
  await expect(student.locator('.review li')).toHaveCount(1);
  await expect(student.locator('.review')).toContainText('Đáp án đúng: A. 2');
});

test('a broken link falls back to the sample quiz with a notice', async ({ page }) => {
  await page.goto('./#q=khong-hop-le');
  await expect(page.locator('.notice')).toBeVisible();
  await expect(page.locator('.facts')).toContainText('5');
});
