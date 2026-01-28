/**
 * Spacing Service - Node Spacing Algorithm
 *
 * Two-phase algorithm for resolving overlapping nodes:
 * 1. FORCE PHASE: Use physics simulation to push overlapping nodes apart
 * 2. RECOVERY PHASE: Scale positions to preserve original relative distances
 *
 * Key features:
 * - Minimal movement: only overlapping nodes are displaced significantly
 * - Preserves user intent: relative spatial relationships maintained
 * - Works with imported data: handles arbitrary initial positions
 * - O(n²) complexity for distance recording (acceptable for 500+ nodes)
 */

import * as d3 from 'd3';
import type { PUVMNode } from '@/models/types';

// =============================================================================
// Constants
// =============================================================================

export const SPACING_CONSTANTS = {
  /** Minimum pixels between node edges */
  MIN_GAP: 10,
  /** Default expansion factor for manual expand */
  DEFAULT_EXPAND_FACTOR: 1.5,
  /** Maximum factor for binary search (handles very dense graphs) */
  MAX_SEARCH_FACTOR: 5.0,
  /** Precision for binary search convergence */
  BINARY_SEARCH_PRECISION: 0.01,
  /** Available manual expansion factors */
  EXPAND_FACTORS: [1.25, 1.5, 2.0] as const,
};

// =============================================================================
// Types
// =============================================================================

export interface Point {
  x: number;
  y: number;
}

export interface PositionUpdate {
  id: string;
  x: number;
  y: number;
}

export interface SpacingResult {
  /** New positions for each node */
  positions: PositionUpdate[];
  /** Centroid used for expansion */
  centroid: Point;
  /** Factor applied */
  factor: number;
  /** Whether overlaps existed before spacing */
  hadOverlaps: boolean;
  /** Whether overlaps remain after spacing */
  hasOverlapsAfter: boolean;
}

// =============================================================================
// Core Functions
// =============================================================================

/**
 * Calculate the centroid (center of mass) of a set of nodes.
 * Uses node center points, not top-left corners.
 */
export function calculateCentroid(nodes: PUVMNode[]): Point {
  if (nodes.length === 0) {
    return { x: 0, y: 0 };
  }

  if (nodes.length === 1) {
    return {
      x: nodes[0].x + nodes[0].width / 2,
      y: nodes[0].y + nodes[0].height / 2,
    };
  }

  const sumX = nodes.reduce((sum, n) => sum + n.x + n.width / 2, 0);
  const sumY = nodes.reduce((sum, n) => sum + n.y + n.height / 2, 0);

  return {
    x: sumX / nodes.length,
    y: sumY / nodes.length,
  };
}

/**
 * Check if two nodes overlap (with minimum gap consideration).
 * Uses AABB (Axis-Aligned Bounding Box) collision detection.
 */
export function nodesOverlap(
  a: PUVMNode,
  b: PUVMNode,
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): boolean {
  // No overlap if separated on X axis (including gap)
  if (a.x + a.width + minGap <= b.x || b.x + b.width + minGap <= a.x) {
    return false;
  }
  // No overlap if separated on Y axis (including gap)
  if (a.y + a.height + minGap <= b.y || b.y + b.height + minGap <= a.y) {
    return false;
  }
  // Otherwise they overlap
  return true;
}

/**
 * Check if any nodes in the array overlap with each other.
 * O(n²) complexity - acceptable for graphs up to ~1000 nodes.
 */
