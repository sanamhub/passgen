const UINT32_RANGE = 2 ** 32;

/** Uniform integer in [0, max) from the platform CSPRNG, without modulo bias. */
export const randomInt = (max: number): number => {
  if (!Number.isInteger(max) || max < 1 || max > UINT32_RANGE) {
    throw new RangeError(`max must be an integer between 1 and ${UINT32_RANGE}`);
  }

  // Values at or above the largest multiple of max would favour low results.
  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % max;
};

/** Fisher-Yates shuffle, in place. */
export const shuffle = <T>(items: T[]): T[] => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};
