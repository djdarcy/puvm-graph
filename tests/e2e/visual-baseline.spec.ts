import { test } from '@playwright/test';
import { GraphPage } from './fixtures/graph-page';

/**
 * Visual Baseline Tests
 * These tests capture screenshots of key application states
 * for visual regression tracking.
 */
test.describe('Visual Baselines', () => {
  let graphPage: GraphPage;

  test.beforeEach(async ({ page }) => {
    graphPage = new GraphPage(page);
    await graphPage.goto();
  });

  test('capture empty canvas', async ({ page }) => {
    // Wait for app to fully load
    await page.waitForLoadState('networkidle');

    // Capture full page
    await page.screenshot({
      path: 'tests/e2e/screenshots/01-empty-canvas.png',
      fullPage: true,
    });
  });

  test('capture loaded test data', async ({ page }) => {
    // Auto-accept dialogs
    page.on('dialog', (dialog) => dialog.accept());

    // Load test data
    await graphPage.loadTestDataBtn.click();
    await page.locator('[data-testid="node"]').first().waitFor();

    // Wait for rendering to stabilize
    await page.waitForTimeout(500);

    // Capture full page
    await page.screenshot({
      path: 'tests/e2e/screenshots/02-test-data-loaded.png',
      fullPage: true,
    });
  });

  test('capture node selected with property panel', async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());

    // Load test data
    await graphPage.loadTestDataBtn.click();
    await page.locator('[data-testid="node"]').first().waitFor();

    // Select a node
    const node = page.locator('[data-testid="node"]').first();
    await graphPage.selectNode(node);
    await graphPage.propertyPanel.waitFor();

    // Capture full page
    await page.screenshot({
      path: 'tests/e2e/screenshots/03-node-selected.png',
      fullPage: true,
    });
  });

  test('capture zoomed view', async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());

    // Load test data
    await graphPage.loadTestDataBtn.click();
    await page.locator('[data-testid="node"]').first().waitFor();

    // Zoom in
    await graphPage.zoom('in', 5);
    await page.waitForTimeout(300);

    // Capture full page
    await page.screenshot({
      path: 'tests/e2e/screenshots/04-zoomed-in.png',
      fullPage: true,
    });
  });

  test('capture canvas only (no chrome)', async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());

    // Load test data
    await graphPage.loadTestDataBtn.click();
    await page.locator('[data-testid="node"]').first().waitFor();
    await page.waitForTimeout(300);

    // Capture just the canvas area
    await graphPage.canvas.screenshot({
      path: 'tests/e2e/screenshots/05-canvas-only.png',
    });
  });
});
