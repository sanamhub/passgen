import { randomInt, shuffle } from "./secureRandom";

// Character sets for password generation
const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
const numberChars = "0123456789";
const symbolChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

// Pronounceable character sets
const easyToSayChars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const easyToReadChars =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

export type PasswordOptions = {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  easyToSay: boolean;
  easyToRead: boolean;
};

/**
 * The character classes a password draws from. Every class listed here appears
 * at least once in a password that is long enough to hold them all.
 */
export const characterClasses = (options: PasswordOptions): string[] => {
  if (options.easyToSay) return splitByClass(easyToSayChars);
  if (options.easyToRead) return splitByClass(easyToReadChars);

  const selected = [
    options.uppercase && uppercaseChars,
    options.lowercase && lowercaseChars,
    options.numbers && numberChars,
    options.symbols && symbolChars,
  ].filter((chars): chars is string => Boolean(chars));

  // If no character types are selected, default to lowercase
  return selected.length > 0 ? selected : [lowercaseChars];
};

const splitByClass = (chars: string): string[] =>
  [/[A-Z]/g, /[a-z]/g, /[0-9]/g]
    .map((pattern) => (chars.match(pattern) ?? []).join(""))
    .filter(Boolean);

const pick = (chars: string): string => chars[randomInt(chars.length)];

export const generatePassword = (options: PasswordOptions): string => {
  const classes = characterClasses(options);
  const pool = classes.join("");

  // One from each class, or a random subset of classes for very short passwords
  const required = shuffle([...classes]).slice(0, options.length).map(pick);
  const rest = Array.from({ length: options.length - required.length }, () =>
    pick(pool)
  );

  return shuffle([...required, ...rest]).join("");
};

// Calculate password strength from 0 to 100
export const calculatePasswordStrength = (
  password: string,
  options: PasswordOptions
): number => {
  if (!password) return 0;

  const length = password.length;
  let strength = 0;

  // Base strength from length (up to 40 points)
  strength += Math.min(40, length * 2);

  // Character variety (up to 60 points)
  let varietyScore = 0;

  if (/[A-Z]/.test(password)) varietyScore += 15;
  if (/[a-z]/.test(password)) varietyScore += 15;
  if (/[0-9]/.test(password)) varietyScore += 15;
  if (/[^A-Za-z0-9]/.test(password)) varietyScore += 15;

  strength += varietyScore;

  // Simplicity penalty
  if (options.easyToSay || options.easyToRead) {
    strength = Math.round(strength * 0.8);
  }

  return Math.min(100, Math.round(strength));
};

// Get strength classification and color
export const getStrengthInfo = (
  strength: number
): { label: string; color: string } => {
  if (strength < 30) {
    return { label: "Weak", color: "#E53935" }; // Red
  } else if (strength < 60) {
    return { label: "Fair", color: "#FFA726" }; // Orange
  } else if (strength < 80) {
    return { label: "Good", color: "#FDD835" }; // Yellow
  } else {
    return { label: "Strong", color: "#00A67E" }; // Green
  }
};
