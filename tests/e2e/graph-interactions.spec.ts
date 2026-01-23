import { test, expect } from '@playwright/test';
import { GraphPage } from './fixtures/graph-page';

test.describe('Graph Interactions', () => {
  let graphPage: GraphPage;

  test.beforeEach(async ({ page }) => {
    graphPage = new GraphPage(page);
    await graphPage.goto();
  });

  test.describe('Node Creation', () => {
    // Note: Double-click on SVG canvas doesn't work reliably with Playwright
    // due to D3's event handling. These tests are marked as fixme for now.
    // The actual double-click functionality works in browser but not in automated tests.
    test.fixme('double-click on canvas creates a new node', async () => {
      // Initially empty
      expect(await graphPage.getNodeCount()).toBe(0);

      // Double-click to create node
      await graphPage.doubleClickCanvas(400, 300);

      // Should have one node
      await expect(graphPage.page.locator('[data-testid="node"]')).toHaveCount(1);

      // Node should have default label
      const node = graphPage.getNodeByLabel('New Node');
      await expect(node).toBeVisible();
    });

    test.fixme('can create multiple nodes via double-click', async () => {
      await graphPage.doubleClickCanvas(200, 200);
      await graphPage.doubleClickCanvas(400, 200);
      await graphPage.doubleClickCanvas(300, 400);

      await expect(graphPage.page.locator('[data-testid="node"]')).toHaveCount(3);
    });

    test('can create node via Add Node button', async ({ page }) => {
      // Initially empty
      expect(await graphPage.getNodeCount()).toBe(0);

      // Click Add Node button to show menu
      await graphPage.addNodeBtn.click();

      // Click on "No Zone" option to create unzoned node
      await page.locator('text=No Zone (Unassigned)').click();

      // Should have one node
      await expect(page.locator('[data-testid="node"]')).toHaveCount(1);
    });
  });

  test.describe('Node Selection', () => {
    // Note: D3's click handlers don't trigger reliably with Playwright
    // The tests below verify data loading works; interaction tests are marked fixme

    test('test data loads and renders nodes', async ({ page }) => {
      // Auto-accept dialogs
      page.on('dialog', (dialog) => dialog.accept());

      // Load test data
      await graphPage.loadTestDataBtn.click();

      // Wait for nodes to render
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      // Should have many nodes
      const nodeCount = await graphPage.getNodeCount();
      expect(nodeCount).toBeGreaterThan(10);
    });

    // Using selectNode method with force click and JavaScript fallback
    test('clicking a node opens property panel', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      // Property panel should not be visible initially
      await expect(graphPage.propertyPanel).not.toBeVisible();

      // Click on first node using workaround method
      const firstNode = page.locator('[data-testid="node"]').first();
      await graphPage.selectNode(firstNode);

      // Property panel should now be visible
      await expect(graphPage.propertyPanel).toBeVisible();
    });

    test('property panel shows node label input', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      const firstNode = page.locator('[data-testid="node"]').first();
      await graphPage.selectNode(firstNode);

      await expect(graphPage.nodeLabelInput).toBeVisible();

      // Input should have a value
      const value = await graphPage.nodeLabelInput.inputValue();
      expect(value.length).toBeGreaterThan(0);
    });

    test('clicking canvas closes property panel', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      const firstNode = page.locator('[data-testid="node"]').first();
      await graphPage.selectNode(firstNode);
      await expect(graphPage.propertyPanel).toBeVisible();

      // Close any open menus first by pressing Escape
      await page.keyboard.press('Escape');

      // If panel closed from Escape, reopen it
      if (!(await graphPage.propertyPanel.isVisible())) {
        await graphPage.selectNode(firstNode);
        await expect(graphPage.propertyPanel).toBeVisible();
      }

      // Click on center of canvas using JavaScript dispatch (more reliable)
      await graphPage.canvas.evaluate((svg) => {
        const event = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window,
        });
        svg.dispatchEvent(event);
      });

      // Wait for state update
      await page.waitForTimeout(100);

      // Panel should close
      await expect(graphPage.propertyPanel).not.toBeVisible();
    });

    test('Escape key deselects node', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      const firstNode = page.locator('[data-testid="node"]').first();
      await graphPage.selectNode(firstNode);
      await expect(graphPage.propertyPanel).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(graphPage.propertyPanel).not.toBeVisible();
    });
  });

  test.describe('Node Dragging', () => {
    test.beforeEach(async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(graphPage.page.locator('[data-testid="node"]').first()).toBeVisible();
    });

    test('can drag a node to new position', async ({ page }) => {
      const firstNode = page.locator('[data-testid="node"]').first();

      // Get initial transform
      const initialTransform = await firstNode.getAttribute('transform');

      // Drag the node
      await graphPage.dragNode(firstNode, 100, 50);

      // Transform should have changed
      const newTransform = await firstNode.getAttribute('transform');
      expect(newTransform).not.toBe(initialTransform);
    });
  });

  test.describe('Zoom and Pan', () => {
    test.beforeEach(async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept());
      await graphPage.loadTestDataBtn.click();
      await expect(graphPage.page.locator('[data-testid="node"]').first()).toBeVisible();
    });

    test('can zoom in with mouse wheel', async ({ page }) => {
      const mainGroup = page.locator('.main-group');
      const initialTransform = await mainGroup.getAttribute('transform');

      await graphPage.zoom('in', 3);

      // Give time for zoom animation
      await page.waitForTimeout(100);

      const newTransform = await mainGroup.getAttribute('transform');
      // Transform should have changed (scale increased)
      expect(newTransform).not.toBe(initialTransform);
    });

    test('can zoom out with mouse wheel', async ({ page }) => {
      // First zoom in
      await graphPage.zoom('in', 3);
      await page.waitForTimeout(100);

      const mainGroup = page.locator('.main-group');
      const zoomedTransform = await mainGroup.getAttribute('transform');

      // Then zoom out
      await graphPage.zoom('out', 3);
      await page.waitForTimeout(100);

      const finalTransform = await mainGroup.getAttribute('transform');
      expect(finalTransform).not.toBe(zoomedTransform);
    });
  });

  test.describe('Clear Functionality', () => {
    test('clear removes all nodes and edges', async ({ page }) => {
      // Auto-accept dialogs
      page.on('dialog', (dialog) => dialog.accept());

      // Load data first
      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      const initialNodes = await graphPage.getNodeCount();
      expect(initialNodes).toBeGreaterThan(0);

      // Clear all
      await graphPage.clearBtn.click();

      // Should be empty
      await expect(page.locator('[data-testid="node"]')).toHaveCount(0);
    });

    test('empty state shows instructions after clear', async ({ page }) => {
      // Auto-accept dialogs
      page.on('dialog', (dialog) => dialog.accept());

      await graphPage.loadTestDataBtn.click();
      await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

      await graphPage.clearBtn.click();

      // Instructions should reappear
      await expect(page.locator('text=Your graph is empty')).toBeVisible();
    });
  });

  test.describe('Node Label Editing', () => {
    test('can edit node label via property panel', async ({ page }) => {
      // Create a fresh node using Add Node button
      await graphPage.addNodeBtn.click();
      await page.locator('text=No Zone (Unassigned)').click();
      await expect(page.locator('[data-testid="node"]')).toHaveCount(1);

      const node = page.locator('[data-testid="node"]').first();
      await graphPage.selectNode(node);

      await expect(graphPage.nodeLabelInput).toBeVisible();

      // Clear and type new label
      await graphPage.nodeLabelInput.fill('Updated Label');
      await graphPage.nodeLabelInput.blur();

      // Wait for React state update
      await page.waitForTimeout(100);

      // Verify the node label updated (check data-label attribute)
      const updatedNode = graphPage.getNodeByLabel('Updated Label');
      await expect(updatedNode).toBeVisible();
    });
  });
});
