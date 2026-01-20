/**
 * GraphAlgorithmAPI Tests
 *
 * Tests for sync mechanism correctness and algorithm behavior.
 * These tests verify the critical invariants of the GraphAlgorithmAPI:
 *
 * 1. Sync only occurs when version mismatch detected
 * 2. All algorithm methods see consistent, up-to-date data
 * 3. Algorithm results are correct for various graph topologies
 */

import { describe, it, expect, beforeEach } from 'vitest';
import GraphAlgorithmAPI from '@/services/GraphAlgorithmAPI';
import { PUVMNode, PUVMEdge } from '@/models/types';

// =============================================================================
// Test Helpers
// =============================================================================

interface MockStoreState {
  nodes: PUVMNode[];
  edges: PUVMEdge[];
  _version: number;
}

function createMockNode(id: string, label?: string): PUVMNode {
  const now = Date.now();
  return {
    id,
    type: 'item',
    label: label || id,
    x: 0,
    y: 0,
    width: 150,
    height: 50,
    createdAt: now,
    updatedAt: now,
  };
}

function createMockEdge(id: string, fromNode: string, toNode: string): PUVMEdge {
  const now = Date.now();
  return {
    id,
    relation: 'parent-child',
    fromNode,
    toNode,
    createdAt: now,
    updatedAt: now,
  };
}

// =============================================================================
// Sync Mechanism Tests
// =============================================================================

describe('GraphAlgorithmAPI - Sync Mechanism', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  beforeEach(() => {
    state = {
      nodes: [],
      edges: [],
      _version: 0,
    };
    api = new GraphAlgorithmAPI(() => state);
  });

  it('should start out of sync (version -1)', () => {
    expect(api.isInSync()).toBe(false);
    expect(api.getSyncedVersion()).toBe(-1);
  });

  it('should sync when algorithm method is called', () => {
    state.nodes = [createMockNode('A')];
    state._version = 1;

    // Calling any algorithm method should trigger sync
    api.getReachableNodes('A');

    expect(api.isInSync()).toBe(true);
    expect(api.getSyncedVersion()).toBe(1);
  });

  it('should not rebuild when version unchanged', () => {
    state.nodes = [createMockNode('A')];
    state._version = 1;

    // First call syncs
    api.getReachableNodes('A');
    const versionAfterFirstSync = api.getSyncedVersion();

    // Second call with same version should not change synced version
    api.getReachableNodes('A');

    expect(api.getSyncedVersion()).toBe(versionAfterFirstSync);
    expect(api.isInSync()).toBe(true);
  });

  it('should rebuild when version changes', () => {
    state.nodes = [createMockNode('A')];
    state._version = 1;

    api.getReachableNodes('A');
    expect(api.getSyncedVersion()).toBe(1);

    // Simulate state change
    state.nodes = [createMockNode('A'), createMockNode('B')];
    state._version = 2;

    // Now out of sync
    expect(api.isInSync()).toBe(false);

    // Algorithm call should trigger rebuild
    api.getReachableNodes('A');

    expect(api.getSyncedVersion()).toBe(2);
    expect(api.isInSync()).toBe(true);
  });

  it('should reflect new nodes after version bump', () => {
    state.nodes = [createMockNode('A')];
    state.edges = [];
    state._version = 1;

    const stats1 = api.getStats();
    expect(stats1.nodeCount).toBe(1);

    // Add more nodes and bump version
    state.nodes = [
      createMockNode('A'),
      createMockNode('B'),
      createMockNode('C'),
    ];
    state._version = 2;

    const stats2 = api.getStats();
    expect(stats2.nodeCount).toBe(3);
  });

  it('should reflect new edges after version bump', () => {
    state.nodes = [createMockNode('A'), createMockNode('B')];
    state.edges = [];
    state._version = 1;

    const stats1 = api.getStats();
    expect(stats1.edgeCount).toBe(0);

    // Add edge and bump version
    state.edges = [createMockEdge('e1', 'A', 'B')];
    state._version = 2;

    const stats2 = api.getStats();
    expect(stats2.edgeCount).toBe(1);
  });

  it('should handle deleted nodes correctly', () => {
    state.nodes = [createMockNode('A'), createMockNode('B')];
    state.edges = [createMockEdge('e1', 'A', 'B')];
    state._version = 1;

    api.getStats(); // Sync
    expect(api.getChildren('A')).toEqual(['B']);

    // Delete node B
    state.nodes = [createMockNode('A')];
    state.edges = [];
    state._version = 2;

    expect(api.getChildren('A')).toEqual([]);
  });
});

