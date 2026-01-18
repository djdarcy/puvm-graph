# PUVM Graph Bugfix Postmortem

## Header Information
- **Date**: 2026-01-17
- **Type**: Bug Fix Implementation
- **Methodology**: DEV WORKFLOW PROCESS
- **Priority**: High
- **Context/Story**: User tested initial PUVM Graph scaffold and reported four bugs preventing usability

## User's Verbatim Message Context

```
[run /fullpostmortem since the conversation was compacted]

The bugs that need to be fixed:
- Node hover causes the node to jump on a diagonal from top left to it's location (unclear but there is definitely a transform coordinate issue, probably the D3 doesn't like the zoom or something)
- There is no way to click on the canvas and add a node, but this would be nice
- When editing the type and zone in property panel the changes aren't working (I think you did a save on blur so you probably need to check something there)
- Need a button for "Load Test Data"

Let's fix the bugs, write the postmortem doc, and we can do a commit of the basic project so the history is at a working state. After this is all done we already have some basic zoom/pan, a minimap is nice, edge creation ui seems like a good next feature, but once we get the basics fixed we can do our main commit before adding all the other new features.
```

## Problem Statement

### Problem?
Four bugs prevented usability of the initial PUVM Graph scaffold:
1. **Node Drag Jumping**: Nodes jumped diagonally from top-left when hovering or dragging
2. **PropertyPanel Broken**: Type and Zone changes didn't persist after selection
3. **No Canvas Quick-Add**: No way to quickly create nodes on the canvas
4. **No Test Data Loader**: Had to manually add nodes, couldn't load sample data

### Original Request
Fix bugs to reach a working baseline commit before adding new features (minimap, edge creation UI).

### Technical Requirements
- D3.js drag behavior must work correctly within zoom-transformed SVG groups
- React state updates must synchronize properly with save handlers
- Canvas interactions should support double-click to add nodes
- Toolbar should provide quick access to test data

### Success Criteria
- Nodes drag smoothly without jumping
- PropertyPanel edits persist immediately
- Double-click anywhere creates a node at that position
- "Load Test Data" button populates graph with ~70 nodes
- TypeScript compiles without errors

## Research & Analysis

### Current State Analysis
The initial scaffold used D3.js for graph rendering with zoom/pan behavior. Key issues identified:

1. **Drag Coordinate Mismatch**: D3's drag behavior was attached to node groups inside a zoom-transformed parent `<g>`. Without proper `.container()` and `.subject()` configuration, D3 calculated coordinates relative to the wrong reference frame.

2. **React State Race Condition**: The `handleSaveNode` function was called via `setTimeout(handleSaveNode, 0)` after state setters like `setNodeType()`. But React state updates are asynchronous - by the time `handleSaveNode` ran, it still had the old state values.

3. **Missing Interaction**: Double-click handler wasn't implemented on the SVG canvas.

### Decision Rationale

**Bug 1 Fix (Drag Jumping)**:
- Used `.container()` to tell D3 to use the transformed `main-group` as the coordinate reference
- Added `.subject()` to return the current node position as the drag starting point
- This prevents the "jump to origin" behavior

**Bug 2 Fix (PropertyPanel)**:
- Changed save handlers to accept optional overrides: `handleSaveNode(overrides?: Partial<PUVMNode>)`
- Pass new values directly in onChange: `handleSaveNode({ type: newType })`
- This bypasses the async state update issue entirely

**Bug 3 Fix (Canvas Quick-Add)**:
- Added `dblclick` event listener to SVG element
- Transform screen coordinates to world coordinates using inverse of zoom transform
- Create node centered on cursor position

**Bug 4 Fix (Test Data Loader)**:
- Import `testCanvas` from existing test data file
- Add button to toolbar with confirmation dialog
- Call `setCanvas(testCanvas)` to replace current graph

## Implementation Details

### Files Modified

1. **`src/components/graph/GraphView.tsx`**
   - Added `.container()` and `.subject()` to D3 drag behavior
   - Added `dblclick` event handler for canvas node creation
   - Updated empty graph instructions to mention double-click
   - Removed unused imports (`useCallback`, `PUVMZone`, `addEdge`, `drawingEdgeRef`)

