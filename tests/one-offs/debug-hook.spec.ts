import { test, expect } from '@playwright/test';

test('debug: check if test hook exists', async ({ page }) => {
  await page.goto('/');

  // Wait for app to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  // Check if test hook exists
  const hookExists = await page.evaluate(() => {
    const hook = (window as unknown as { __testCreateNodeAt?: unknown }).__testCreateNodeAt;
    console.log('Hook value:', hook);
    return typeof hook === 'function';
  });

  console.log('Hook exists:', hookExists);
  expect(hookExists).toBe(true);

  // Try calling the hook directly
  if (hookExists) {
    const initialCount = await page.locator('[data-testid="node"]').count();
    console.log('Initial node count:', initialCount);

    await page.evaluate(() => {
      const hook = (window as unknown as { __testCreateNodeAt?: (x: number, y: number) => void }).__testCreateNodeAt;
      if (hook) {
        hook(400, 300);
      }
    });

    await page.waitForTimeout(500);

    const finalCount = await page.locator('[data-testid="node"]').count();
    console.log('Final node count:', finalCount);

    expect(finalCount).toBe(initialCount + 1);
  }
});
