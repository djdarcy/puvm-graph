import { test, expect } from '@playwright/test';
import { GraphPage } from './fixtures/graph-page';

test.describe('Smoke Tests', () => {
  let graphPage: GraphPage;

  test.beforeEach(async ({ page }) => {
    graphPage = new GraphPage(page);
    await graphPage.goto();
  });

  test('app loads without errors', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/BigThink/);

    // Check canvas is visible
    await expect(graphPage.canvas).toBeVisible();

    // Check toolbar is visible
    await expect(graphPage.toolbar).toBeVisible();
  });

  test('toolbar buttons are visible', async () => {
    await expect(graphPage.addNodeBtn).toBeVisible();
    await expect(graphPage.saveViewBtn).toBeVisible();
    await expect(graphPage.exportBtn).toBeVisible();
    await expect(graphPage.importBtn).toBeVisible();
    await expect(graphPage.loadTestDataBtn).toBeVisible();
    await expect(graphPage.clearBtn).toBeVisible();
  });

  test('empty canvas shows instructions', async ({ page }) => {
    // Initially the canvas should be empty with instructions
    const instructions = page.locator('text=Your graph is empty');
    await expect(instructions).toBeVisible();

    const hint = page.locator('text=Double-click anywhere to create a node');
    await expect(hint).toBeVisible();
  });

  test('load test data populates the graph', async () => {
    // Initially empty
    expect(await graphPage.getNodeCount()).toBe(0);

    // Load test data
    await graphPage.loadTestData();

    // Wait for nodes to appear
    await expect(graphPage.page.locator('[data-testid="node"]').first()).toBeVisible();

    // Should have nodes now
    const nodeCount = await graphPage.getNodeCount();
    expect(nodeCount).toBeGreaterThan(0);

    // Should have edges too
    const edgeCount = await graphPage.getEdgeCount();
    expect(edgeCount).toBeGreaterThan(0);
  });

  test('no console errors on load', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await graphPage.goto();

    // Allow some time for any async errors
    await page.waitForTimeout(1000);

    // Filter out known acceptable errors (like favicon 404)
    const criticalErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('404')
    );

    expect(criticalErrors).toHaveLength(0);
  });

  test('page is responsive - no horizontal scroll at 1280px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await graphPage.goto();

    const body = page.locator('body');
    const bodyWidth = await body.evaluate((el) => el.scrollWidth);
    const viewportWidth = 1280;

    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });
});
