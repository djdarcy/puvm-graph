/**
 * Node Spacing E2E Tests
 *
 * Tests for the spacing tool that resolves overlapping nodes.
 */
import { test, expect } from '@playwright/test';
import { GraphPage } from './fixtures/graph-page';

const MIN_GAP = 10; // Minimum pixels between node edges

/**
 * Check if two bounding boxes overlap (considering minimum gap)
 */
function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  minGap: number = MIN_GAP
): boolean {
  // No overlap if separated on X axis
  if (a.x + a.width + minGap <= b.x || b.x + b.width + minGap <= a.x) {
    return false;
  }
  // No overlap if separated on Y axis
  if (a.y + a.height + minGap <= b.y || b.y + b.height + minGap <= a.y) {
    return false;
  }
  return true;
}

test.describe('Node Spacing', () => {
  test('Fix Overlaps button resolves all overlaps', async ({ page }) => {
    const graphPage = new GraphPage(page);
    await graphPage.goto();
    await graphPage.loadTestData();

    // Wait for nodes to render
    await page.waitForSelector('[data-testid="node"]');
    const initialNodes = await page.locator('[data-testid="node"]').all();
    expect(initialNodes.length).toBeGreaterThan(0);

    // Check if overlaps exist initially (they should in test data)
    const initialBoxes = await Promise.all(
      initialNodes.map(async (node) => {
        const box = await node.boundingBox();
        return box!;
      })
    );

    let hasInitialOverlaps = false;
    for (let i = 0; i < initialBoxes.length; i++) {
      for (let j = i + 1; j < initialBoxes.length; j++) {
        if (boxesOverlap(initialBoxes[i], initialBoxes[j])) {
          hasInitialOverlaps = true;
          break;
        }
      }
      if (hasInitialOverlaps) break;
    }

    // Click Fix Overlaps button (should show if overlaps exist)
    const fixOverlapsBtn = page.locator('[data-testid="fix-overlaps-btn"]');
    await expect(fixOverlapsBtn).toBeVisible();

    // If there are overlaps, click to fix them
    if (hasInitialOverlaps) {
      await fixOverlapsBtn.click();
      // Wait for positions to update
      await page.waitForTimeout(300);
    }

    // Verify no overlaps after fix
    const finalNodes = await page.locator('[data-testid="node"]').all();
    const finalBoxes = await Promise.all(
      finalNodes.map(async (node) => {
        const box = await node.boundingBox();
        return box!;
      })
    );

    for (let i = 0; i < finalBoxes.length; i++) {
      for (let j = i + 1; j < finalBoxes.length; j++) {
        const overlaps = boxesOverlap(finalBoxes[i], finalBoxes[j]);
        expect(
          overlaps,
          `Nodes ${i} and ${j} should not overlap after Fix Overlaps`
        ).toBe(false);
      }
    }
  });

  test('Expand menu shows factor options', async ({ page }) => {
    const graphPage = new GraphPage(page);
    await graphPage.goto();
    await graphPage.loadTestData();

    // Wait for nodes
    await page.waitForSelector('[data-testid="node"]');

    // Click Expand dropdown
    const expandBtn = page.locator('[data-testid="expand-menu-btn"]');
    await expect(expandBtn).toBeVisible();
    await expandBtn.click();

    // Verify factor options are visible
    await expect(page.locator('[data-testid="expand-1.25x-btn"]')).toBeVisible();
    await expect(page.locator('[data-testid="expand-1.5x-btn"]')).toBeVisible();
    await expect(page.locator('[data-testid="expand-2x-btn"]')).toBeVisible();
  });

  test('Expand 1.5x increases distances between nodes', async ({ page }) => {
    const graphPage = new GraphPage(page);
    await graphPage.goto();
    await graphPage.loadTestData();

    await page.waitForSelector('[data-testid="node"]');

    // Get initial positions of first two nodes
    const nodes = await page.locator('[data-testid="node"]').all();
    const box1Before = await nodes[0].boundingBox();
    const box2Before = await nodes[1].boundingBox();

    // Calculate initial distance between centers
    const center1Before = {
      x: box1Before!.x + box1Before!.width / 2,
      y: box1Before!.y + box1Before!.height / 2,
    };
    const center2Before = {
      x: box2Before!.x + box2Before!.width / 2,
      y: box2Before!.y + box2Before!.height / 2,
    };
    const distanceBefore = Math.sqrt(
      Math.pow(center2Before.x - center1Before.x, 2) +
      Math.pow(center2Before.y - center1Before.y, 2)
    );

    // Click Expand dropdown and select 1.5x
    await page.locator('[data-testid="expand-menu-btn"]').click();
    await page.locator('[data-testid="expand-1.5x-btn"]').click();
    await page.waitForTimeout(300);

    // Get new positions
    const box1After = await nodes[0].boundingBox();
    const box2After = await nodes[1].boundingBox();

    const center1After = {
      x: box1After!.x + box1After!.width / 2,
      y: box1After!.y + box1After!.height / 2,
    };
    const center2After = {
      x: box2After!.x + box2After!.width / 2,
      y: box2After!.y + box2After!.height / 2,
    };
    const distanceAfter = Math.sqrt(
      Math.pow(center2After.x - center1After.x, 2) +
      Math.pow(center2After.y - center1After.y, 2)
    );

    // Distance should increase (approximately 1.5x, but depends on centroid position)
    expect(distanceAfter).toBeGreaterThan(distanceBefore);
  });

  test('Fix Overlaps button is disabled with fewer than 2 nodes', async ({ page }) => {
    const graphPage = new GraphPage(page);
    await graphPage.goto();

    // Should be disabled when no nodes
    const fixOverlapsBtn = page.locator('[data-testid="fix-overlaps-btn"]');
    await expect(fixOverlapsBtn).toBeDisabled();

    // Create one node
    await graphPage.doubleClickCanvas(400, 300);
    await page.waitForTimeout(200);

    // Should still be disabled with only 1 node
    await expect(fixOverlapsBtn).toBeDisabled();

    // Create second node
    await graphPage.doubleClickCanvas(500, 300);
    await page.waitForTimeout(200);

    // Now should be enabled
    await expect(fixOverlapsBtn).toBeEnabled();
  });

  test('relative positions are preserved after expansion', async ({ page }) => {
    const graphPage = new GraphPage(page);
    await graphPage.goto();
    await graphPage.loadTestData();

    await page.waitForSelector('[data-testid="node"]');
    const nodes = await page.locator('[data-testid="node"]').all();

    // Get first 3 nodes and their relative positions
    const boxesBefore = await Promise.all([
      nodes[0].boundingBox(),
      nodes[1].boundingBox(),
      nodes[2].boundingBox(),
    ]);

    // Record which node is left of which
    const node0LeftOf1 = boxesBefore[0]!.x < boxesBefore[1]!.x;
    const node0LeftOf2 = boxesBefore[0]!.x < boxesBefore[2]!.x;
    const node1LeftOf2 = boxesBefore[1]!.x < boxesBefore[2]!.x;

    // Expand by 2x
    await page.locator('[data-testid="expand-menu-btn"]').click();
    await page.locator('[data-testid="expand-2x-btn"]').click();
    await page.waitForTimeout(300);

    // Get new positions
    const boxesAfter = await Promise.all([
      nodes[0].boundingBox(),
      nodes[1].boundingBox(),
      nodes[2].boundingBox(),
    ]);

    // Verify relative positions are preserved
    expect(boxesAfter[0]!.x < boxesAfter[1]!.x).toBe(node0LeftOf1);
    expect(boxesAfter[0]!.x < boxesAfter[2]!.x).toBe(node0LeftOf2);
    expect(boxesAfter[1]!.x < boxesAfter[2]!.x).toBe(node1LeftOf2);
  });
});
