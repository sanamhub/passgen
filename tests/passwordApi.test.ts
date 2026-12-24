import { describe, expect, it, vi } from "vitest";
import worker from "../worker/index";

const call = async (path: string, method = "GET") => {
  const response = worker.fetch(
    new Request(`https://passgen.sanam.me${path}`, { method })
  );
  const body = await response.text();
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers),
    json: body && JSON.parse(body),
  };
};

describe("password API", () => {
  it("returns a 12 character password by default, never cached", async () => {
    const { status, headers, json } = await call("/api/generate");

    expect(status).toBe(200);
    expect(headers).toMatchObject({
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "content-type": "application/json",
    });
    expect(json.password).toHaveLength(12);
    expect(json.strength.label).toBeTruthy();
  });

  it("honours length and character switches", async () => {
    const { json } = await call(
      "/api/generate?length=30&symbols=false&numbers=false"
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
      expect((await call(`/api/generate?length=${length}`)).status).toBe(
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
    expect((await call(path, method)).status).toBe(status);
  });

  it("answers 500 without details when generation fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(crypto, "getRandomValues").mockImplementation(() => {
      throw new Error("no entropy");
    });

    const { status, json } = await call("/api/generate");
    vi.restoreAllMocks();

    expect(status).toBe(500);
    expect(json).toEqual({ error: "Internal Server Error" });
  });
});
