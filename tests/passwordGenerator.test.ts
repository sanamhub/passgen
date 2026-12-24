import { describe, expect, it } from "vitest";
import {
  calculatePasswordStrength,
  characterClasses,
  generatePassword,
  getStrengthInfo,
  type PasswordOptions,
} from "../src/utils/passwordGenerator";

const options = (overrides: Partial<PasswordOptions> = {}): PasswordOptions => ({
  length: 12,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  easyToSay: false,
  easyToRead: false,
  ...overrides,
});

describe("generatePassword", () => {
  it.each([
    ["all classes", options({ length: 4 })],
    ["no symbols", options({ length: 3, symbols: false })],
    ["easy to say", options({ length: 2, easyToSay: true })],
    ["easy to read", options({ length: 3, easyToRead: true })],
  ])("contains every chosen class: %s", (_, chosen) => {
    const classes = characterClasses(chosen);

    for (let i = 0; i < 300; i++) {
      const password = generatePassword(chosen);

      expect(password).toHaveLength(chosen.length);
      for (const chars of classes) {
        expect([...password].some((c) => chars.includes(c))).toBe(true);
      }
      expect([...password].every((c) => classes.join("").includes(c))).toBe(
        true
      );
    }
  });

  it("keeps the length when it is shorter than the number of classes", () => {
    expect(generatePassword(options({ length: 1 }))).toHaveLength(1);
  });

  it("falls back to lowercase when nothing is selected", () => {
    const password = generatePassword(
      options({
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
      })
    );

    expect(password).toMatch(/^[a-z]{12}$/);
  });

  it("leaves out look alike characters in the easy to read mode", () => {
    const password = generatePassword(
      options({ length: 500, easyToRead: true })
    );

    expect(password).not.toMatch(/[IOlo01]/);
  });
});

describe("strength", () => {
  it("is zero for no password", () => {
    expect(calculatePasswordStrength("", options())).toBe(0);
  });

  it("scores long mixed passwords above short simple ones", () => {
    expect(calculatePasswordStrength("abcd", options())).toBeLessThan(
      calculatePasswordStrength("Abcdefgh1234!@#$wxyz", options())
    );
  });

  it.each([
    [10, "Weak"],
    [45, "Fair"],
    [70, "Good"],
    [90, "Strong"],
  ])("labels a score of %i as %s", (score, label) => {
    expect(getStrengthInfo(score).label).toBe(label);
  });
});
