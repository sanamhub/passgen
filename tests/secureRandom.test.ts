import { afterEach, describe, expect, it, vi } from "vitest";
import { randomInt, shuffle } from "../src/utils/secureRandom";

/** Makes the random source return the given 32 bit values in turn. */
const feed = (...values: number[]) =>
  vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
    (array as Uint32Array)[0] = values.shift()!;
    return array;
  });

afterEach(() => vi.restoreAllMocks());

describe("randomInt", () => {
  it("rejects values that would introduce modulo bias", () => {
    // 2^32 % 10 is 6, so the top six values must be drawn again
    const source = feed(4294967295, 4294967290, 4294967289);

    expect(randomInt(10)).toBe(9);
    expect(source).toHaveBeenCalledTimes(3);
  });

  it("never uses Math.random", () => {
    const insecure = vi.spyOn(Math, "random");

    randomInt(62);

    expect(insecure).not.toHaveBeenCalled();
  });

  it.each([0, -1, 1.5, 2 ** 32 + 1])("rejects a max of %s", (max) => {
    expect(() => randomInt(max)).toThrow(RangeError);
  });
});

describe("shuffle", () => {
  it("reaches every ordering about equally often", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 6000; i++) {
      const order = shuffle(["a", "b", "c"]).join("");
      counts.set(order, (counts.get(order) ?? 0) + 1);
    }

    expect(counts.size).toBe(6);
    for (const count of counts.values()) {
      // Expected 1000 each; the bounds are more than 6 standard deviations out
      expect(count).toBeGreaterThan(800);
      expect(count).toBeLessThan(1200);
    }
  });
});
