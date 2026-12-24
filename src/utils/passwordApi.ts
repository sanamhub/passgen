import {
  calculatePasswordStrength,
  generatePassword,
  getStrengthInfo,
  type PasswordOptions,
} from "./passwordGenerator";

export const MAX_LENGTH = 100;
const DEFAULT_LENGTH = 12;

export type ApiResponse = {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
};

const headers: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
  // A password must never be served from a cache
  "Cache-Control": "no-store",
};

const respond = (statusCode: number, payload?: unknown): ApiResponse => ({
  statusCode,
  headers,
  body: payload === undefined ? "" : JSON.stringify(payload),
});

const parseLength = (value: string | null): number | null => {
  if (!value) return DEFAULT_LENGTH;
  if (!/^\d{1,3}$/.test(value)) return null;

  const length = Number(value);
  return length >= 1 && length <= MAX_LENGTH ? length : null;
};

const parseOptions = (
  query: URLSearchParams,
  length: number
): PasswordOptions => {
  const mode = query.get("characterMode");
  const easyToSay = mode === "easyToSay";
  const easyToRead = mode === "easyToRead";
  // The character type switches only apply outside the easy modes
  const enabled = (name: string) =>
    easyToSay || easyToRead || query.get(name) !== "false";

  return {
    length,
    uppercase: enabled("uppercase"),
    lowercase: enabled("lowercase"),
    numbers: enabled("numbers"),
    symbols: enabled("symbols"),
    easyToSay,
    easyToRead,
  };
};

/** The public password API, independent of the server that hosts it. */
export const handleApiRequest = (method: string, url: URL): ApiResponse => {
  if (method === "OPTIONS") return respond(204);
  if (method !== "GET") return respond(405, { error: "Method not allowed" });
  if (!/\/generate\/?$/.test(url.pathname)) {
    return respond(404, { error: "Not found" });
  }

  const length = parseLength(url.searchParams.get("length"));
  if (length === null) {
    return respond(400, {
      error: `Invalid length. Must be between 1 and ${MAX_LENGTH}.`,
    });
  }

  const options = parseOptions(url.searchParams, length);
  const password = generatePassword(options);
  const score = calculatePasswordStrength(password, options);

  return respond(200, {
    password,
    strength: { score, label: getStrengthInfo(score).label },
    options,
  });
};
