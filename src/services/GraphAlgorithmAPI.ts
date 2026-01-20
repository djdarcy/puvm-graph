/**
 * GraphAlgorithmAPI - Single entry point for all graph algorithms
 *
 * This service maintains a Graphology instance synced with Zustand state.
 * All algorithm methods call ensureSync() before execution to guarantee
 * the Graphology graph reflects the current UI state.
 *
 * INVARIANTS:
 * 1. All public methods call ensureSync() before any graph operation
 * 2. Graphology instance is NEVER modified directly - only via rebuildGraph()
 * 3. No algorithm method modifies Zustand state (read-only operations)
 * 4. Version mismatch triggers full rebuild (no partial updates)
 */

import Graph from 'graphology';
import { bfsFromNode, dfsFromNode } from 'graphology-traversal';
import { connectedComponents } from 'graphology-components';
import { PUVMNode, PUVMEdge } from '@/models/types';

// Type for the store state getter
interface StoreState {
  nodes: PUVMNode[];
  edges: PUVMEdge[];
  _version: number;
}

type GetStoreState = () => StoreState;

class GraphAlgorithmAPI {
  private graph: Graph;
  private _syncedVersion: number = -1;
  private getStoreState: GetStoreState;

  constructor(getStoreState: GetStoreState) {
    // Directed graph to properly handle parent-child and dependency relationships
    this.graph = new Graph({ type: 'directed', allowSelfLoops: false });
    this.getStoreState = getStoreState;
  }

  // ==========================================================================
  // SYNC MECHANISM - Private, called automatically
  // ==========================================================================

  /**
   * Ensures Graphology is in sync with Zustand state.
   * Called automatically before every algorithm method.
   *
   * @returns true if sync occurred, false if already in sync
   */
  private ensureSync(): boolean {
    const state = this.getStoreState();

    if (this._syncedVersion === state._version) {
      return false; // Already in sync
    }

    this.rebuildGraph(state.nodes, state.edges);
    this._syncedVersion = state._version;
    return true;
  }

  /**
   * Full rebuild of Graphology from arrays.
   * This is intentionally a full rebuild (not incremental) to avoid
   * subtle bugs from partial updates.
   */
  private rebuildGraph(nodes: PUVMNode[], edges: PUVMEdge[]): void {
    this.graph.clear();

    // Add all nodes with their full attributes
    for (const node of nodes) {
      this.graph.addNode(node.id, { ...node });
    }

    // Add all edges (only if both endpoints exist)
    for (const edge of edges) {
      if (this.graph.hasNode(edge.fromNode) && this.graph.hasNode(edge.toNode)) {
        // Use edge.id as the key to support multiple edges between same nodes
        try {
          this.graph.addEdgeWithKey(edge.id, edge.fromNode, edge.toNode, { ...edge });
        } catch {
          // Edge might already exist (shouldn't happen with unique IDs, but be safe)
          console.warn(`Edge ${edge.id} could not be added`);
        }
      }
    }
  }

  // ==========================================================================
  // DIAGNOSTIC METHODS - For debugging and testing
  // ==========================================================================

  /** Returns true if Graphology matches current Zustand version */
  isInSync(): boolean {
    return this._syncedVersion === this.getStoreState()._version;
  }

  /** Returns current synced version (for debugging) */
  getSyncedVersion(): number {
    return this._syncedVersion;
  }

  /** Returns current store version (for debugging) */
  getStoreVersion(): number {
    return this.getStoreState()._version;
  }

  /** Force a sync (useful for testing) */
  forceSync(): void {
    const state = this.getStoreState();
    this.rebuildGraph(state.nodes, state.edges);
    this._syncedVersion = state._version;
  }

  /** Get graph statistics (for debugging) */
  getStats(): { nodeCount: number; edgeCount: number; syncedVersion: number } {
    this.ensureSync();
    return {
      nodeCount: this.graph.order,
      edgeCount: this.graph.size,
      syncedVersion: this._syncedVersion
    };
  }

  // ==========================================================================
  // ALGORITHM METHODS - All public, all call ensureSync() first
  // ==========================================================================

  /**
   * Find all nodes reachable from a starting node via BFS
   * Follows edges in their natural direction (from -> to)
   */
  getReachableNodes(startNodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(startNodeId)) {
      return [];
    }

