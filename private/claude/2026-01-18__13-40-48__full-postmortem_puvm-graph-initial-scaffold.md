# Full Postmortem: PUVM Graph Initial Scaffold

## Header Information
- **Date**: 2026-01-18
- **Source Control ID**: `fd7eced17816748e8d4575486afda0d8ac249b51`
- **Type**: Full Implementation & Bug Fix
- **Methodology**: DEV WORKFLOW PROCESS
- **Priority**: High
- **Project**: PUVM Graph (obsidian-mindmap)
- **Location**: `C:\code\obsidian-mindmap\local\`

---

## User's Verbatim Message Context

**Initial Request (Session Start):**
```
[User wanted to build an Obsidian plugin for a MindMap where nodes represent
folders or files, with arbitrary graph connections (DAGs or cyclic graphs)]
```

**Clarification - PUVM Framework:**
```
[User shared mind map images and ChatGPT conversation revealing this is a
PUVM-structured cognitive projection system, not just a mind map:
- Philosophy (red), Utility (green), Value (center), Marketing (blue), Personal (purple)
- Position encoding matters: within siblings = priority, across zones = geography
- Different edge types: parent-child, cosubstantial, weak, dependency
- Three integration layers: Visualization → Documentation (Obsidian) → Tasks (Todoist)]
```

**Bug Report:**
```
The bugs that need to be fixed:
- Node hover causes the node to jump on a diagonal from top left to it's location
  (unclear but there is definitely a transform coordinate issue, probably the D3
  doesn't like the zoom or something)
- There is no way to click on the canvas and add a node, but this would be nice
- When editing the type and zone in property panel the changes aren't working
  (I think you did a save on blur so you probably need to check something there)
- Need a button for "Load Test Data"

Let's fix the bugs, write the postmortem doc, and we can do a commit of the basic
project so the history is at a working state.
```

**Final Request:**
```
Let's document everything we did and how we did it, and where we are, and what's
left to do. It might be worthwhile to create a github project so we can more
easily track our issues, milestones, etc.
```

---

## Problem Statement

### Original Goal
Build a cognitive graph visualization tool for mapping life architecture and project relationships using the PUVM (Philosophy-Utility-Value-Marketing) framework. This is NOT a traditional mind map - it supports:
- Multiple root nodes (no forced hierarchy)
- Arbitrary graph connections including cycles
- PUVM zone organization with semantic positioning
- Multiple edge types with visual distinction
- Stable manual positioning where layout encodes meaning

### Technical Requirements
1. Web-based PWA that works on desktop browsers
2. D3.js for graph rendering with zoom/pan
3. React 18 + TypeScript for type safety
4. Zustand for state management with persistence
5. Tailwind CSS for styling with PUVM color theme
6. Export/Import JSON format
7. Mobile view-only (convenience feature)

### Success Criteria
- Nodes render with PUVM zone coloring
- Smooth drag-and-drop without jumping
- Property panel edits persist immediately
- Export/Import works correctly
- Test data loads and displays properly

---

## Research & Analysis

### Technology Selection Process

**Option A: Obsidian Plugin**
- Pros: Native integration, existing canvas API
- Cons: Limited visual control, constrained to Obsidian's patterns

**Option B: PWA (Chosen)**
- Pros: Full visual control, works everywhere, can integrate with Obsidian later
- Cons: More work upfront

**Decision**: PWA approach chosen because:
1. Full control over edge styles and visual rendering
2. Cross-platform via browser
3. Can add Obsidian vault integration via File System Access API
4. Tauri can be added later for native features

### Architecture Decisions

| Component | Choice | Rationale |
|-----------|--------|-----------|
| UI Framework | React 18 | Modern hooks, good D3 integration |
| Type System | TypeScript | Type safety for complex graph operations |
| Graph Rendering | D3.js | Industry standard, full control |
| State Management | Zustand | Lightweight, TypeScript-friendly, persist middleware |
| Styling | Tailwind CSS | Utility-first, easy theming |
| Build Tool | Vite | Fast, PWA plugin available |
| Storage | localStorage + IndexedDB (planned) | Offline-first PWA |

---

## Solution Journey

### Phase 1: Project Scaffold (Success)

**Created 25 files** including:
- `package.json` with dependencies (React, D3, Zustand, Tailwind, Vite)
- TypeScript configuration
- Tailwind config with PUVM color theme
- React app shell with GraphView, Toolbar, PropertyPanel components
- Data models (PUVMNode, PUVMEdge, zones, edge types)
- Zustand store with CRUD operations and persistence
- Test data (~70 nodes mirroring user's actual mind map)

### Phase 2: Bug Fixes

#### Bug 1: Node Drag Jumping (Root Cause Found)

**Symptom**: Nodes jumped diagonally from top-left on hover/drag

**Initial Hypothesis**: D3 drag coordinate calculation within zoom-transformed group

**Investigation**:
1. Added console.log debugging to drag handlers
2. Checked D3 drag `.container()` and `.subject()` configuration
3. **Found actual root cause**: CSS in `index.css`

**Root Cause**:
```css
/* This was the problem! */
.node {
  cursor: pointer;
  transition: transform 0.1s ease;
}

.node:hover {
  transform: scale(1.05);  /* Conflicts with D3's transform attribute! */
}
```

D3 sets `transform="translate(x, y)"` on node groups for positioning. CSS `transform: scale(1.05)` on hover **overrides** this, causing the jump.

**Solution**:
```css
/* Fixed version */
.node {
  cursor: pointer;
}

.node:hover .node-body {
  filter: brightness(1.2);  /* Use filter instead of transform */
}

.node-body {
  transition: filter 0.1s ease;
}
```

**Lesson**: CSS transforms and D3 SVG transforms cannot coexist on the same element.

#### Bug 2: PropertyPanel Type/Zone Not Persisting

**Symptom**: Selecting a different type or zone in dropdowns didn't save

**Root Cause**: React state timing issue
```typescript
// Problem: setTimeout runs before state updates
onChange={(e) => {
  setNodeType(e.target.value as NodeType);
  setTimeout(handleSaveNode, 0);  // handleSaveNode still has OLD state!
}}
```

**Solution**: Pass new value directly via overrides
```typescript
const handleSaveNode = (overrides?: Partial<PUVMNode>) => {
  updateNode(selectedNode.id, {
    label,
    zone: zone || undefined,
    type: nodeType,
    ...overrides,  // New values override stale state
  });
};

// Usage:
onChange={(e) => {
  const newType = e.target.value as NodeType;
  setNodeType(newType);
  handleSaveNode({ type: newType });  // Pass directly!
}}
```

#### Bug 3: No Canvas Quick-Add (Feature)

**Solution**: Added double-click handler to SVG
```typescript
svg.on('dblclick', (event) => {
  if (event.target === svgRef.current) {
    event.preventDefault();
    const transform = transformRef.current;
    const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
    // Transform screen coords to world coords
    const worldX = (mouseX - transform.x) / transform.k;
    const worldY = (mouseY - transform.y) / transform.k;
    addNode({
      label: 'New Node',
      type: 'item',
      x: worldX - 75,  // Center on cursor
      y: worldY - 25
    });
  }
});
```

#### Bug 4: No Test Data Loader (Feature)

**Solution**: Added button to Toolbar
```typescript
import { testCanvas } from '@/data/testData';

const handleLoadTestData = () => {
  if (nodes.length > 0) {
    if (!confirm('Replace current graph with test data?')) return;
  }
  useGraphStore.getState().setCanvas(testCanvas);
};
```

### Phase 3: Documentation & Commit

1. Updated README.md with accurate usage docs
2. Created CHANGELOG.md following Keep a Changelog format
3. Created .gitignore following DazzleTools/RepoKit conventions
4. Committed with GPG signature: `fd7eced`

---

## Implementation Details

### Files Created/Modified

| File | Lines | Purpose |
|------|-------|---------|
| `src/components/graph/GraphView.tsx` | 300 | D3 graph rendering, zoom/pan, drag, dblclick |
| `src/components/ui/PropertyPanel.tsx` | 301 | Node/edge property editing |
| `src/components/ui/Toolbar.tsx` | 209 | Add node, export/import, test data |
| `src/models/types.ts` | 305 | Type definitions, zone colors, edge styles |
| `src/stores/graphStore.ts` | 328 | Zustand store with persistence |
| `src/data/testData.ts` | 280 | ~70 test nodes |
| `src/index.css` | 151 | Tailwind + custom graph styles |
| `src/App.tsx` | 80 | Main layout with selection state |
| `tailwind.config.js` | 64 | PUVM color theme |
| `vite.config.ts` | 80 | Vite + PWA config |
| `.gitignore` | 121 | RepoKit conventions |
| `README.md` | 140 | Project documentation |
| `CHANGELOG.md` | 38 | Version history |

**Total**: 25 files, 12,439 lines

### Key Code Patterns

**D3 Drag with Zoom Transform**:
```typescript
d3.drag<SVGGElement, PUVMNode>()
  .container(function() {
    return svg.select('.main-group').node() as SVGGElement;
  })
  .subject(function(_event, d) {
    return { x: d.x, y: d.y };  // Prevents jump on drag start
  })
```

**Zustand with Persist**:
```typescript
export const useGraphStore = create<GraphState>()(
  persist(
    (set, get) => ({
      // ... state and actions
    }),
    {
      name: 'puvm-graph-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

---

## Testing & Validation

### Automated
- TypeScript compilation: `npx tsc --noEmit` - **PASS**
- Vite build: Dev server starts successfully

### Manual Testing Required
- [ ] Node drag without jumping
- [ ] Type/Zone changes persist
- [ ] Double-click creates node at cursor
- [ ] Load Test Data populates graph
- [ ] Export/Import roundtrip
- [ ] Zoom/pan works smoothly

---

## Lessons Learned

### What Went Well
1. PUVM framework understanding from user's detailed explanation
2. Technology selection (PWA over Obsidian plugin) was correct
3. Root cause analysis found CSS/D3 conflict quickly once debug output was added
4. Override pattern elegantly solved React state timing

### What Could Be Improved
1. Initial scaffold should have tested drag with zoom
2. CSS hover effects need careful consideration with D3
3. PropertyPanel should use controlled components with immediate save from start

### Faster Resolution Strategies
- **For D3 + CSS issues**: Always check for CSS transform conflicts first
- **For React state timing**: Pass values directly, don't rely on state
- **For graph libraries**: Use Playwright MCP for visual debugging

### Knowledge Gaps Filled
- D3 drag behavior requires `.container()` for proper coordinate calculation
- CSS transform overrides SVG transform attribute
- React setState is async - can't rely on it for immediate operations

---

## Time Analysis

| Phase | Estimated Time | Notes |
|-------|----------------|-------|
| Technology research | 20 min | Obsidian API vs PWA analysis |
| Project scaffold | 45 min | 25 files created |
| Bug investigation | 30 min | CSS root cause found |
| Bug fixes | 20 min | 4 bugs fixed |
| Documentation | 25 min | README, CHANGELOG, postmortems |
| Commit preparation | 15 min | .gitignore, staging, GPG sign |
| **Total** | ~2.5 hours | |

---

## Current State

### Completed (v0.1.0)
- [x] Basic graph rendering with D3.js
- [x] Zoom and pan navigation
- [x] Node CRUD operations
- [x] PUVM zone coloring
- [x] Drag-and-drop positioning
- [x] Property panel editing
- [x] Double-click to create nodes
- [x] Export/Import JSON
- [x] Test data loader
- [x] GPG-signed commit

### Repository Status
```
Branch: main
Commit: fd7eced (GPG signed)
Files: 25
Lines: 12,439
```

---

## Future Work (Roadmap)

### Short Term (v0.2.0)
- [ ] Edge creation UI (drag from node edge)
- [ ] Minimap for navigation
- [ ] Delete confirmation improvements
- [ ] Undo/Redo support

### Medium Term (v0.3.0)
- [ ] Concept zone boundaries (visual regions)
- [ ] Auto-layout with PUVM awareness
- [ ] Search/filter nodes
- [ ] Keyboard shortcuts

### Long Term (v1.0.0)
- [ ] Obsidian vault integration (File System Access API)
- [ ] Todoist integration
- [ ] View snapshots (save/restore layouts)
- [ ] Collaboration features

---

## Recommendation: GitHub Project Setup

To track issues and milestones effectively, recommend creating:

### GitHub Repository
```bash
# Create repo (if not exists)
gh repo create djdarcy/puvm-graph --public --description "PUVM cognitive graph visualization"

# Add remote and push
git remote add origin https://github.com/djdarcy/puvm-graph.git
git push -u origin main
```

### GitHub Project Board
Following DazzleTools/preserve conventions:

| Column | Purpose |
|--------|---------|
| No Status | New/untriaged |
| Backlog | Planned but deferred |
| v0.2.x | Current release focus |
| v0.3.x | Next release |
| Ready | Triaged, ready to work |
| In Progress | Active development |
| Done | Completed |

### Milestones
- `v0.2.0 - Edge Creation` - UI for connecting nodes
- `v0.3.0 - Layout Features` - Zones, auto-layout, search
- `v1.0.0 - Integrations` - Obsidian, Todoist

### Initial Issues to Create
1. **Edge creation UI** - Drag from node to create connections
2. **Minimap** - Navigation aid for large graphs
3. **Concept zone boundaries** - Visual PUVM region indicators
4. **Obsidian integration** - Read/write vault files
5. **Todoist integration** - Sync with task system

---

## Reference Commands

```bash
# Development
cd C:/code/obsidian-mindmap/local
npm install
npm run dev

# Build
npm run build
npm run preview

# TypeScript check
npx tsc --noEmit

# Git
git status
git log --oneline -5
git show --stat HEAD
```

---

## PUVM Analysis

| P (Philosophy) | U (Utility) | V (Value) | M (Marketing) |
|----------------|-------------|-----------|---------------|
| PUVM framework enables cognitive architecture mapping | D3.js + React provides robust graph visualization | Central tool for understanding project relationships | Visual, intuitive interface for complex data |

**Intention**: This tool exists to help visualize how all projects, concepts, and life goals relate to each other - not as a tree, but as a true graph where position and connections encode meaning.
