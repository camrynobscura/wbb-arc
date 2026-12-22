import { describe, expect, it } from "vitest";
import { freshnessLine } from "./Footer";

describe("freshnessLine", () => {
  it("prefers the last completed game date, read as a calendar day (no UTC off-by-one)", () => {
    const f = freshnessLine({ lastScrapedAt: "2026-09-24T09:00:00.000Z", statsThrough: "2026-09-23" });
    expect(f).toEqual({ lead: "Stats through", day: "Sep 23, 2026", dateTime: "2026-09-23" });
  });

  it("falls back to the scrape time when the API has no game date (older builds, or none recorded)", () => {
    expect(freshnessLine({ lastScrapedAt: "2026-09-24T09:00:00.000Z", statsThrough: null })?.lead).toBe(
      "Data current as of",
    );
    expect(freshnessLine({ lastScrapedAt: "2026-09-24T09:00:00.000Z" })?.lead).toBe("Data current as of");
  });

  it("adds the end-of-season note under a game date once the API says the regular season is over", () => {
    const over = { lastScrapedAt: "2026-12-04T14:52:01.329Z", statsThrough: "2026-09-24", regularSeasonOver: true };
    expect(freshnessLine(over)).toEqual({
      lead: "Stats through",
      day: "Sep 24, 2026",
      dateTime: "2026-09-24",
      note: "End of regular season",
    });
    // During the season, before a phase is recorded, or from an older API: no note.
    for (const regularSeasonOver of [false, null, undefined]) {
      expect(freshnessLine({ ...over, regularSeasonOver })).not.toHaveProperty("note");
    }
    // Never under the fallback line: a run time isn't a game date.
    expect(freshnessLine({ ...over, statsThrough: null })).not.toHaveProperty("note");
  });

  it("is null with nothing to say — the chip hides rather than showing an empty line", () => {
    expect(freshnessLine(null)).toBeNull();
    expect(freshnessLine({ lastScrapedAt: null, statsThrough: null })).toBeNull();
    expect(freshnessLine({ lastScrapedAt: "garbage", statsThrough: "2026-9-3" })).toBeNull();
  });
});
