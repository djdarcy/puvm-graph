import { chromium } from '@playwright/test';

async function takeScreenshot() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto('http://localhost:5173');
  await page.waitForTimeout(1000);

  // Click Load Test Data
  await page.click('[data-testid="load-test-data-btn"]');
  await page.waitForTimeout(500);

  // Take screenshot
  await page.screenshot({ path: 'screenshot-check.png', fullPage: true });
  console.log('Screenshot saved to screenshot-check.png');

  await browser.close();
}

takeScreenshot().catch(console.error);
