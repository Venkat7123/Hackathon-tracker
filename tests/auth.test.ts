import { describe, expect, it } from "vitest";
import { safeNext, signSession, verifySession } from "@/lib/auth/session";
import { checkNewAccount, hashPassword, normalizeUsername, verifyPassword } from "@/lib/auth/password";
import { timeAgo } from "@/components/format";

const SECRET = "x".repeat(40);

describe("session cookie", () => {
  it("round-trips a signed payload", async () => {
    const v = await signSession({ u: "venkat", iat: 123 }, SECRET);
    expect(await verifySession(v, SECRET)).toEqual({ u: "venkat", iat: 123 });
  });

  it("rejects a tampered payload or signature", async () => {
    const v = await signSession({ u: "venkat", iat: 123 }, SECRET);
    const [body, sig] = v.split(".");
    const forged = Buffer.from(JSON.stringify({ u: "admin", iat: 123 })).toString("base64url");
    expect(await verifySession(`${forged}.${sig}`, SECRET)).toBeNull();
    expect(await verifySession(`${body}.${sig.slice(0, -2)}AA`, SECRET)).toBeNull();
  });

  it("rejects a cookie signed with another secret, and junk", async () => {
    const v = await signSession({ u: "venkat", iat: 1 }, "y".repeat(40));
    expect(await verifySession(v, SECRET)).toBeNull();
    for (const junk of [undefined, null, "", "abc", "a.b.c", "!!.??"]) expect(await verifySession(junk, SECRET)).toBeNull();
  });
});

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/archived")).toBe("/archived");
    expect(safeNext("/team?x=1")).toBe("/team?x=1");
  });
  it("drops off-site or odd targets", () => {
    for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "/login"]) expect(safeNext(bad)).toBe("/");
  });
});

describe("passwords", () => {
  it("verifies the right password only", async () => {
    const stored = await hashPassword("correct horse");
    expect(stored.startsWith("scrypt$")).toBe(true);
    expect(stored).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", stored)).toBe(true);
    expect(await verifyPassword("wrong horse", stored)).toBe(false);
    expect(await verifyPassword("correct horse", "garbage")).toBe(false);
  });

  it("salts each hash", async () => {
    expect(await hashPassword("same-password")).not.toBe(await hashPassword("same-password"));
  });

  it("validates new accounts", () => {
    expect(normalizeUsername("  Arun ")).toBe("arun");
    expect(checkNewAccount("arun", "12345678")).toBeNull();
    expect(checkNewAccount("a", "12345678")).toMatch(/Names are/);
    expect(normalizeUsername(" Code  Crew ")).toBe("code-crew");
    expect(checkNewAccount("code-crew", "12345678")).toBeNull();
    expect(checkNewAccount("arun@kumar", "12345678")).toMatch(/Names are/);
    expect(checkNewAccount("arun", "short")).toMatch(/at least 8/);
    expect(checkNewAccount("arun", undefined)).toMatch(/at least 8/);
  });
});

describe("timeAgo", () => {
  const now = Date.parse("2026-12-07T12:00:00Z");
  it("reads naturally", () => {
    expect(timeAgo("2026-12-07T11:59:40Z", now)).toBe("just now");
    expect(timeAgo("2026-12-07T11:55:00Z", now)).toBe("5m ago");
    expect(timeAgo("2026-12-07T09:00:00Z", now)).toBe("3h ago");
    expect(timeAgo("2026-12-05T12:00:00Z", now)).toBe("2d ago");
    expect(timeAgo("2026-11-20T12:00:00Z", now)).toBe("20 Nov");
    expect(timeAgo("nope", now)).toBe("");
  });
});