export function hasOverlaps(
  nodes: PUVMNode[],
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): boolean {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodesOverlap(nodes[i], nodes[j], minGap)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Count the number of overlapping node pairs.
 * Useful for debugging and progress indication.
 */
export function countOverlaps(
  nodes: PUVMNode[],
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): number {
  let count = 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodesOverlap(nodes[i], nodes[j], minGap)) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Expand nodes from their centroid by a given factor.
 * Maintains relative positions - nodes further from center move further.
 *
 * @param nodes - Array of nodes to expand
 * @param factor - Expansion factor (1.0 = no change, 2.0 = double distances)
 * @param centroidOverride - Optional pre-calculated centroid (for performance in loops)
 */
export function expandNodes(
  nodes: PUVMNode[],
  factor: number,
  centroidOverride?: Point
): SpacingResult {
  // Handle edge cases
  if (nodes.length === 0) {
    return {
      positions: [],
      centroid: { x: 0, y: 0 },
      factor: 1.0,
      hadOverlaps: false,
      hasOverlapsAfter: false,
    };
  }

  if (nodes.length === 1 || factor === 1.0) {
    return {
      positions: nodes.map((n) => ({ id: n.id, x: n.x, y: n.y })),
      centroid: calculateCentroid(nodes),
      factor: 1.0,
      hadOverlaps: false,
      hasOverlapsAfter: false,
    };
  }

  const centroid = centroidOverride || calculateCentroid(nodes);
  const hadOverlaps = hasOverlaps(nodes);

  const positions = nodes.map((node) => {
    // Get node center
    const nodeCenterX = node.x + node.width / 2;
    const nodeCenterY = node.y + node.height / 2;

    // Calculate new center position (scaled from centroid)
    const newCenterX = centroid.x + (nodeCenterX - centroid.x) * factor;
    const newCenterY = centroid.y + (nodeCenterY - centroid.y) * factor;

    // Convert back to top-left corner
    return {
      id: node.id,
      x: newCenterX - node.width / 2,
      y: newCenterY - node.height / 2,
    };
  });

  // Check if overlaps remain after expansion
  const tempNodes = nodes.map((n, i) => ({
    ...n,
    x: positions[i].x,
    y: positions[i].y,
  }));

  return {
    positions,
    centroid,
    factor,
    hadOverlaps,
    hasOverlapsAfter: hasOverlaps(tempNodes),
  };
}

/**
 * Find the minimum expansion factor needed to eliminate all overlaps.
 * Uses binary search between 1.0 and MAX_SEARCH_FACTOR.
 *
 * This is the "magic wand" function for the "Fix Overlaps" button.
 *
 * @param nodes - Array of nodes to analyze
 * @param minGap - Minimum gap between nodes (default: 10px)
 * @returns Minimum factor needed (1.0 if no overlaps, up to MAX_SEARCH_FACTOR)
 */
export function findMinimumFactor(
  nodes: PUVMNode[],
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): number {
  // No expansion needed for 0-1 nodes or if no overlaps exist
  if (nodes.length < 2 || !hasOverlaps(nodes, minGap)) {
    return 1.0;
  }

  let low = 1.0;
  let high = SPACING_CONSTANTS.MAX_SEARCH_FACTOR;
  let bestFactor = high;

  // Pre-calculate centroid for performance
  const centroid = calculateCentroid(nodes);

  // Binary search for minimum factor
  while (high - low > SPACING_CONSTANTS.BINARY_SEARCH_PRECISION) {
    const mid = low + (high - low) / 2;
    const { positions } = expandNodes(nodes, mid, centroid);

    // Create temporary nodes for overlap check
    const tempNodes = nodes.map((n, i) => ({
      ...n,
      x: positions[i].x,
      y: positions[i].y,
    }));

    if (hasOverlaps(tempNodes, minGap)) {
      // Need more expansion
      low = mid;
    } else {
      // This factor works, try for a smaller one
      bestFactor = mid;
      high = mid;
    }
  }

  // Round up to 2 decimal places to ensure gap is met
  return Math.ceil(bestFactor * 100) / 100;
}

/**
 * Apply spacing to nodes and return full result with diagnostics.
 * Convenience function that combines findMinimumFactor + expandNodes.
 *
 * @param nodes - Array of nodes to space
 * @param mode - 'auto' to find minimum factor, or a specific factor number
 * @param minGap - Minimum gap between nodes
 */
export function applySpacing(
  nodes: PUVMNode[],
  mode: 'auto' | number = 'auto',
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): SpacingResult {
  // Use force-based spacing for 'auto' mode
  if (mode === 'auto') {
    return forceBasedSpacing(nodes, minGap);
  }
  // Use centroid expansion for manual factor
  return expandNodes(nodes, mode);
}

// =============================================================================
// Force-Based Spacing Algorithm
// =============================================================================

interface SimNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  // D3 force simulation adds these
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

/**
 * Record pairwise distances between all node centers.
 * Returns a map of "id1|id2" -> distance for all pairs where id1 < id2.
 */
function recordPairwiseDistances(nodes: PUVMNode[]): Map<string, number> {
  const distances = new Map<string, number>();

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];

      // Calculate center-to-center distance
      const ax = a.x + a.width / 2;
      const ay = a.y + a.height / 2;
      const bx = b.x + b.width / 2;
      const by = b.y + b.height / 2;

      const distance = Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);
      const key = `${a.id}|${b.id}`;
      distances.set(key, distance);
    }
  }

  return distances;
}

