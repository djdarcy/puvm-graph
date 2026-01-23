/**
 * Data Export Module
 *
 * Conditionally exports test data based on environment configuration.
 * - Production builds: Always use public test data
 * - Development: Use VITE_USE_PRIVATE_DATA env var or runtime toggle
 *
 * Usage:
 *   import { getTestData, isPrivateDataAvailable } from '@/data';
 */

import { PUVMCanvas } from '@/models/types';
import { testCanvas as publicTestCanvas } from './testData';
import { testCanvas as privateTestCanvas } from './testData-private';

/**
 * Check if private test data is available
 * In production, this always returns false (tree-shaken)
 */
export const isPrivateDataAvailable = (): boolean => {
  return import.meta.env.DEV && privateTestCanvas !== null;
};

/**
 * Check if private data should be used based on env var
 */
export const shouldUsePrivateData = (): boolean => {
  return (
    import.meta.env.DEV &&
    import.meta.env.VITE_USE_PRIVATE_DATA === 'true' &&
    privateTestCanvas !== null
  );
};

/**
 * Get the appropriate test data based on environment
 * @param forcePrivate - Override env var and use private data (dev only)
 */
export const getTestData = (forcePrivate?: boolean): PUVMCanvas => {
  // In dev mode, allow forcing private data via parameter
  if (import.meta.env.DEV && forcePrivate && privateTestCanvas) {
    return privateTestCanvas;
  }

  // In dev mode, check env var
  if (shouldUsePrivateData()) {
    return privateTestCanvas;
  }

  // Default to public data
  return publicTestCanvas;
};

/**
 * Get both datasets for toggle functionality (dev only)
 */
export const getTestDatasets = (): {
  public: PUVMCanvas;
  private: PUVMCanvas | null;
} => ({
  public: publicTestCanvas,
  private: import.meta.env.DEV ? privateTestCanvas : null,
});

// Default export for simple usage
export default getTestData;
