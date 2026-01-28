# BigThink MindMap

[![Version](https://img.shields.io/github/v/release/djdarcy/bigthink-mindmap)](https://github.com/djdarcy/bigthink-mindmap/releases)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-GPL%20v3-green.svg)](https://www.gnu.org/licenses/gpl-3.0.html)
[![GitHub Discussions](https://img.shields.io/github/discussions/djdarcy/bigthink-mindmap)](https://github.com/djdarcy/bigthink-mindmap/discussions)
[![Platform](https://img.shields.io/badge/platform-Web%20%7C%20PWA-lightgrey.svg)](#installation)

> **Think big first, drill down later.**

A visual thinking tool for organizing ideas from the top down. Map your projects, goals, and concepts visually - then connect them to documentation (Obsidian) and tasks (Todoist) when you're ready.

![BigThink MindMap Screenshot](tests/e2e/screenshots/02-test-data-loaded.png)
*Sample graph showing interconnected goals, projects, and concepts organized by cognitive zones (Philosophy in red, Utility in green, Value in gray, Marketing in blue).*

## Why another mindmap tool?

Have you ever tried to plan a complex project or life goal, only to get lost in the details before you even see the big picture?

Traditional mind maps force you into tree structures - everything must have exactly one parent. But real ideas don't work that way. Your side project might connect to your career goals AND your creative outlet AND that book you're reading. Projects have dependencies, peer relationships, and loose associations that trees can't capture.

Most planning tools start with the minutiae - tasks, due dates, subtasks - and expect you to organize upward. But it's hard to prioritize when you can't see how everything connects.

Enter BigThink MindMap...

**Start with the big picture.** Lay out your major concepts, projects, and goals visually. Position matters - related things go near each other. Connect them with different relationship types. Optionally color-code by cognitive category. Then, when you're ready, drill down into documentation and tasks.

## Features

- **Graph, not tree** - Multiple roots, cycles, and arbitrary connections supported
- **Position encodes meaning** - Drag nodes anywhere; layout is preserved
- **Multiple edge types** - Parent-child, peer, weak/related, dependency
- **Optional zone coloring** - Color-code by cognitive category (or don't)
- **View snapshots** - Save and restore different layout arrangements
- **Import/Export JSON** - Portable data format
- **Offline-capable PWA** - Works without internet once installed

## Installation

```bash
# Clone the repository
git clone https://github.com/djdarcy/bigthink-mindmap.git
cd bigthink-mindmap

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
npm run preview  # Preview production build
```

## Usage

### Creating Nodes
- **Double-click** anywhere on the canvas to create a node
- Click **"+ Add Node"** in the toolbar to select a zone or type
- Click **"Load Test Data"** for sample nodes to explore

### Navigating
- **Scroll wheel** to zoom in/out
- **Click and drag** on empty canvas to pan
- **Escape** to deselect

### Editing
- **Click** a node to select and open the property panel
- **Drag** nodes to reposition them
- Edit label, type, zone, priority, and description in the panel

### File Operations
- **Export** - Download current graph as JSON
- **Import** - Load a JSON file
- **Save View** - Capture current layout as a named snapshot

## Understanding PUVM Zones (Optional)

BigThink MindMap supports optional **PUVM zones** - a cognitive framework for organizing complex systems. **You don't need to use zones at all** - many users will treat this as a general mind-mapping tool.

| Zone | Color | Question | When to Use |
|------|-------|----------|-------------|
| **Philosophy** | Red | "Why should this exist?" | Theories, frameworks, principles - the "why" |
| **Utility** | Green | "What function does it serve?" | Tools, infrastructure, systems - the "how" |
| **Value** | Gray | "How does it compare?" | Core goals, priorities - what matters most |
| **Marketing** | Blue | "Why does it appeal?" | Public-facing, sharing - the appeal |
| **PUVM-idea** | Purple | "What do all the questions combine into, as a single thing?" | Life, family, health - separate concerns |

### What is PUVM?

PUVM (Philosophy, Utility, Value, Marketing) is a framework for evaluating ideas, products, or actions. The "Marketing" zone isn't just external promotion - it's the *inherent appeal* that makes something desirable.

If you're curious, PUVM is part of a larger cognitive system including SPCR (Story, Puzzle, Content, Result). But **you don't need any of this to use the tool effectively** - zones just provide color-coding if you find it useful.

## Edge Types

| Type | Visual | Meaning |
|------|--------|---------|
| Parent-Child | Solid arrow | Hierarchical ownership |
| Cosubstantial | Thick line | Peer relationship |
| Weak | Dashed | Loose association |
| Dependency | Dotted arrow | A requires B |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Escape | Deselect node/edge |

## Integrations Roadmap

BigThink MindMap is designed as a flexible visualization layer that connects to other tools:

| Integration | Status | Description |
|-------------|--------|-------------|
| **Standalone PWA** | Complete | Works offline, stores data locally |
| **Obsidian** | Planned | Double-click nodes to create/open markdown files |
| **Todoist** | Planned | Sync actionable items as tasks |
| **Todoist Import** | Planned | Generate graph from existing Todoist projects |

### Flexible Workflows

Nodes can exist in multiple states - you choose the flow:

- `visualization` alone - Brainstorming, not ready to commit
- `visualization -> obsidian` - Document without task tracking
- `visualization -> todoist` - Quick task capture without docs
- `visualization -> obsidian -> todoist` - Full flow: concept to doc to task
- `visualization -> todoist -> obsidian` - Task first, document later
- `todoist -> visualization` - Import existing projects to visualize

## Testing

### E2E Tests with Playwright

BigThink MindMap uses Playwright for cross-browser E2E testing.

```bash
# Run all tests on Chrome, Firefox, and Edge
npm run test:e2e

# Run on specific browser
npx playwright test --project=chromium

# Interactive UI mode (great for debugging)
npm run test:e2e:ui

# Debug mode with step-through
npm run test:e2e:debug

# Run with visible browser
npm run test:e2e:headed
```

**Test Coverage:**
- Smoke tests (app loads, toolbar, data loading)
- Interaction tests (node selection, dragging, zoom, property panel)
- Visual baseline screenshots for regression tracking

**Note:** Due to D3.js event handling limitations with automated testing, double-click canvas tests are skipped. Node clicks work via a hybrid `{ force: true }` + JavaScript dispatchEvent approach.

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **D3.js** - Graph visualization
- **Graphology** - Graph data structure and algorithms ([docs](docs/graph-algorithms.md))
- **Zustand** - State management with localStorage persistence
- **Vite** - Build tool with PWA plugin
- **Tailwind CSS** - Styling
- **Playwright** - E2E testing across Chrome, Firefox, Edge

## Roadmap

See **[ROADMAP.md](ROADMAP.md)** for detailed development phases and vision.

**Quick Status:**
- [x] Basic graph rendering with D3.js
- [x] Zoom and pan navigation
- [x] Node CRUD operations
- [x] Zone coloring (optional)
- [x] Drag-and-drop positioning
- [x] Property panel editing
- [x] Double-click to create nodes
- [x] Export/Import JSON
- [x] Test data loader
- [ ] **Node spacing fixes** (v0.2.x - in progress)
- [ ] Edge creation UI (v0.6.x)
- [ ] Undo/Redo (v0.8.x)
- [ ] Fog of War view mode (v0.24.x)
- [ ] Obsidian vault integration
- [ ] Todoist integration

Track progress: [Milestones](https://github.com/djdarcy/bigthink-mindmap/milestones) | [Project Board](https://github.com/users/djdarcy/projects/12)

## What's New

### v0.2.0 (Latest)

- **Playwright E2E Testing** - Cross-browser automated testing
  - 23 tests across Chrome, Firefox, and Edge
  - Visual baseline screenshots for regression tracking
  - D3.js click workarounds for reliable SVG interaction
  - See [docs/e2e-testing.md](docs/e2e-testing.md) for developer guide
- **Graph Algorithm API** - Integrated Graphology for efficient graph operations
  - Traversal, cycle detection, connected components, topological sort
  - See [docs/graph-algorithms.md](docs/graph-algorithms.md) for developer usage
- **Private/public test data toggle** - Dev mode toolbar button to switch between public and private test datasets
- **Automatic version tracking** - Version info auto-updated on each commit via `scripts/update-version.py`
- Renamed project from "PUVM Graph" to "BigThink MindMap"

### v0.1.0 (Initial Release)

- Core graph visualization with D3.js
- PUVM zone support with color coding
- Multiple edge types (parent-child, peer, weak, dependency)
- Property panel for node/edge editing
- Import/Export JSON format
- PWA support for offline use
- View snapshots for saving layouts

## Contributing

Contributions are welcome! Feel free to submit a pull request.

Like the project?

[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://www.buymeacoffee.com/djdarcy)

## Acknowledgments

- [D3.js](https://d3js.org/) - Powerful visualization library
- [Zustand](https://github.com/pmndrs/zustand) - Simple state management
- [Vite PWA](https://vite-pwa-org.netlify.app/) - PWA plugin for Vite
- The PUVM framework from the Zero_AG cognitive system

## License

BigThink MindMap, Copyright (C) 2025 Dustin Darcy

This program is free software: you can redistribute it and/or modify it under the terms of the [GNU General Public License](LICENSE) as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see http://www.gnu.org/licenses/.