/**
 * Calculate the average ratio of new distances to original distances.
 * This tells us how much the layout has expanded.
 */
function calculateExpansionRatio(
  originalDistances: Map<string, number>,
  nodes: PUVMNode[]
): number {
  let totalRatio = 0;
  let count = 0;

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const key = `${a.id}|${b.id}`;

      const originalDistance = originalDistances.get(key);
      if (originalDistance === undefined || originalDistance < 1) continue; // Skip very close pairs

      // Calculate new distance
      const ax = a.x + a.width / 2;
      const ay = a.y + a.height / 2;
      const bx = b.x + b.width / 2;
      const by = b.y + b.height / 2;
      const newDistance = Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);

      totalRatio += newDistance / originalDistance;
      count++;
    }
  }

  return count > 0 ? totalRatio / count : 1.0;
}

/**
 * Scale all nodes toward/away from centroid by a factor.
 * Factor < 1 compresses, factor > 1 expands.
 */
function scaleFromCentroid(
  nodes: SimNode[],
  factor: number,
  centroid: Point
): void {
  for (const node of nodes) {
    const centerX = node.x + node.width / 2;
    const centerY = node.y + node.height / 2;

    const newCenterX = centroid.x + (centerX - centroid.x) * factor;
    const newCenterY = centroid.y + (centerY - centroid.y) * factor;

    node.x = newCenterX - node.width / 2;
    node.y = newCenterY - node.height / 2;
  }
}

/**
 * Check if simulation nodes overlap (using SimNode interface).
 */
function simNodesOverlap(
  a: SimNode,
  b: SimNode,
  minGap: number
): boolean {
  if (a.x + a.width + minGap <= b.x || b.x + b.width + minGap <= a.x) {
    return false;
  }
  if (a.y + a.height + minGap <= b.y || b.y + b.height + minGap <= a.y) {
    return false;
  }
  return true;
}

/**
 * Check if any simulation nodes overlap.
 */