// =============================================================================
// Algorithm Correctness Tests - Traversal
// =============================================================================

describe('GraphAlgorithmAPI - Traversal Algorithms', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  beforeEach(() => {
    // Create a tree structure:
    //       A
    //      / \
    //     B   C
    //    / \
    //   D   E
    state = {
      nodes: [
        createMockNode('A'),
        createMockNode('B'),
        createMockNode('C'),
        createMockNode('D'),
        createMockNode('E'),
      ],
      edges: [
        createMockEdge('e1', 'A', 'B'),
        createMockEdge('e2', 'A', 'C'),
        createMockEdge('e3', 'B', 'D'),
        createMockEdge('e4', 'B', 'E'),
      ],
      _version: 1,
    };
    api = new GraphAlgorithmAPI(() => state);
  });

  describe('getChildren', () => {
    it('should return direct children', () => {
      const children = api.getChildren('A');
      expect(children.sort()).toEqual(['B', 'C']);
    });

    it('should return empty array for leaf nodes', () => {
      expect(api.getChildren('D')).toEqual([]);
      expect(api.getChildren('E')).toEqual([]);
    });

    it('should return empty array for non-existent node', () => {
      expect(api.getChildren('Z')).toEqual([]);
    });
  });

  describe('getParents', () => {
    it('should return direct parents', () => {
      expect(api.getParents('B')).toEqual(['A']);
      expect(api.getParents('D')).toEqual(['B']);
    });

    it('should return empty array for root nodes', () => {
      expect(api.getParents('A')).toEqual([]);
    });
  });

  describe('getDescendants', () => {
    it('should return all descendants', () => {
      const descendants = api.getDescendants('A');
      expect(descendants.sort()).toEqual(['B', 'C', 'D', 'E']);
    });

    it('should return subset of descendants', () => {
      const descendants = api.getDescendants('B');
      expect(descendants.sort()).toEqual(['D', 'E']);
    });

    it('should return empty array for leaf nodes', () => {
      expect(api.getDescendants('D')).toEqual([]);
    });
  });

  describe('getAncestors', () => {
    it('should return all ancestors', () => {
      const ancestors = api.getAncestors('D');
      expect(ancestors.sort()).toEqual(['A', 'B']);
    });

    it('should return empty array for root nodes', () => {
      expect(api.getAncestors('A')).toEqual([]);
    });
  });

  describe('getReachableNodes', () => {
    it('should return all reachable nodes from root', () => {
      const reachable = api.getReachableNodes('A');
      expect(reachable.sort()).toEqual(['B', 'C', 'D', 'E']);
    });

    it('should return reachable from middle node', () => {
      const reachable = api.getReachableNodes('B');
      expect(reachable.sort()).toEqual(['D', 'E']);
    });
  });
});

// =============================================================================
// Algorithm Correctness Tests - Cycle Detection
// =============================================================================

describe('GraphAlgorithmAPI - Cycle Detection', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  describe('wouldCreateCycle', () => {
    beforeEach(() => {
      // Linear chain: A -> B -> C
      state = {
        nodes: [
          createMockNode('A'),
          createMockNode('B'),
          createMockNode('C'),
        ],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'B', 'C'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);
    });

    it('should detect cycle if edge from descendant to ancestor added', () => {
      // Adding C -> A would create cycle A -> B -> C -> A
      expect(api.wouldCreateCycle('C', 'A')).toBe(true);
    });

    it('should detect cycle if edge from child to parent added', () => {
      // Adding B -> A would create cycle A -> B -> A
      expect(api.wouldCreateCycle('B', 'A')).toBe(true);
    });

    it('should not detect cycle for valid new edge', () => {
      // Adding A -> C is fine (shortcut, no cycle)
      expect(api.wouldCreateCycle('A', 'C')).toBe(false);
    });

    it('should not detect cycle for unconnected nodes', () => {
      state.nodes.push(createMockNode('D'));
      state._version = 2;

      // D is disconnected, any edge to/from it is fine
      expect(api.wouldCreateCycle('D', 'A')).toBe(false);
      expect(api.wouldCreateCycle('C', 'D')).toBe(false);
    });

    it('should return false for non-existent nodes', () => {
      expect(api.wouldCreateCycle('Z', 'A')).toBe(false);
      expect(api.wouldCreateCycle('A', 'Z')).toBe(false);
    });
  });

  describe('findCycles and hasCycles', () => {
    it('should find no cycles in DAG', () => {
      state = {
        nodes: [createMockNode('A'), createMockNode('B'), createMockNode('C')],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'B', 'C'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.hasCycles()).toBe(false);
      expect(api.findCycles()).toEqual([]);
    });

    it('should detect cycle in graph', () => {
      state = {
        nodes: [createMockNode('A'), createMockNode('B'), createMockNode('C')],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'B', 'C'),
          createMockEdge('e3', 'C', 'A'), // Creates cycle
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.hasCycles()).toBe(true);
      expect(api.findCycles().length).toBeGreaterThan(0);
    });
  });
});

