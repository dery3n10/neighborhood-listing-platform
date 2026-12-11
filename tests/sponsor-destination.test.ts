import { describe, expect, it } from "vitest";
import { validateSponsorDestination } from "../src/lib/sponsor-destination";

describe("sponsor destination", () => {
  it("accepts a valid HTTPS website", () => {
    expect(validateSponsorDestination("https://example.com/sponsors")).toEqual({
      ok: true,
      url: "https://example.com/sponsors",
    });
  });

  it.each(["http://example.com", "https://127.0.0.1", "not a URL"])(
    "rejects %s with the audit error",
    (value) => {
      expect(validateSponsorDestination(value)).toEqual({
        ok: false,
        error: {
          code: "INVALID_SPONSOR_URL",
          message: "Sponsor destination must be a valid HTTPS website.",
        },
      });
    },
  );
});
it("rejects a sponsor record with no website URL", () => {
  expect(validateSponsorDestination(null)).toEqual({
    ok: false,
    error: {
      code: "INVALID_SPONSOR_URL",
      message: "Sponsor destination must be a valid HTTPS website.",
    },
  });
});
