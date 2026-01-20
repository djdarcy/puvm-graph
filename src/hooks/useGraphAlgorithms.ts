/**
 * useGraphAlgorithms - React hook for accessing graph algorithms
 *
 * This hook provides a stable interface to GraphAlgorithmAPI.
 * The API instance is created as a singleton and automatically
 * syncs with Zustand state before every algorithm call.
 *
 * Usage:
 *   const { getDescendants, wouldCreateCycle } = useGraphAlgorithms();
 *   const descendants = getDescendants(nodeId);
 *   const willCycle = wouldCreateCycle(fromId, toId);
 */

import { useMemo } from 'react';
import GraphAlgorithmAPI from '@/services/GraphAlgorithmAPI';
import { useGraphStore } from '@/stores/graphStore';

// Singleton instance - created once, reused across all hook consumers
let apiInstance: GraphAlgorithmAPI | null = null;

/**
 * Get or create the singleton GraphAlgorithmAPI instance
 */
function getApiInstance(): GraphAlgorithmAPI {
  if (!apiInstance) {
    // Pass Zustand's getState function for lazy sync
    apiInstance = new GraphAlgorithmAPI(() => useGraphStore.getState());
  }
  return apiInstance;
}

/**
 * React hook providing access to graph algorithms.
 *
 * All methods automatically sync Graphology with current Zustand state
 * before execution, ensuring algorithms always operate on fresh data.
 *
 * @returns Object with all available graph algorithm methods
 */
export function useGraphAlgorithms() {
  // Get the singleton instance
  const api = getApiInstance();

  // Return memoized object of algorithm methods
  // These are stable references that won't cause unnecessary re-renders
  return useMemo(() => ({
    // ==========================================================================
    // TRAVERSAL METHODS
    // ==========================================================================

    /**
     * Find all nodes reachable from a starting node via BFS
     * Follows edges in their natural direction (from -> to)
     */
    getReachableNodes: (startNodeId: string) => api.getReachableNodes(startNodeId),

    /**
     * Get all descendants (children, grandchildren, etc.) of a node
     * Only follows outgoing edges (fromNode -> toNode direction)
     */
    getDescendants: (nodeId: string) => api.getDescendants(nodeId),

    /**
     * Get all ancestors (parents, grandparents, etc.) of a node
     * Follows edges in reverse direction (toNode <- fromNode)
     */
    getAncestors: (nodeId: string) => api.getAncestors(nodeId),

    /**
     * Get direct children of a node (one level down)
     */
    getChildren: (nodeId: string) => api.getChildren(nodeId),

    /**
     * Get direct parents of a node (one level up)
     */
    getParents: (nodeId: string) => api.getParents(nodeId),

    // ==========================================================================
    // CYCLE DETECTION
    // ==========================================================================

    /**
     * Check if adding an edge would create a cycle.
     * Critical for dependency edge validation.
     *
     * @returns true if adding edge (fromNode -> toNode) would create a cycle
     */
    wouldCreateCycle: (fromNodeId: string, toNodeId: string) =>
      api.wouldCreateCycle(fromNodeId, toNodeId),

    /**
     * Find all cycles in the graph.
     * @returns Array of cycles, where each cycle is an array of node IDs
     */
    findCycles: () => api.findCycles(),

    /**
     * Check if the graph has any cycles
     */
    hasCycles: () => api.hasCycles(),

    // ==========================================================================
    // CONNECTED COMPONENTS
    // ==========================================================================

    /**
     * Find connected components (groups of connected nodes).
     * Treats the graph as undirected for this operation.
     */
    getConnectedComponents: () => api.getConnectedComponents(),

    /**
     * Get the component containing a specific node
     */
    getComponentContaining: (nodeId: string) => api.getComponentContaining(nodeId),

    /**
     * Check if two nodes are connected (directly or indirectly)
     */
    areConnected: (nodeA: string, nodeB: string) => api.areConnected(nodeA, nodeB),

    // ==========================================================================
    // TOPOLOGICAL OPERATIONS
    // ==========================================================================

    /**
     * Get topological ordering of nodes (for dependency scheduling).
     * @returns Ordered array of node IDs, or null if graph has cycles
     */
    getTopologicalOrder: () => api.getTopologicalOrder(),

    /**
     * Find all root nodes (nodes with no incoming edges)
     */
    getRootNodes: () => api.getRootNodes(),

    /**
     * Find all leaf nodes (nodes with no outgoing edges)
     */
    getLeafNodes: () => api.getLeafNodes(),

    /**
     * Get the depth of a node from its root(s)
     * @returns Depth number, or -1 if node doesn't exist
     */
    getNodeDepth: (nodeId: string) => api.getNodeDepth(nodeId),

    // ==========================================================================
    // DIAGNOSTIC METHODS
    // ==========================================================================

    /**
     * Returns true if Graphology matches current Zustand version
     */
    isInSync: () => api.isInSync(),

    /**
     * Get graph statistics (for debugging)
     */
    getStats: () => api.getStats(),

    /**
     * Force a sync (useful for testing)
     */
    forceSync: () => api.forceSync(),

  }), [api]);
}

/**
 * Reset the singleton instance (useful for testing)
 */
export function resetGraphAlgorithmsInstance(): void {
  apiInstance = null;
}

export default useGraphAlgorithms;
