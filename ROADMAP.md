# BigThink MindMap Roadmap

> A living document describing where we're going and why.

## Vision

BigThink MindMap is a visual thinking tool for organizing ideas from the top down. Unlike traditional mind maps that force tree structures, BigThink supports arbitrary connections—because real ideas have multiple parents, dependencies, and loose associations.

Our goal is to build a **visualization layer** that connects to your existing tools: Obsidian for documentation, Todoist for tasks. Think big first, drill down later.

## Current Status: v0.2.x

We're currently in the early stages, focusing on core graph editing functionality:
- [x] Basic graph rendering with D3.js
- [x] Node creation and editing
- [x] Import/Export
- [x] Playwright E2E testing
- [ ] **Node spacing fixes** (in progress)
- [ ] Edge creation UI
- [ ] Undo/Redo

See [GitHub Releases](https://github.com/djdarcy/bigthink-mindmap/releases) for version history.

## Development Phases

We follow an **EVEN/ODD versioning system**: EVEN minor versions (0.2, 0.4, 0.6...) introduce features, ODD versions are reserved for hotfixes.

### 🎯 Active Roadmap (v0.2.x - v0.14.x)
Current focus on core editing functionality:
- **v0.2.x** - Node spacing and layout fixes
- **v0.4.x** - Developer infrastructure (testing, private data organization)
- **v0.6.x** - Edge creation and interaction UX
- **v0.8.x** - Undo/Redo system
- **v0.10.x** - Line/Edge visual updates
- **v0.12.x** - Group move selection
- **v0.14.x** - File picker integration

### 🏗️ Foundation (v0.16.x - v0.20.x)
Infrastructure for extensibility:
- **v0.16.x** - Configurable keybindings (Vim-style input system)
- **v0.18.x** - User settings/preferences
- **v0.20.x** - Store organization and cleanup

### 👁️ Visualization (v0.22.x - v0.30.x)
Advanced viewing modes:
- **v0.22.x** - Panel system (split views)
- **v0.24.x** - Fog of War (depth-limited exploration)
- **v0.26.x** - Lineage View (hierarchy visualization)
- **v0.28.x** - Menu bar
- **v0.30.x** - View modes (search focus, heatmaps, zone highlighting)

### ✨ Polish (v0.32.x+)
Refinement and documentation:
- Mobile/responsive alternatives
- Screenshot and demo content
- Integration documentation

## Detailed Planning

For detailed dependency graphs, feature specifications, and design decisions, see the [Wiki](https://github.com/djdarcy/bigthink-mindmap/wiki).

## Milestones

Track granular progress on [GitHub Milestones](https://github.com/djdarcy/bigthink-mindmap/milestones).

## Project Board

See current work status on the [Project Board](https://github.com/users/djdarcy/projects/12).

## Contributing

Interested in contributing? Check out:
- [Good First Issues](https://github.com/djdarcy/bigthink-mindmap/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
- [Project Board](https://github.com/users/djdarcy/projects/12) for what's in progress
- [Wiki](https://github.com/djdarcy/bigthink-mindmap/wiki) for technical details

---

*Last updated: 2026-01-24*
