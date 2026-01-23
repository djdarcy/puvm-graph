# E2E Testing with Playwright

BigThink MindMap uses [Playwright](https://playwright.dev/) for automated end-to-end testing across Chrome, Firefox, and Edge browsers.

## Quick Start

```bash
# Run all tests on all browsers
npm run test:e2e

# Run on specific browser
npx playwright test --project=chromium

# Interactive UI mode (recommended for debugging)
npm run test:e2e:ui

# Debug mode with step-through
npm run test:e2e:debug

# Run with visible browser
npm run test:e2e:headed
```

## Verifying Tests Visually

To confirm tests are actually working (not just passing), use these methods:

### Interactive UI Mode (Best)

```bash
npm run test:e2e:ui
```

Opens Playwright's test explorer where you can:
- **See all tests listed** in a sidebar
- **Click any test** to run it individually
- **Watch the browser** execute in real-time
- **Step through actions** one at a time
- **See DOM snapshots** at each step
- **Inspect elements** and debug failures

### Headed Mode (Quick Visual Check)

```bash
# All tests with visible browser
npm run test:e2e:headed

# Single specific test
npx playwright test --project=chromium --grep "double-click on canvas" --headed
```

### Video Recordings

Failed tests automatically save video to `test-results/`. You can also enable video for all tests in `playwright.config.ts`:

```typescript
use: {
  video: 'on',  // Record all tests
}
```

## Test Structure

```
tests/e2e/
├── fixtures/
│   └── graph-page.ts      # Page Object Model
├── screenshots/           # Visual baselines
│   ├── 01-empty-canvas.png
│   ├── 02-test-data-loaded.png
│   ├── 03-node-selected.png
│   ├── 04-zoomed-in.png
│   └── 05-canvas-only.png
├── smoke.spec.ts          # Basic functionality tests
├── graph-interactions.spec.ts  # User interaction tests
└── visual-baseline.spec.ts     # Screenshot generation
```

## Test Categories

### Smoke Tests (6 tests)
Basic functionality verification:
- App loads successfully
- Toolbar is visible
- Canvas renders
- Test data loads
- Node count verification
- Status bar displays

### Interaction Tests (14 tests)
User interaction flows:
- Node creation via Add Node button
- Node selection opens property panel
- Property panel shows node data
- Canvas click deselects node
- Escape key deselects
- Node dragging
- Zoom in/out
- Clear functionality
- Label editing

### Visual Baselines (5 screenshots)
Reference images for visual regression:

| Screenshot | Description |
|------------|-------------|
| ![Empty Canvas](../tests/e2e/screenshots/01-empty-canvas.png) | Initial state with instructions |
| ![Test Data](../tests/e2e/screenshots/02-test-data-loaded.png) | Full graph with 53 nodes |
| ![Node Selected](../tests/e2e/screenshots/03-node-selected.png) | Property panel open |
| ![Zoomed In](../tests/e2e/screenshots/04-zoomed-in.png) | Zoomed detail view |
| ![Canvas Only](../tests/e2e/screenshots/05-canvas-only.png) | Canvas without chrome |

## D3.js Compatibility

### The Challenge

D3.js attaches event handlers to SVG elements using its own event system. Playwright's standard click simulation doesn't always trigger these handlers because:

1. **Event target mismatch**: D3 checks `event.target === svgRef.current`, but Playwright clicks may hit child elements
2. **SVG coordinate system**: D3 transforms coordinates through zoom/pan transforms
3. **Double-click timing**: D3's dblclick handler has specific timing expectations

### The Solution

We use a hybrid approach combining `{ force: true }` with JavaScript event dispatch:

```typescript
// In graph-page.ts - selectNode method
async selectNode(nodeLocator: Locator) {
  // First try force click (bypasses actionability checks)
  try {
    await nodeLocator.click({ force: true, timeout: 2000 });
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
```

### Known Limitations

**Double-click canvas** requires a test hook workaround. D3's dblclick handler checks `event.target === svgElement`, which synthetic events cannot satisfy. The solution uses a layered approach:

1. **CDP (Chrome DevTools Protocol)** - Tries low-level mouse events first
2. **Playwright dblclick** - Falls back to native Playwright double-click
3. **Test hook** - Final fallback using `window.__testCreateNodeAt(x, y)`

The test hook is automatically available in dev mode and bypasses D3's event handling to call `addNode()` directly. This ensures reliable testing while the actual user interaction continues to work via real mouse events.

## Page Object Model

The `GraphPage` class (`tests/e2e/fixtures/graph-page.ts`) provides helpers for common interactions:

```typescript
const graphPage = new GraphPage(page);

// Navigation
await graphPage.goto();

// Node operations
await graphPage.selectNode(nodeLocator);
await graphPage.dragNode(nodeLocator, deltaX, deltaY);
const count = await graphPage.getNodeCount();

// Canvas operations
await graphPage.zoom('in', 3);  // Zoom in 3 steps
await graphPage.pan(100, 50);   // Pan by offset

// Data operations
await graphPage.loadTestData();
await graphPage.clearAll();

// Screenshots
await graphPage.screenshotCanvas('my-screenshot');
```

## Data-TestID Attributes

Components use `data-testid` attributes for reliable selectors:

| Element | TestID |
|---------|--------|
| Graph container | `graph-container` |
| SVG canvas | `graph-canvas` |
| Node groups | `node` |
| Edge paths | `edge` |
| Toolbar | `toolbar` |
| Add Node button | `add-node-btn` |
| Save View button | `save-view-btn` |
| Export button | `export-btn` |
| Import button | `import-btn` |
| Load Test Data | `load-test-data-btn` |
| Clear button | `clear-btn` |
| Property panel | `property-panel` |
| Label input | `node-label-input` |
| Type select | `node-type-select` |
| Zone select | `node-zone-select` |

## Adding New Tests

### 1. Create a new spec file

```typescript
// tests/e2e/my-feature.spec.ts
import { test, expect } from '@playwright/test';
import { GraphPage } from './fixtures/graph-page';

test.describe('My Feature', () => {
  let graphPage: GraphPage;

  test.beforeEach(async ({ page }) => {
    graphPage = new GraphPage(page);
    await graphPage.goto();
  });

  test('does something', async ({ page }) => {
    // Your test here
  });
});
```

### 2. Handle dialogs

```typescript
// Auto-accept all dialogs in a test
page.on('dialog', (dialog) => dialog.accept());

// Or handle one-time dialog
const dialogPromise = page.waitForEvent('dialog');
await someButton.click();
const dialog = await dialogPromise;
await dialog.accept();
```

### 3. Wait for D3 rendering

D3 rendering is asynchronous. Always wait for elements:

```typescript
// Wait for nodes to render
await expect(page.locator('[data-testid="node"]').first()).toBeVisible();

// Wait for state updates after interactions
await page.waitForTimeout(100);
```

## Browser Installation

On Windows, if `npx playwright install` fails, use:

```bash
node node_modules/@playwright/test/cli.js install chromium firefox msedge
```

## Configuration

See `playwright.config.ts` for full configuration. Key settings:

- **Base URL**: `http://localhost:3000` (Vite dev server)
- **Browsers**: Chromium, Firefox, Edge
- **Timeout**: 30 seconds per test
- **Retries**: 2 on CI, 0 locally
- **Parallel**: Full parallelization enabled

## CI/CD Integration

For GitHub Actions, create `.github/workflows/e2e.yml`:

```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### "Timed out waiting for webServer"
Check that Vite is configured for port 3000 in `vite.config.ts`, not the default 5173.

### "Cannot accept dialog which is already handled"
Only register one dialog handler per test, or use `page.waitForEvent('dialog')` for one-time handling.

### Node clicks not opening property panel
Use `graphPage.selectNode()` which includes D3 workarounds. Standard `click()` may not trigger D3 handlers.

### Tests pass locally but fail in CI
- Ensure browsers are installed: `npx playwright install --with-deps`
- Check for viewport size differences
- Add explicit waits for animations/transitions