function hasSimOverlaps(nodes: SimNode[], minGap: number): boolean {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (simNodesOverlap(nodes[i], nodes[j], minGap)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Force-based spacing algorithm with relative position recovery.
 *
 * Algorithm:
 * 1. RECORD: Store all pairwise distances between node centers
 * 2. FORCE: Run D3-force collision simulation to push overlapping nodes apart
 * 3. RECOVER: Scale positions to restore original distance ratios
 * 4. VALIDATE: Ensure no overlaps remain; if they do, expand slightly
 *
 * This approach ensures:
 * - Minimal movement: only overlapping nodes move significantly
 * - Preserved relationships: original spatial proportions are recovered
 * - No massive gaps: scaling compresses the expanded layout back
 */
export function forceBasedSpacing(
  nodes: PUVMNode[],
  minGap: number = SPACING_CONSTANTS.MIN_GAP
): SpacingResult {
  // Handle edge cases
  if (nodes.length < 2) {
    return {
      positions: nodes.map((n) => ({ id: n.id, x: n.x, y: n.y })),
      centroid: calculateCentroid(nodes),
      factor: 1.0,
      hadOverlaps: false,
      hasOverlapsAfter: false,
    };
  }

  const hadOverlaps = hasOverlaps(nodes, minGap);
  if (!hadOverlaps) {
    return {
      positions: nodes.map((n) => ({ id: n.id, x: n.x, y: n.y })),
      centroid: calculateCentroid(nodes),
      factor: 1.0,
      hadOverlaps: false,
      hasOverlapsAfter: false,
    };
  }

  // =========================================================================
  // PHASE 1: RECORD original pairwise distances
  // =========================================================================
  const originalDistances = recordPairwiseDistances(nodes);
  const originalCentroid = calculateCentroid(nodes);

  // =========================================================================
  // PHASE 2: FORCE simulation to separate overlapping nodes
  // =========================================================================

  // Create simulation nodes (copies we can mutate)
  const simNodes: SimNode[] = nodes.map((n) => ({
    id: n.id,
    x: n.x,
    y: n.y,
    width: n.width,
    height: n.height,
  }));

  // Calculate collision radius for each node (half of diagonal + gap)
  const getRadius = (d: SimNode) => {
    const diagonal = Math.sqrt(d.width ** 2 + d.height ** 2);
    return diagonal / 2 + minGap / 2;
  };

  // Create force simulation with collision detection
  const simulation = d3.forceSimulation(simNodes)
    .force('collide', d3.forceCollide<SimNode>()
      .radius(getRadius)
      .strength(0.8)
      .iterations(4)
    )
    // Add gentle centering force to prevent drift
    .force('center', d3.forceCenter(originalCentroid.x, originalCentroid.y).strength(0.02))
    .alpha(1)
    .alphaDecay(0.05)
    .velocityDecay(0.4)
    .stop();

  // Run simulation ticks until converged or max iterations
  const maxTicks = 150;
  for (let i = 0; i < maxTicks; i++) {
    simulation.tick();
    // Stop early if simulation has settled
    if (simulation.alpha() < 0.01) break;
  }

  // =========================================================================
  // PHASE 3: RECOVER original distance proportions
  // =========================================================================

  // Calculate how much the layout expanded
  const expansionRatio = calculateExpansionRatio(
    originalDistances,
    simNodes as unknown as PUVMNode[]
  );

  // If expansion occurred, compress back toward original proportions
  if (expansionRatio > 1.05) {
    // Calculate new centroid after force simulation
    const newCentroid = {
      x: simNodes.reduce((sum, n) => sum + n.x + n.width / 2, 0) / simNodes.length,
      y: simNodes.reduce((sum, n) => sum + n.y + n.height / 2, 0) / simNodes.length,
    };

    // Compress by inverse of expansion (but not below 0.5 to avoid re-overlapping)
    const compressionFactor = Math.max(1 / expansionRatio, 0.6);
    scaleFromCentroid(simNodes, compressionFactor, newCentroid);
  }

  // =========================================================================
  // PHASE 4: VALIDATE - ensure no overlaps remain
  // =========================================================================

  let validationIterations = 0;
  const maxValidationIterations = 10;

  while (hasSimOverlaps(simNodes, minGap) && validationIterations < maxValidationIterations) {
    // Expand slightly to resolve any remaining overlaps
    const currentCentroid = {
      x: simNodes.reduce((sum, n) => sum + n.x + n.width / 2, 0) / simNodes.length,
      y: simNodes.reduce((sum, n) => sum + n.y + n.height / 2, 0) / simNodes.length,
    };
    scaleFromCentroid(simNodes, 1.08, currentCentroid);
    validationIterations++;
  }

  // =========================================================================
  // RETURN results
  // =========================================================================

  const finalCentroid = {
    x: simNodes.reduce((sum, n) => sum + n.x + n.width / 2, 0) / simNodes.length,
    y: simNodes.reduce((sum, n) => sum + n.y + n.height / 2, 0) / simNodes.length,
  };

  return {
    positions: simNodes.map((n) => ({ id: n.id, x: n.x, y: n.y })),
    centroid: finalCentroid,
    factor: expansionRatio,
    hadOverlaps,
    hasOverlapsAfter: hasSimOverlaps(simNodes, minGap),
  };
}
