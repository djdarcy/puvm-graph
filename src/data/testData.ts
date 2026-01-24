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
  // === VALUE (Center) - y: 350-500, x: 400-650 ===
  node('value-main-goal', 'Main Goal', 450, 380, 'value', 'project', 120, 60),
  node('value-milestone', 'Key Milestone', 450, 480, 'value', 'project', 120, 40),
  node('value-north-star', 'North Star', 450, 300, 'value', 'item', 100, 40),

  // === PHILOSOPHY (Left - Red) - x: 0-350, y: 280-900 ===
  // Note: 15px vertical gap between nodes to account for 2px stroke width
  node('phil-root', 'Philosophy', 100, 380, 'philosophy', 'concept-zone', 100, 40),
  node('phil-framework-1', 'Framework A', 80, 465, 'philosophy'),
  node('phil-framework-2', 'Framework B', 80, 530, 'philosophy'),
  node('phil-theory', 'Core Theory', 150, 595, 'philosophy'),
  node('phil-principles', 'Guiding Principles', 200, 660, 'philosophy', 'item', 160, 40),
  node('phil-research', 'Research Notes', 80, 715, 'philosophy'),
  node('phil-proofs', 'Mathematical Proofs', 200, 780, 'philosophy', 'item', 160, 40),
  node('phil-paper-1', 'Paper Draft 1', 200, 835, 'philosophy', 'item'),
  node('phil-paper-2', 'Paper Draft 2', 80, 900, 'philosophy', 'item', 140, 40),
  node('phil-book-idea', 'Book Concept', 80, 300, 'philosophy', 'item', 140, 40),
  node('phil-thesis', 'Main Thesis', 240, 300, 'philosophy', 'item', 140, 40),

  // === UTILITY (Top - Green) - y: -200 to 200, spread across x ===
  // Note: 20px gaps to account for stroke width in rendered bounds
  node('util-root', 'Utility', 500, -140, 'utility', 'concept-zone', 80, 40),

  // Tools cluster (left of center)
  node('util-tools', 'Dev Tools', 280, -80, 'utility'),
  node('util-tool-1', 'Tool Alpha', 200, -10, 'utility', 'item'),
  node('util-tool-2', 'Tool Beta', 380, -10, 'utility', 'item'),
  node('util-tool-3', 'Tool Gamma', 560, -10, 'utility', 'item'),
  node('util-lib-1', 'Library One', 290, 60, 'utility', 'item'),
  node('util-lib-2', 'Library Two', 470, 60, 'utility', 'item'),

  // Automation cluster (center-right)
  node('util-auto', 'Automation', 820, -80, 'utility'),
  node('util-scripts', 'Scripts', 740, -10, 'utility', 'item'),
  node('util-workflows', 'Workflows', 920, -10, 'utility', 'item'),

  // Infrastructure cluster (right)
  node('util-infra', 'Infrastructure', 1200, -80, 'utility'),
  node('util-server', 'Server Setup', 1100, -10, 'utility', 'item'),
  node('util-deploy', 'Deployment', 1280, -10, 'utility', 'item'),
  node('util-ci', 'CI/CD Pipeline', 1460, -10, 'utility', 'item'),
  node('util-monitoring', 'Monitoring', 1190, 60, 'utility', 'item'),
  node('util-backup', 'Backup System', 1370, 60, 'utility', 'item'),

  // === MARKETING (Right - Blue) - x: 700-1300, y: 280-700 ===
  // Note: 20px gaps to account for stroke width in rendered bounds
  node('mkt-root', 'Marketing', 900, 440, 'marketing', 'concept-zone', 100, 40),

  // Content cluster
  node('mkt-content', 'Content', 850, 510, 'marketing'),
  node('mkt-blog', 'Blog Posts', 780, 580, 'marketing', 'item'),
  node('mkt-videos', 'Video Series', 960, 580, 'marketing', 'item'),
  node('mkt-podcast', 'Podcast', 1140, 580, 'marketing', 'item'),

  // Social cluster
  node('mkt-social', 'Social Media', 1040, 510, 'marketing'),
  node('mkt-twitter', 'Twitter/X', 960, 650, 'marketing', 'item'),
  node('mkt-linkedin', 'LinkedIn', 1140, 650, 'marketing', 'item'),

  // Products cluster (higher, separate from Utility)
  node('mkt-products', 'Products', 960, 300, 'marketing'),
  node('mkt-saas', 'SaaS App', 780, 370, 'marketing', 'item'),
  node('mkt-course', 'Online Course', 960, 370, 'marketing', 'item'),
  node('mkt-ebook', 'E-Book', 1140, 370, 'marketing', 'item'),

  // === PERSONAL (Top Right - Purple) - y: -350 to -150, x: 600-1700 ===
  // Note: 20px gaps to account for stroke width in rendered bounds
  node('pers-root', 'Personal', 1150, -330, 'personal', 'concept-zone', 80, 40),

  // Life cluster (left)
  node('pers-life', 'Life Goals', 720, -260, 'personal'),
  node('pers-health', 'Health', 620, -190, 'personal', 'item'),
  node('pers-fitness', 'Fitness', 800, -190, 'personal', 'item'),
  node('pers-mindfulness', 'Mindfulness', 980, -190, 'personal', 'item'),

  // Growth cluster (center)
  node('pers-growth', 'Growth', 1150, -260, 'personal'),
  node('pers-learning', 'Learning', 1160, -190, 'personal', 'item'),
  node('pers-skills', 'New Skills', 1340, -190, 'personal', 'item'),

  // Family cluster (right)
  node('pers-family', 'Family', 1540, -260, 'personal'),
  node('pers-time', 'Quality Time', 1520, -190, 'personal', 'item'),
  node('pers-activities', 'Activities', 1700, -190, 'personal', 'item'),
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