// =============================================================================
// Algorithm Correctness Tests - Connected Components
// =============================================================================

describe('GraphAlgorithmAPI - Connected Components', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  beforeEach(() => {
    // Two disconnected components:
    // Component 1: A -> B -> C
    // Component 2: D -> E
    state = {
      nodes: [
        createMockNode('A'),
        createMockNode('B'),
        createMockNode('C'),
        createMockNode('D'),
        createMockNode('E'),
      ],
      edges: [
        createMockEdge('e1', 'A', 'B'),
        createMockEdge('e2', 'B', 'C'),
        createMockEdge('e3', 'D', 'E'),
      ],
      _version: 1,
    };
    api = new GraphAlgorithmAPI(() => state);
  });

  describe('getConnectedComponents', () => {
    it('should find all connected components', () => {
      const components = api.getConnectedComponents();
      expect(components.length).toBe(2);

      // Sort for consistent comparison
      const sortedComponents = components
        .map((c) => c.sort())
        .sort((a, b) => a[0].localeCompare(b[0]));

      expect(sortedComponents).toEqual([
        ['A', 'B', 'C'],
        ['D', 'E'],
      ]);
    });

    it('should return empty array for empty graph', () => {
      state.nodes = [];
      state.edges = [];
      state._version = 2;

      expect(api.getConnectedComponents()).toEqual([]);
    });
  });

  describe('getComponentContaining', () => {
    it('should return component containing specific node', () => {
      const component = api.getComponentContaining('B');
      expect(component.sort()).toEqual(['A', 'B', 'C']);
    });

    it('should return empty array for non-existent node', () => {
      expect(api.getComponentContaining('Z')).toEqual([]);
    });
  });

  describe('areConnected', () => {
    it('should return true for nodes in same component', () => {
      expect(api.areConnected('A', 'C')).toBe(true);
      expect(api.areConnected('D', 'E')).toBe(true);
    });

    it('should return false for nodes in different components', () => {
      expect(api.areConnected('A', 'D')).toBe(false);
      expect(api.areConnected('C', 'E')).toBe(false);
    });
  });
});

// =============================================================================
// Algorithm Correctness Tests - Topological Order
// =============================================================================

