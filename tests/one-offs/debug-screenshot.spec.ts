import { test } from '@playwright/test';
import { GraphPage } from '../e2e/fixtures/graph-page';

test('take debug screenshot of test data', async ({ page }) => {
  const graphPage = new GraphPage(page);
  await graphPage.goto();

  // Clear any cached data first
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(500);

  // Load fresh test data
  await graphPage.loadTestData();
  await page.waitForTimeout(1000);

  // Take full page screenshot
  await page.screenshot({
    path: 'debug-overlaps.png',
    fullPage: true
  });

  console.log('Screenshot saved to debug-overlaps.png');
});
