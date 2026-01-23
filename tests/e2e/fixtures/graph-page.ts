import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the BigThink MindMap GraphView
 * Provides helpers for common interactions with the graph canvas
 */
export class GraphPage {
  readonly page: Page;
  readonly canvas: Locator;
  readonly toolbar: Locator;
  readonly propertyPanel: Locator;

  // Toolbar buttons
  readonly addNodeBtn: Locator;
  readonly saveViewBtn: Locator;
  readonly exportBtn: Locator;
  readonly importBtn: Locator;
  readonly loadTestDataBtn: Locator;
  readonly clearBtn: Locator;

  // Property panel inputs
  readonly nodeLabelInput: Locator;
  readonly nodeTypeSelect: Locator;
  readonly nodeZoneSelect: Locator;

  constructor(page: Page) {
    this.page = page;
    this.canvas = page.locator('[data-testid="graph-canvas"]');
    this.toolbar = page.locator('[data-testid="toolbar"]');
    this.propertyPanel = page.locator('[data-testid="property-panel"]');

    // Toolbar
    this.addNodeBtn = page.locator('[data-testid="add-node-btn"]');
    this.saveViewBtn = page.locator('[data-testid="save-view-btn"]');
    this.exportBtn = page.locator('[data-testid="export-btn"]');
    this.importBtn = page.locator('[data-testid="import-btn"]');
    this.loadTestDataBtn = page.locator('[data-testid="load-test-data-btn"]');
    this.clearBtn = page.locator('[data-testid="clear-btn"]');

    // Property panel
    this.nodeLabelInput = page.locator('[data-testid="node-label-input"]');
    this.nodeTypeSelect = page.locator('[data-testid="node-type-select"]');
    this.nodeZoneSelect = page.locator('[data-testid="node-zone-select"]');
  }

  async goto() {
    await this.page.goto('/');
  }

  /**
   * Get all node elements in the graph
   */
  async getNodes() {
    return this.page.locator('[data-testid="node"]');
  }

  /**
   * Get node count
   */
  async getNodeCount(): Promise<number> {
    const nodes = await this.getNodes();
    return nodes.count();
  }

  /**
   * Get a specific node by its ID
   */
  getNodeById(id: string): Locator {
    return this.page.locator(`[data-testid="node"][data-node-id="${id}"]`);
  }

  /**
   * Get a node by its label text
   */
  getNodeByLabel(label: string): Locator {
    return this.page.locator(`[data-testid="node"][data-label="${label}"]`);
  }

  /**
   * Get all edge elements
   */
  async getEdges() {
    return this.page.locator('[data-testid="edge"]');
  }

  /**
   * Get edge count
   */
  async getEdgeCount(): Promise<number> {
    const edges = await this.getEdges();
    return edges.count();
  }

  /**
   * Click on the canvas at a specific position (relative to canvas)
   */
  async clickCanvas(x: number, y: number) {
    await this.canvas.click({ position: { x, y } });
  }

  /**
   * Double-click on canvas to create a new node
   * Uses JavaScript event dispatch for reliable SVG interaction
   */
  async doubleClickCanvas(x: number, y: number) {
    // Dispatch a synthetic dblclick event directly on the SVG
    await this.canvas.evaluate((svg, coords) => {
      const rect = svg.getBoundingClientRect();
      const clientX = rect.left + coords.x;
      const clientY = rect.top + coords.y;

      const event = new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: clientX,
        clientY: clientY,
      });
      svg.dispatchEvent(event);
    }, { x, y });

    // Small wait for React to process the state update
    await this.page.waitForTimeout(100);
  }

  /**
   * Click on a node to select it
   * Uses JavaScript dispatchEvent for reliable D3 SVG interaction
   */
  async selectNode(nodeLocator: Locator) {
    // First try force click (bypasses actionability checks)
    try {
      await nodeLocator.click({ force: true, timeout: 2000 });
      // Wait to see if panel appears
      await this.page.waitForTimeout(100);
      if (await this.propertyPanel.isVisible()) {
        return;
      }
    } catch {
      // Fall through to JavaScript approach
    }

    // Fallback: Use JavaScript to dispatch click event
    await nodeLocator.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      });
      node.dispatchEvent(event);
    });
    await this.page.waitForTimeout(100);
  }

  /**
   * Drag a node to a new position
   */
  async dragNode(nodeLocator: Locator, deltaX: number, deltaY: number) {
    const box = await nodeLocator.boundingBox();
    if (!box) throw new Error('Node not found');

    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(startX + deltaX, startY + deltaY);
    await this.page.mouse.up();
  }

  /**
   * Load the test data
   */
  async loadTestData() {
    // Set up a one-time dialog handler
    const dialogPromise = this.page.waitForEvent('dialog', { timeout: 5000 }).catch(() => null);
    await this.loadTestDataBtn.click();
    const dialog = await dialogPromise;
    if (dialog) {
      await dialog.accept();
    }
  }

  /**
   * Clear all nodes (handles confirmation dialog)
   */
  async clearAll() {
    // Set up a one-time dialog handler
    const dialogPromise = this.page.waitForEvent('dialog', { timeout: 5000 }).catch(() => null);
    await this.clearBtn.click();
    const dialog = await dialogPromise;
    if (dialog) {
      await dialog.accept();
    }
  }

  /**
   * Check if property panel is visible
   */
  async isPropertyPanelVisible(): Promise<boolean> {
    return this.propertyPanel.isVisible();
  }

  /**
   * Close property panel
   */
  async closePropertyPanel() {
    const closeBtn = this.page.locator('[data-testid="close-panel-btn"]');
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  }

  /**
   * Zoom the canvas using mouse wheel
   */
  async zoom(direction: 'in' | 'out', steps: number = 1) {
    const box = await this.canvas.boundingBox();
    if (!box) throw new Error('Canvas not found');

    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;

    await this.page.mouse.move(centerX, centerY);
    const delta = direction === 'in' ? -100 : 100;
    for (let i = 0; i < steps; i++) {
      await this.page.mouse.wheel(0, delta);
    }
  }

  /**
   * Pan the canvas by dragging empty space
   */
  async pan(deltaX: number, deltaY: number) {
    const box = await this.canvas.boundingBox();
    if (!box) throw new Error('Canvas not found');

    // Start from center
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(startX + deltaX, startY + deltaY);
    await this.page.mouse.up();
  }

  /**
   * Take a screenshot of just the canvas
   */
  async screenshotCanvas(name: string) {
    await this.canvas.screenshot({ path: `tests/e2e/screenshots/${name}.png` });
  }
}