describe('GraphAlgorithmAPI - Topological Operations', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  describe('getTopologicalOrder', () => {
    it('should return valid topological order for DAG', () => {
      //   A
      //  / \
      // B   C
      //  \ /
      //   D
      state = {
        nodes: [
          createMockNode('A'),
          createMockNode('B'),
          createMockNode('C'),
          createMockNode('D'),
        ],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'A', 'C'),
          createMockEdge('e3', 'B', 'D'),
          createMockEdge('e4', 'C', 'D'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      const order = api.getTopologicalOrder();
      expect(order).not.toBeNull();

      // Verify topological property: for each edge u->v, u comes before v
      const indexMap = new Map(order!.map((node, i) => [node, i]));
      expect(indexMap.get('A')).toBeLessThan(indexMap.get('B')!);
      expect(indexMap.get('A')).toBeLessThan(indexMap.get('C')!);
      expect(indexMap.get('B')).toBeLessThan(indexMap.get('D')!);
      expect(indexMap.get('C')).toBeLessThan(indexMap.get('D')!);
    });

    it('should return null for graph with cycles', () => {
      state = {
        nodes: [createMockNode('A'), createMockNode('B')],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'B', 'A'), // Creates cycle
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.getTopologicalOrder()).toBeNull();
    });

    it('should return empty array for empty graph', () => {
      state = { nodes: [], edges: [], _version: 1 };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.getTopologicalOrder()).toEqual([]);
    });
  });

  describe('getRootNodes', () => {
    it('should find all root nodes', () => {
      state = {
        nodes: [
          createMockNode('A'),
          createMockNode('B'),
          createMockNode('C'),
          createMockNode('D'),
        ],
        edges: [
          createMockEdge('e1', 'A', 'C'),
          createMockEdge('e2', 'B', 'C'),
          createMockEdge('e3', 'C', 'D'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      const roots = api.getRootNodes();
      expect(roots.sort()).toEqual(['A', 'B']);
    });
  });

  describe('getLeafNodes', () => {
    it('should find all leaf nodes', () => {
      state = {
        nodes: [
          createMockNode('A'),
          createMockNode('B'),
          createMockNode('C'),
          createMockNode('D'),
        ],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'A', 'C'),
          createMockEdge('e3', 'B', 'D'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      const leaves = api.getLeafNodes();
      expect(leaves.sort()).toEqual(['C', 'D']);
    });
  });

  describe('getNodeDepth', () => {
    it('should return correct depth for nodes', () => {
      //     A (depth 0)
      //    / \
      //   B   C (depth 1)
      //   |
      //   D (depth 2)
      state = {
        nodes: [
          createMockNode('A'),
          createMockNode('B'),
          createMockNode('C'),
          createMockNode('D'),
        ],
        edges: [
          createMockEdge('e1', 'A', 'B'),
          createMockEdge('e2', 'A', 'C'),
          createMockEdge('e3', 'B', 'D'),
        ],
        _version: 1,
      };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.getNodeDepth('A')).toBe(0);
      expect(api.getNodeDepth('B')).toBe(1);
      expect(api.getNodeDepth('C')).toBe(1);
      expect(api.getNodeDepth('D')).toBe(2);
    });

    it('should return -1 for non-existent node', () => {
      state = { nodes: [createMockNode('A')], edges: [], _version: 1 };
      api = new GraphAlgorithmAPI(() => state);

      expect(api.getNodeDepth('Z')).toBe(-1);
    });
  });
});

// =============================================================================
// Edge Cases and Error Handling
// =============================================================================

describe('GraphAlgorithmAPI - Edge Cases', () => {
  let state: MockStoreState;
  let api: GraphAlgorithmAPI;

  it('should handle empty graph', () => {
    state = { nodes: [], edges: [], _version: 1 };
    api = new GraphAlgorithmAPI(() => state);

    expect(api.getStats().nodeCount).toBe(0);
    expect(api.getStats().edgeCount).toBe(0);
    expect(api.getRootNodes()).toEqual([]);
    expect(api.getLeafNodes()).toEqual([]);
    expect(api.getConnectedComponents()).toEqual([]);
  });

  it('should handle single node graph', () => {
    state = {
      nodes: [createMockNode('A')],
      edges: [],
      _version: 1,
    };
    api = new GraphAlgorithmAPI(() => state);

    expect(api.getRootNodes()).toEqual(['A']);
    expect(api.getLeafNodes()).toEqual(['A']);
    expect(api.getDescendants('A')).toEqual([]);
    expect(api.getAncestors('A')).toEqual([]);
    expect(api.getNodeDepth('A')).toBe(0);
  });

  it('should ignore edges with missing endpoints', () => {
    state = {
      nodes: [createMockNode('A')],
      edges: [createMockEdge('e1', 'A', 'B')], // B doesn't exist
      _version: 1,
    };
    api = new GraphAlgorithmAPI(() => state);

    // Edge should be ignored, not crash
    const stats = api.getStats();
    expect(stats.nodeCount).toBe(1);
    expect(stats.edgeCount).toBe(0);
  });

  it('should handle self-referential queries gracefully', () => {
    state = {
      nodes: [createMockNode('A'), createMockNode('B')],
      edges: [createMockEdge('e1', 'A', 'B')],
      _version: 1,
    };
    api = new GraphAlgorithmAPI(() => state);

    // Self-cycle check
    expect(api.wouldCreateCycle('A', 'A')).toBe(true);
    expect(api.areConnected('A', 'A')).toBe(true);
  });
});
