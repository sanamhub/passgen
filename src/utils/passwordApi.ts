import {
  calculatePasswordStrength,
  generatePassword,
  getStrengthInfo,
  type PasswordOptions,
} from "./passwordGenerator";

export const MAX_LENGTH = 100;
const DEFAULT_LENGTH = 12;

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  // A password must never be served from a cache
  "Cache-Control": "no-store",
};

const respond = (status: number, payload: unknown) =>
  Response.json(payload, { status, headers });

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
export const handleApiRequest = ({ method, url }: Request): Response => {
  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (method !== "GET") return respond(405, { error: "Method not allowed" });
  const { pathname, searchParams } = new URL(url);
  if (!/\/generate\/?$/.test(pathname)) {
    return respond(404, { error: "Not found" });
  }

  const length = parseLength(searchParams.get("length"));
  if (length === null) {
    return respond(400, {
      error: `Invalid length. Must be between 1 and ${MAX_LENGTH}.`,
    });
  }

  const options = parseOptions(searchParams, length);
  const password = generatePassword(options);
  const score = calculatePasswordStrength(password, options);

  return respond(200, {
    password,
    strength: { score, label: getStrengthInfo(score).label },
    options,
  });
};
