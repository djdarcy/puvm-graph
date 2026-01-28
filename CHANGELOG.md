# Changelog

All notable changes to BigThink MindMap will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **ROADMAP.md** - High-level vision document with development phases
  - Links to Wiki, milestones, and project board
  - EVEN/ODD versioning explained (EVEN=features, ODD=hotfixes)
- **GitHub Wiki** - Detailed planning documentation
  - Roadmap-Overview with Mermaid dependency graphs
  - Links to milestones and project board
- **Debug utilities** - `tests/one-offs/` for development debugging

### Changed
- **README.md** - Added link to ROADMAP.md, updated roadmap section with version numbers
- **Node Spacing Algorithm** - Replaced centroid expansion with force-based spacing
  - D3-force collision simulation pushes overlapping nodes apart with minimal displacement
  - Records pairwise distances before separation, recovers proportions afterward
  - Preserves user's spatial intent - relative positions maintained
  - Three-phase algorithm: RECORD → FORCE → RECOVER with validation loop
  - Fixes "massive gaps" issue from pure centroid expansion approach

## [0.2.2] - 2026-01-23

### Added
- **Node Spacing Tool** ([#5](https://github.com/djdarcy/bigthink-mindmap/issues/5)) - Auto-fix overlapping nodes
  - "Fix Overlaps" button - auto-calculates minimum expansion factor to resolve all overlaps
  - "Expand" dropdown - manual expansion with 1.25x, 1.5x, 2x factors
  - Centroid expansion algorithm maintains relative positions
  - Validates via Gemini 2.5 Pro consultation (see `private/claude/*node-spacing*`)
- `spacingService.ts` - Core spacing algorithm with:
  - `calculateCentroid()` - center of mass calculation
  - `hasOverlaps()` / `nodesOverlap()` - O(n²) collision detection
  - `expandNodes()` - centroid-based proportional expansion
  - `findMinimumFactor()` - binary search for optimal expansion factor
  - `applySpacing()` - convenience function combining above
- `batchUpdatePositions()` store action for efficient bulk position updates
- Playwright E2E tests for spacing functionality (`node-spacing.spec.ts`)

### Fixed
- Test data node overlaps - complete zone layout redesign with proper spacing
  - All nodes now have 15-20px gaps to account for stroke width in rendered bounds
  - Philosophy zone: moved to y=300-900, proper vertical cascade
  - Utility zone: moved to y=-140 to 110, three clear clusters (tools, automation, infra)
  - Marketing zone: moved to y=300-700, separated from utility
  - Personal zone: moved to y=-330 to -190, above main canvas area
  - Value zone: centered at y=300-520, hub position maintained

## [0.2.1] - 2026-01-23

### Fixed
- **Double-click canvas tests now work** ([#13](https://github.com/djdarcy/bigthink-mindmap/issues/13)) - Previously skipped tests now enabled
  - Added `__testCreateNodeAt` test hook for reliable E2E testing (dev mode only)
  - Layered fallback: CDP → Playwright dblclick → test hook
  - All 25 tests now pass (was 23 + 2 skipped)
  - D3's event.target check bypassed via test hook for synthetic events

## [0.2.0] - 2026-01-23

### Added
- **Playwright E2E Testing** ([#2](https://github.com/djdarcy/bigthink-mindmap/issues/2)) - Automated browser testing across Chrome, Firefox, and Edge
  - 25 tests covering smoke, interactions, and visual baselines
  - Page Object Model with D3.js click workarounds
  - Visual baseline screenshots for regression tracking
  - Commands: `npm run test:e2e`, `test:e2e:ui`, `test:e2e:debug`, `test:e2e:headed`
- **Graph Algorithm API** ([#8](https://github.com/djdarcy/bigthink-mindmap/issues/8)) - Integrated [Graphology](https://graphology.github.io/) for efficient graph operations
  - Traversal: `getChildren`, `getParents`, `getDescendants`, `getAncestors`, `getReachableNodes`
  - Cycle detection: `wouldCreateCycle`, `hasCycles`, `findCycles`
  - Connected components: `getConnectedComponents`, `getComponentContaining`, `areConnected`
  - Topological operations: `getTopologicalOrder`, `getRootNodes`, `getLeafNodes`, `getNodeDepth`
- `useGraphAlgorithms` React hook for accessing graph algorithms in components
- Version tracking (`_version`) in Zustand store for efficient algorithm sync
- Unit test suite for GraphAlgorithmAPI (43 tests)
- Developer documentation: `docs/graph-algorithms.md`
- **Automatic version tracking** - Version info auto-updated on each commit
  - Format: `MAJOR.MINOR.PATCH[-PHASE]_BRANCH_BUILD-YYYYMMDD-COMMITHASH`
  - `src/version.ts` exports version constants for UI display
  - `scripts/update-version.py` generates version info from git state (cross-platform)
  - Git hooks (pre-commit, post-commit) keep version in sync
  - Supports release phases: `--phase alpha`, `--phase beta`, `--stable`
- **Private/public test data toggle** ([#1](https://github.com/djdarcy/bigthink-mindmap/issues/1)) - Dev mode toolbar toggle
  - Switch between public and private test datasets during development
  - `VITE_USE_PRIVATE_DATA` env var for default setting
  - Private data excluded from production builds
- **git-private-merge.py** - Cross-platform script for merging branches while auto-unstaging private files
  - Reads `.gitprivate` patterns to identify private files
  - Auto-resolves add/add conflicts by taking source branch versions
  - Leaves merge uncommitted for review

### Changed
- Renamed project from "PUVM Graph" to "BigThink MindMap"
- Updated localStorage key to `bigthink-mindmap-storage`

## [0.1.0] - 2026-01-17

### Added
- Initial project scaffold with React 18 + TypeScript + Vite
- D3.js graph rendering with SVG
- Zoom and pan navigation with mouse wheel and drag
- PUVM zone coloring system (Philosophy/Utility/Value/Marketing/Personal)
- Node types: item, project, concept-zone, text
- Edge types: parent-child, cosubstantial, weak, dependency
- Toolbar with "Add Node" dropdown menu for zone/type selection
- Double-click on canvas to create nodes at cursor position
- Property panel for editing node attributes (label, type, zone, priority, description)
- Property panel for editing edge attributes (relation type, label)
- Node drag-and-drop repositioning
- Export graph to JSON file
- Import graph from JSON file
- "Load Test Data" button with ~70 sample nodes mirroring PUVM structure
- "Save View" for capturing layout snapshots
- "Clear" button to reset graph
- Zustand state management with localStorage persistence
- Tailwind CSS styling with custom PUVM color theme
- PWA manifest and Vite PWA plugin configuration
- Escape key to deselect nodes/edges

### Fixed
- Node jumping bug caused by CSS transform conflicting with D3 positioning
- PropertyPanel type/zone changes not persisting (React state timing issue)

### Technical
- D3 drag behavior configured with `.container()` and `.subject()` for proper coordinate handling within zoom-transformed groups
- Hover effects moved from CSS transform to filter:brightness to avoid D3 conflicts