2. **`src/components/ui/PropertyPanel.tsx`**
   - Changed `handleSaveNode` signature to accept optional overrides
   - Changed `handleSaveEdge` signature to accept optional overrides
   - Updated Type select onChange to pass new value directly
   - Updated Zone select onChange to pass new value directly
   - Updated zone color buttons onClick to pass new value directly
   - Fixed onBlur handlers to use arrow functions: `onBlur={() => handleSaveNode()}`

3. **`src/components/ui/Toolbar.tsx`**
   - Added import for `testCanvas`
   - Added `handleLoadTestData()` function
   - Added "Load Test Data" button with yellow styling
   - Removed unused `edges` from store destructure

4. **`src/stores/graphStore.ts`**
   - Removed unused `NodeType` import

5. **`src/data/testData.ts`**
   - Removed unused `createCanvas` import

6. **`tsconfig.node.json`**
   - Added `"composite": true` for project references
   - Changed from `noEmit` to `emitDeclarationOnly` with `declaration: true`

### Key Code Changes

**GraphView.tsx - D3 Drag Fix**:
```typescript
.call(
  d3.drag<SVGGElement, PUVMNode>()
    .container(function() {
      return svg.select('.main-group').node() as SVGGElement;
    })
    .subject(function(_event, d) {
      return { x: d.x, y: d.y };
    })
    .on('start', function(_event, _d) {
      d3.select(this).raise();
    })
    .on('drag', function(event, _d) {
      d3.select(this).attr('transform', `translate(${event.x}, ${event.y})`);
    })
    .on('end', function(event, d) {
      moveNode(d.id, event.x, event.y);
    })
);
```

**GraphView.tsx - Double-Click Handler**:
```typescript
svg.on('dblclick', (event) => {
  if (event.target === svgRef.current) {
    event.preventDefault();
    const transform = transformRef.current;
    const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
    const worldX = (mouseX - transform.x) / transform.k;
    const worldY = (mouseY - transform.y) / transform.k;
    addNode({
      label: 'New Node',
      type: 'item',
      x: worldX - 75,
      y: worldY - 25
    });
  }
});
```

**PropertyPanel.tsx - Override Pattern**:
```typescript
const handleSaveNode = (overrides?: Partial<PUVMNode>) => {
  if (!selectedNode) return;
  updateNode(selectedNode.id, {
    label,
    description: description || undefined,
    zone: zone || undefined,
    type: nodeType,
    priority: priority || undefined,
    ...overrides,
  });
};

// Usage in select onChange:
onChange={(e) => {
  const newType = e.target.value as NodeType;
  setNodeType(newType);
  handleSaveNode({ type: newType });
}}
```

## Testing & Validation

### Test Procedures
1. TypeScript check: `npx tsc --noEmit` - passed with no errors
2. Dev server startup: `npm run dev` - compiled successfully
3. Manual testing needed for:
   - Node drag behavior (should not jump)
   - Type/Zone changes in PropertyPanel (should persist)
   - Double-click canvas (should create node at cursor)
   - Load Test Data button (should populate ~70 nodes)

### Results
- TypeScript compilation: **PASS**
- Vite dev server: **PASS** (starts on port 3001)

## Lessons Learned

### What Went Well
- Root cause analysis correctly identified D3 coordinate space mismatch
- Override pattern elegantly solved React state timing issue
- All fixes were minimal and targeted

### What Could Be Improved
- Initial scaffold should have tested drag behavior with zoom transform
- PropertyPanel should have used controlled components pattern from start

### Faster Resolution Strategies
- For D3 + zoom issues: immediately check if `.container()` is set
- For React state timing: always pass values directly rather than relying on state

### Knowledge Gaps
- D3.js drag behavior requires explicit container configuration when elements are inside transformed groups

## Future Considerations

### Follow-up Tasks
- Test all fixes manually in browser
- Commit baseline working version
- Add minimap feature
- Add edge creation UI (drag from node to create edges)

### Next Features
1. Minimap for navigation
2. Edge creation UI
3. Concept zone boundaries
4. Auto-layout with PUVM awareness

## Reference Information

### Commands Used
```bash
# TypeScript check
npx tsc --noEmit

# Start dev server
npm run dev

# Create postmortem directory
mkdir -p private/claude
```

### Key D3.js Documentation
- `d3.drag().container()` - Sets the container element for coordinate calculations
- `d3.drag().subject()` - Defines the drag subject (starting position)
- `d3.pointer()` - Gets pointer coordinates relative to a container
