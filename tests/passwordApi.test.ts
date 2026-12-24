import { describe, expect, it } from "vitest";
import { handler } from "../netlify/functions/api";

const call = async (path: string, httpMethod = "GET") => {
  const response = await handler({
    httpMethod,
    rawUrl: `https://example.test${path}`,
  });
  return { ...response, json: response.body && JSON.parse(response.body) };
};

describe("password API", () => {
  it("returns a 12 character password by default, never cached", async () => {
    const { statusCode, headers, json } = await call("/api/generate");

    expect(statusCode).toBe(200);
    expect(headers).toMatchObject({
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    });
    expect(json.password).toHaveLength(12);
    expect(json.strength.label).toBeTruthy();
  });

  it("honours length and character switches on the function path", async () => {
    const { json } = await call(
      "/.netlify/functions/api/generate?length=30&symbols=false&numbers=false"
    );

    expect(json.password).toMatch(/^[A-Za-z]{30}$/);
    expect(json.options).toMatchObject({ length: 30, symbols: false });
  });

  it("ignores the switches in an easy mode", async () => {
    const { json } = await call(
      "/api/generate?characterMode=easyToSay&uppercase=false"
    );

    expect(json.options).toMatchObject({ easyToSay: true, uppercase: true });
    expect(json.password).toMatch(/^[A-Za-z]{12}$/);
  });

  it.each(["0", "101", "abc", "12abc", "-1", "1e3", "99999999999"])(
    "rejects a length of %s",
    async (length) => {
      expect((await call(`/api/generate?length=${length}`)).statusCode).toBe(
        400
      );
    }
  );

  it.each([
    ["OPTIONS", "/api/generate", 204],
    ["POST", "/api/generate", 405],
    ["GET", "/api/other", 404],
    ["GET", "/api/generated-things", 404],
  ])("answers %s %s with %i", async (method, path, status) => {
    expect((await call(path, method)).statusCode).toBe(status);
  });
});
