# Graph Algorithms API

BigThink MindMap uses [Graphology](https://graphology.github.io/) as an underlying graph data structure for efficient graph algorithms. This document explains the architecture and how to use the API.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ZUSTAND STORE (Source of Truth)             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                  │
│  │   nodes[]   │  │   edges[]   │  │  _version   │ ← increments on  │
│  └─────────────┘  └─────────────┘  └─────────────┘   every mutation │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ (sync on-demand when algorithm called)
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      GraphAlgorithmAPI                              │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  ensureSync() - rebuilds Graphology if version mismatch      │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                              │                                       │
│                              ▼                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Graphology Instance (read-only, rebuilt on sync)            │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### Design Principles

1. **Zustand is always the source of truth** - Graphology is derived, read-only state
2. **Version-based staleness detection** - Mutations increment `_version`; API checks before each operation
3. **Sync-on-demand** - Only rebuilds when an algorithm is actually called AND state changed
4. **Full rebuild, not incremental** - Avoids subtle bugs from partial updates
5. **No algorithm modifies state** - All operations are read-only queries

## Usage

### Basic Usage in React Components

```typescript
import { useGraphAlgorithms } from '@/hooks/useGraphAlgorithms';

function MyComponent() {
  const { getDescendants, wouldCreateCycle } = useGraphAlgorithms();

  // Get all descendants of a node
  const allChildren = getDescendants(nodeId);

  // Check if adding an edge would create a cycle
  const willCycle = wouldCreateCycle(fromNodeId, toNodeId);
}
```

### Available Methods

#### Traversal

| Method | Returns | Description |
|--------|---------|-------------|
| `getChildren(nodeId)` | `string[]` | Direct children (one level down) |
| `getParents(nodeId)` | `string[]` | Direct parents (one level up) |
| `getDescendants(nodeId)` | `string[]` | All descendants (children, grandchildren, etc.) |
| `getAncestors(nodeId)` | `string[]` | All ancestors (parents, grandparents, etc.) |
| `getReachableNodes(nodeId)` | `string[]` | All nodes reachable via BFS |

#### Cycle Detection

| Method | Returns | Description |
|--------|---------|-------------|
| `wouldCreateCycle(from, to)` | `boolean` | True if adding edge would create a cycle |
| `hasCycles()` | `boolean` | True if graph currently has any cycles |
| `findCycles()` | `string[][]` | Array of all cycles (each cycle is array of node IDs) |

#### Connected Components

| Method | Returns | Description |
|--------|---------|-------------|
| `getConnectedComponents()` | `string[][]` | All connected components |
| `getComponentContaining(nodeId)` | `string[]` | The component containing this node |
| `areConnected(nodeA, nodeB)` | `boolean` | True if nodes are in same component |

#### Topological Operations

| Method | Returns | Description |
|--------|---------|-------------|
| `getTopologicalOrder()` | `string[] \| null` | Ordered nodes for scheduling; null if cycles exist |
| `getRootNodes()` | `string[]` | Nodes with no incoming edges |
| `getLeafNodes()` | `string[]` | Nodes with no outgoing edges |
| `getNodeDepth(nodeId)` | `number` | Distance from nearest root (-1 if not found) |

#### Diagnostics

| Method | Returns | Description |
|--------|---------|-------------|
| `isInSync()` | `boolean` | True if Graphology matches current Zustand version |
| `getStats()` | `object` | Node count, edge count, synced version |
| `forceSync()` | `void` | Force immediate rebuild (useful for testing) |

## Use Cases

### Validating Dependency Edges

When creating a dependency edge (A depends on B), check for cycles:

```typescript
const { wouldCreateCycle } = useGraphAlgorithms();

function handleCreateDependency(fromId: string, toId: string) {
  if (wouldCreateCycle(fromId, toId)) {
    alert('Cannot create dependency: would create a circular dependency');
    return;
  }
  // Safe to create the edge
  addEdge({ fromNode: fromId, toNode: toId, relation: 'dependency' });
}
```

### Moving a Node with Its Children

When implementing group move (parent + all descendants):

```typescript
const { getDescendants } = useGraphAlgorithms();

function handleGroupMove(nodeId: string, deltaX: number, deltaY: number) {
  const descendants = getDescendants(nodeId);
  const nodesToMove = [nodeId, ...descendants];

  nodesToMove.forEach(id => {
    updateNodePosition(id, (x, y) => ({ x: x + deltaX, y: y + deltaY }));
  });
}
```

### Finding Isolated Subgraphs

Identify disconnected parts of the graph:

```typescript
const { getConnectedComponents } = useGraphAlgorithms();

function analyzeGraph() {
  const components = getConnectedComponents();

  if (components.length > 1) {
    console.log(`Graph has ${components.length} disconnected subgraphs`);
    components.forEach((component, i) => {
      console.log(`  Subgraph ${i + 1}: ${component.length} nodes`);
    });
  }
}
```

### Task Scheduling Order

Get nodes in dependency order (for task execution):

```typescript
const { getTopologicalOrder } = useGraphAlgorithms();

function getExecutionOrder() {
  const order = getTopologicalOrder();

  if (order === null) {
    console.error('Cannot determine order: graph has cycles');
    return null;
  }

  return order; // Execute tasks in this order
}
```

## Performance Characteristics

| Operation | Complexity | Notes |
|-----------|------------|-------|
| Sync (rebuild) | O(n + m) | n = nodes, m = edges |
| `getChildren` / `getParents` | O(1) | Direct neighbor lookup |
| `getDescendants` / `getAncestors` | O(n + m) | Full traversal |
| `wouldCreateCycle` | O(n + m) | DFS from target node |
| `getConnectedComponents` | O(n + m) | Union-find algorithm |
| `getTopologicalOrder` | O(n + m) | Kahn's algorithm |

The sync operation only runs when:
1. An algorithm method is called, AND
2. The store's `_version` differs from the last synced version

Multiple algorithm calls without intervening mutations share the same sync.

## Testing

The API has 43 unit tests covering:
- Sync mechanism correctness
- All traversal algorithms
- Cycle detection edge cases
- Connected component identification
- Topological ordering

Run tests with:
```bash
npm test
```

## Graphology Packages Used

| Package | Purpose |
|---------|---------|
| `graphology` | Core graph data structure |
| `graphology-types` | TypeScript declarations |
| `graphology-traversal` | BFS/DFS algorithms |
| `graphology-components` | Connected component detection |
| `graphology-shortest-path` | Path finding (available for future use) |
| `graphology-dag` | DAG utilities (available for future use) |

## Related Files

- `src/services/GraphAlgorithmAPI.ts` - Core implementation
- `src/hooks/useGraphAlgorithms.ts` - React hook wrapper
- `src/stores/graphStore.ts` - Zustand store with `_version` tracking
- `tests/unit/GraphAlgorithmAPI.test.ts` - Unit tests
