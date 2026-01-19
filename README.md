# PUVM Graph

A cognitive graph visualization tool for mapping life architecture and project relationships using the PUVM (Philosophy-Utility-Value-Marketing) framework.

## Overview

PUVM Graph is a Progressive Web App (PWA) that provides a visual way to understand how all your projects, concepts, and life goals relate to each other. Unlike traditional mind maps that enforce tree structures, PUVM Graph supports:

- **Multiple root nodes** - No forced single hierarchy
- **Arbitrary graph connections** - Including cycles and bidirectional relationships
- **PUVM zone organization** - Philosophy (red), Utility (green), Value (center), Marketing (blue), Personal (purple)
- **Multiple edge types** - Parent-child, cosubstantial, weak/related, dependency
- **Stable manual positioning** - Layout encodes meaning; positions are preserved
- **View snapshots** - Save and restore different layout arrangements

## Features

- **Zone-based coloring** following the PUVM framework
- **Drag-and-drop** node positioning with zoom/pan
- **Multiple edge types** with visual distinction
- **Double-click** anywhere on canvas to create nodes
- **Property panel** for editing node/edge attributes
- **Import/Export** JSON format
- **Offline support** via PWA
- **View management** - save/load layout snapshots
- **Test data loader** - sample graph with ~70 nodes

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **D3.js** - Graph visualization
- **Zustand** - State management with localStorage persistence
- **Vite** - Build tool with PWA plugin
- **Tailwind CSS** - Styling

## Getting Started

### Prerequisites

- Node.js 18+ (or Bun)
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd puvm-graph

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
- **Double-click** anywhere on the canvas to create a node at that position
- Click **"+ Add Node"** in the toolbar to select a specific zone or type
- Click **"Load Test Data"** to populate with sample nodes

### Navigating
- **Scroll wheel** to zoom in/out
- **Click and drag** on empty canvas to pan
- **Escape** to deselect

### Editing
- **Click** a node to select it and open the property panel
- **Drag** nodes to reposition them
- Edit label, type, zone, priority, and description in the property panel

### File Operations
- **Export** - Download current graph as JSON
- **Import** - Load a JSON file
- **Save View** - Capture current layout as a named snapshot

## PUVM Framework

The tool is organized around the PUVM cognitive framework:

| Zone | Color | Purpose |
|------|-------|---------|
| **Philosophy** | Red | Foundational ideas, frameworks, proofs |
| **Utility** | Green | Tools, infrastructure, enabling systems |
| **Value** | Gray | Central goals, crossover points |
| **Marketing** | Blue | Sharing, approachability, public-facing |
| **Personal** | Purple | Personal life, separate concerns |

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

## Roadmap

- [x] Basic graph rendering with D3.js
- [x] Zoom and pan navigation
- [x] Node CRUD operations
- [x] PUVM zone coloring
- [x] Drag-and-drop positioning
- [x] Property panel editing
- [x] Double-click to create nodes
- [x] Export/Import JSON
- [x] Test data loader
- [ ] Edge creation UI
- [ ] Minimap
- [ ] Concept zone boundaries
- [ ] Auto-layout with PUVM awareness
- [ ] Obsidian vault integration
- [ ] Todoist integration

## License

GPL-3.0 - See LICENSE file for details.
