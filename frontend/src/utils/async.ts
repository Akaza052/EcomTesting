/**
 * Asynchronous delay helper used by mock frontend services and stores.
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

