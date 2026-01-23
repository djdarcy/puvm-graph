/**
 * Test Data - PUVM Mind Map Structure
 *
 * Example data demonstrating the PUVM framework:
 * - Philosophy (left, red) - Frameworks, proofs, foundational ideas
 * - Utility (top, green) - Tools, infrastructure, enabling systems
 * - Value (center) - Core goals, crossover points
 * - Marketing (right, blue) - Public-facing, sharing, approachability
 * - Personal (top, purple) - Life, family, personal growth
 */

import { PUVMCanvas, PUVMNode, PUVMEdge } from '@/models/types';

// Helper to create nodes with positions
const node = (
  id: string,
  label: string,
  x: number,
  y: number,
  zone?: PUVMNode['zone'],
  type: PUVMNode['type'] = 'project',
  width = 150,
  height = 50
): PUVMNode => ({
  id,
  label,
  type,
  zone,
  x,
  y,
  width,
  height,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// Helper to create edges
const edge = (
  id: string,
  from: string,
  to: string,
  relation: PUVMEdge['relation'] = 'parent-child'
): PUVMEdge => ({
  id,
  fromNode: from,
  toNode: to,
  relation,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// =============================================================================
// NODES
// =============================================================================

const nodes: PUVMNode[] = [
  // === VALUE (Center) ===
  node('value-main-goal', 'Main Goal', 500, 300, 'value', 'project', 120, 60),
  node('value-milestone', 'Key Milestone', 500, 400, 'value', 'project', 120, 40),
  node('value-north-star', 'North Star', 500, 220, 'value', 'item', 100, 40),

  // === PHILOSOPHY (Left - Red) ===
  node('phil-root', 'Philosophy', 100, 300, 'philosophy', 'concept-zone', 100, 40),
  node('phil-framework-1', 'Framework A', 80, 380, 'philosophy'),
  node('phil-framework-2', 'Framework B', 80, 440, 'philosophy'),
  node('phil-theory', 'Core Theory', 150, 500, 'philosophy'),
  node('phil-principles', 'Guiding Principles', 200, 560, 'philosophy', 'item', 160, 40),
  node('phil-research', 'Research Notes', 80, 620, 'philosophy'),
  node('phil-proofs', 'Mathematical Proofs', 200, 680, 'philosophy', 'item', 160, 40),
  node('phil-paper-1', 'Paper Draft 1', 380, 680, 'philosophy', 'item'),
  node('phil-paper-2', 'Paper Draft 2', 80, 740, 'philosophy', 'item', 140, 40),
  node('phil-book-idea', 'Book Concept', 200, 200, 'philosophy', 'item', 140, 40),
  node('phil-thesis', 'Main Thesis', 200, 260, 'philosophy', 'item', 140, 40),

  // === UTILITY (Top - Green) ===
  node('util-root', 'Utility', 500, 50, 'utility', 'concept-zone', 80, 40),

  // Tools cluster
  node('util-tools', 'Dev Tools', 300, 100, 'utility'),
  node('util-tool-1', 'Tool Alpha', 200, 160, 'utility', 'item'),
  node('util-tool-2', 'Tool Beta', 300, 160, 'utility', 'item'),
  node('util-tool-3', 'Tool Gamma', 400, 160, 'utility', 'item'),
  node('util-lib-1', 'Library One', 350, 220, 'utility', 'item'),
  node('util-lib-2', 'Library Two', 450, 220, 'utility', 'item'),

  // Infrastructure cluster
  node('util-infra', 'Infrastructure', 700, 100, 'utility'),
  node('util-server', 'Server Setup', 620, 160, 'utility', 'item'),
  node('util-deploy', 'Deployment', 720, 160, 'utility', 'item'),
  node('util-ci', 'CI/CD Pipeline', 820, 160, 'utility', 'item'),
  node('util-monitoring', 'Monitoring', 720, 220, 'utility', 'item'),
  node('util-backup', 'Backup System', 620, 220, 'utility', 'item'),

  // Automation cluster
  node('util-auto', 'Automation', 500, 100, 'utility'),
  node('util-scripts', 'Scripts', 500, 160, 'utility', 'item'),
  node('util-workflows', 'Workflows', 580, 160, 'utility', 'item'),

  // === MARKETING (Right - Blue) ===
  node('mkt-root', 'Marketing', 900, 300, 'marketing', 'concept-zone', 100, 40),

  // Content cluster
  node('mkt-content', 'Content', 850, 380, 'marketing'),
  node('mkt-blog', 'Blog Posts', 780, 440, 'marketing', 'item'),
  node('mkt-videos', 'Video Series', 880, 440, 'marketing', 'item'),
  node('mkt-podcast', 'Podcast', 980, 440, 'marketing', 'item'),

  // Social cluster
  node('mkt-social', 'Social Media', 950, 380, 'marketing'),
  node('mkt-twitter', 'Twitter/X', 920, 500, 'marketing', 'item'),
  node('mkt-linkedin', 'LinkedIn', 1020, 500, 'marketing', 'item'),

  // Products cluster
  node('mkt-products', 'Products', 900, 200, 'marketing'),
  node('mkt-saas', 'SaaS App', 820, 260, 'marketing', 'item'),
  node('mkt-course', 'Online Course', 920, 260, 'marketing', 'item'),
  node('mkt-ebook', 'E-Book', 1020, 260, 'marketing', 'item'),

  // === PERSONAL (Top Right - Purple) ===
  node('pers-root', 'Personal', 750, -50, 'personal', 'concept-zone', 80, 40),

  // Life cluster
  node('pers-life', 'Life Goals', 650, 0, 'personal'),
  node('pers-health', 'Health', 580, 60, 'personal', 'item'),
  node('pers-fitness', 'Fitness', 650, 60, 'personal', 'item'),
  node('pers-mindfulness', 'Mindfulness', 720, 60, 'personal', 'item'),

  // Family cluster
  node('pers-family', 'Family', 850, 0, 'personal'),
  node('pers-time', 'Quality Time', 800, 60, 'personal', 'item'),
  node('pers-activities', 'Activities', 900, 60, 'personal', 'item'),

  // Growth cluster
  node('pers-growth', 'Growth', 750, -100, 'personal'),
  node('pers-learning', 'Learning', 680, -40, 'personal', 'item'),
  node('pers-skills', 'New Skills', 820, -40, 'personal', 'item'),
];

// =============================================================================
// EDGES
// =============================================================================

const edges: PUVMEdge[] = [
  // Philosophy internal
  edge('e-phil-1', 'phil-root', 'phil-framework-1'),
  edge('e-phil-2', 'phil-root', 'phil-framework-2'),
  edge('e-phil-3', 'phil-framework-1', 'phil-theory'),
  edge('e-phil-4', 'phil-framework-2', 'phil-theory'),
  edge('e-phil-5', 'phil-theory', 'phil-principles'),
  edge('e-phil-6', 'phil-research', 'phil-proofs'),
  edge('e-phil-7', 'phil-proofs', 'phil-paper-1'),
  edge('e-phil-8', 'phil-book-idea', 'phil-thesis'),

  // Utility internal
  edge('e-util-1', 'util-root', 'util-tools'),
  edge('e-util-2', 'util-root', 'util-infra'),
  edge('e-util-3', 'util-root', 'util-auto'),
  edge('e-util-4', 'util-tools', 'util-tool-1'),
  edge('e-util-5', 'util-tools', 'util-tool-2'),
  edge('e-util-6', 'util-tools', 'util-tool-3'),
  edge('e-util-7', 'util-tool-2', 'util-lib-1'),
  edge('e-util-8', 'util-tool-3', 'util-lib-2'),
  edge('e-util-9', 'util-infra', 'util-server'),
  edge('e-util-10', 'util-infra', 'util-deploy'),
  edge('e-util-11', 'util-infra', 'util-ci'),
  edge('e-util-12', 'util-deploy', 'util-monitoring'),
  edge('e-util-13', 'util-auto', 'util-scripts'),
  edge('e-util-14', 'util-auto', 'util-workflows'),

  // Marketing internal
  edge('e-mkt-1', 'mkt-root', 'mkt-content'),
  edge('e-mkt-2', 'mkt-root', 'mkt-social'),
  edge('e-mkt-3', 'mkt-root', 'mkt-products'),
  edge('e-mkt-4', 'mkt-content', 'mkt-blog'),
  edge('e-mkt-5', 'mkt-content', 'mkt-videos'),
  edge('e-mkt-6', 'mkt-content', 'mkt-podcast'),
  edge('e-mkt-7', 'mkt-social', 'mkt-twitter'),
  edge('e-mkt-8', 'mkt-social', 'mkt-linkedin'),
  edge('e-mkt-9', 'mkt-products', 'mkt-saas'),
  edge('e-mkt-10', 'mkt-products', 'mkt-course'),
  edge('e-mkt-11', 'mkt-products', 'mkt-ebook'),

  // Personal internal
  edge('e-pers-1', 'pers-root', 'pers-life'),
  edge('e-pers-2', 'pers-root', 'pers-family'),
  edge('e-pers-3', 'pers-root', 'pers-growth'),
  edge('e-pers-4', 'pers-life', 'pers-health'),
  edge('e-pers-5', 'pers-life', 'pers-fitness'),
  edge('e-pers-6', 'pers-life', 'pers-mindfulness'),
  edge('e-pers-7', 'pers-family', 'pers-time'),
  edge('e-pers-8', 'pers-family', 'pers-activities'),
  edge('e-pers-9', 'pers-growth', 'pers-learning'),
  edge('e-pers-10', 'pers-growth', 'pers-skills'),

  // Cross-zone connections (cosubstantial - peers that support each other)
  edge('e-cross-1', 'phil-framework-1', 'util-tools', 'cosubstantial'),
  edge('e-cross-2', 'util-tools', 'mkt-products', 'cosubstantial'),
  edge('e-cross-3', 'phil-thesis', 'mkt-content', 'cosubstantial'),

  // Value connections (everything connects to core goals)
  edge('e-val-1', 'phil-root', 'value-main-goal', 'dependency'),
  edge('e-val-2', 'util-root', 'value-main-goal', 'dependency'),
  edge('e-val-3', 'mkt-root', 'value-main-goal', 'dependency'),
  edge('e-val-4', 'value-main-goal', 'value-milestone'),
  edge('e-val-5', 'value-north-star', 'value-main-goal'),

  // Weak associations
  edge('e-weak-1', 'pers-learning', 'phil-research', 'weak'),
  edge('e-weak-2', 'pers-skills', 'util-tools', 'weak'),
  edge('e-weak-3', 'mkt-blog', 'phil-book-idea', 'weak'),
];

// =============================================================================
// CANVAS EXPORT
// =============================================================================

export const testCanvas: PUVMCanvas = {
  id: 'test-canvas',
  name: 'Example PUVM Graph',
  version: '1.0.0',
  nodes,
  edges,
  views: [],
  metadata: {},
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export default testCanvas;