    const reachable: string[] = [];
    bfsFromNode(this.graph, startNodeId, (node) => {
      if (node !== startNodeId) {
        reachable.push(node);
      }
    });
    return reachable;
  }

  /**
   * Get all descendants (children, grandchildren, etc.) of a node
   * Only follows outgoing edges (fromNode -> toNode direction)
   */
  getDescendants(nodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return [];
    }

    const descendants: string[] = [];
    const visited = new Set<string>();

    const traverse = (currentId: string) => {
      this.graph.forEachOutNeighbor(currentId, (neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          descendants.push(neighbor);
          traverse(neighbor);
        }
      });
    };

    traverse(nodeId);
    return descendants;
  }

  /**
   * Get all ancestors (parents, grandparents, etc.) of a node
   * Follows edges in reverse direction (toNode <- fromNode)
   */
  getAncestors(nodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return [];
    }

    const ancestors: string[] = [];
    const visited = new Set<string>();

    const traverse = (currentId: string) => {
      this.graph.forEachInNeighbor(currentId, (neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          ancestors.push(neighbor);
          traverse(neighbor);
        }
      });
    };

    traverse(nodeId);
    return ancestors;
  }

  /**
   * Get direct children of a node (one level down)
   */
  getChildren(nodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return [];
    }

    return this.graph.outNeighbors(nodeId);
  }

  /**
   * Get direct parents of a node (one level up)
   */
  getParents(nodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return [];
    }

    return this.graph.inNeighbors(nodeId);
  }

  /**
   * Check if adding an edge would create a cycle.
   * Critical for dependency edge validation.
   *
   * Returns true if adding edge (fromNode -> toNode) would create a cycle.
   */
  wouldCreateCycle(fromNodeId: string, toNodeId: string): boolean {
    this.ensureSync();

    if (!this.graph.hasNode(fromNodeId) || !this.graph.hasNode(toNodeId)) {
      return false;
    }

    // If fromNode is reachable from toNode, adding toNode <- fromNode edge creates cycle
    // In other words: if we can get from toNode to fromNode, adding fromNode->toNode creates a cycle
    const reachableFromTo = new Set<string>();

    try {
      dfsFromNode(this.graph, toNodeId, (node) => {
        reachableFromTo.add(node);
      });
    } catch {
      // DFS might fail on malformed graph, treat as no cycle
      return false;
    }

    return reachableFromTo.has(fromNodeId);
  }

  /**
   * Find all cycles in the graph.
   * Returns array of cycles, where each cycle is an array of node IDs.
   */
  findCycles(): string[][] {
    this.ensureSync();

    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recStack = new Set<string>();
    const parent = new Map<string, string>();

    const dfs = (nodeId: string, path: string[]): boolean => {
      visited.add(nodeId);
      recStack.add(nodeId);

      for (const neighbor of this.graph.outNeighbors(nodeId)) {
        if (!visited.has(neighbor)) {
          parent.set(neighbor, nodeId);
          if (dfs(neighbor, [...path, neighbor])) {
            return true;
          }
        } else if (recStack.has(neighbor)) {
          // Found a cycle - extract it
          const cycleStart = path.indexOf(neighbor);
          if (cycleStart !== -1) {
            cycles.push(path.slice(cycleStart));
          } else {
            cycles.push([...path, neighbor]);
          }
        }
      }

      recStack.delete(nodeId);
      return false;
    };

    for (const nodeId of this.graph.nodes()) {
      if (!visited.has(nodeId)) {
        dfs(nodeId, [nodeId]);
      }
    }

    return cycles;
  }

  /**
   * Check if the graph has any cycles
   */
  hasCycles(): boolean {
    return this.findCycles().length > 0;
  }

  /**
   * Find connected components (groups of connected nodes).
   * Treats the graph as undirected for this operation.
   */
  getConnectedComponents(): string[][] {
    this.ensureSync();

    if (this.graph.order === 0) {
      return [];
    }

    return connectedComponents(this.graph);
  }

  /**
   * Get the component containing a specific node
   */
  getComponentContaining(nodeId: string): string[] {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return [];
    }

    const components = connectedComponents(this.graph);
    return components.find(c => c.includes(nodeId)) || [];
  }

  /**
   * Check if two nodes are connected (directly or indirectly)
   */
  areConnected(nodeA: string, nodeB: string): boolean {
    this.ensureSync();

    if (!this.graph.hasNode(nodeA) || !this.graph.hasNode(nodeB)) {
      return false;
    }

    const component = this.getComponentContaining(nodeA);
    return component.includes(nodeB);
  }

  /**
   * Get topological ordering of nodes (for dependency scheduling).
   * Returns null if graph has cycles.
   */
  getTopologicalOrder(): string[] | null {
    this.ensureSync();

    if (this.graph.order === 0) {
      return [];
    }

    // Kahn's algorithm
    const inDegree = new Map<string, number>();
    const queue: string[] = [];
    const result: string[] = [];

    // Initialize in-degrees
    for (const nodeId of this.graph.nodes()) {
      inDegree.set(nodeId, this.graph.inDegree(nodeId));
      if (this.graph.inDegree(nodeId) === 0) {
        queue.push(nodeId);
      }
    }

    while (queue.length > 0) {
      const current = queue.shift()!;
      result.push(current);

      for (const neighbor of this.graph.outNeighbors(current)) {
        const newDegree = (inDegree.get(neighbor) || 0) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) {
          queue.push(neighbor);
        }
      }
    }

    // If we couldn't process all nodes, there's a cycle
    if (result.length !== this.graph.order) {
      return null;
    }

    return result;
  }

  /**
   * Find all root nodes (nodes with no incoming edges)
   */
  getRootNodes(): string[] {
    this.ensureSync();

    const roots: string[] = [];
    for (const nodeId of this.graph.nodes()) {
      if (this.graph.inDegree(nodeId) === 0) {
        roots.push(nodeId);
      }
    }
    return roots;
  }

  /**
   * Find all leaf nodes (nodes with no outgoing edges)
   */
  getLeafNodes(): string[] {
    this.ensureSync();

    const leaves: string[] = [];
    for (const nodeId of this.graph.nodes()) {
      if (this.graph.outDegree(nodeId) === 0) {
        leaves.push(nodeId);
      }
    }
    return leaves;
  }

  /**
   * Get the depth of a node from its root(s)
   * Returns -1 if the node doesn't exist
   */
  getNodeDepth(nodeId: string): number {
    this.ensureSync();

    if (!this.graph.hasNode(nodeId)) {
      return -1;
    }

    // BFS from node going up to find shortest path to a root
    const visited = new Set<string>();
    const queue: Array<{ id: string; depth: number }> = [{ id: nodeId, depth: 0 }];

    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;

      if (visited.has(id)) continue;
      visited.add(id);

      const parents = this.graph.inNeighbors(id);
      if (parents.length === 0) {
        return depth; // Found a root
      }

      for (const parent of parents) {
        if (!visited.has(parent)) {
          queue.push({ id: parent, depth: depth + 1 });
        }
      }
    }

    return 0; // Node itself is a root
  }
}

export default GraphAlgorithmAPI;
