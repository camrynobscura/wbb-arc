/** How the eight stats are shown, and where the headshots come from. */

export interface StatDef {
  key: "pts" | "reb" | "ast" | "stl" | "blk" | "fgp" | "tpp" | "tsPct";
  short: string;
  label: string;
  /** Whether the stat is a percentage (rendered as e.g. "43.2%") vs. a raw count. */
  pct: boolean;
  /** A one-line explanation for the stat's tooltip. A phrase: capitalized, with no closing period (the
      tooltip adds one, InfoTip's `asSentence`, and so does `statDescBody` for the stat detail). The wording
      follows ESPN's own stat descriptions (the `descriptions` in its stats feed, read 2026-10-04), recast
      around "the player"; ESPN has none for true shooting %, which is computed here. */
  desc: string;
}

export const STATS: StatDef[] = [
  {
    key: "pts",
    short: "PTS",
    label: "Points",
    pct: false,
    desc: "Points — the average number of points the player scores per game",
  },
  {
    key: "reb",
    short: "REB",
    label: "Rebounds",
    pct: false,
    desc: "Rebounds — the average number of times per game the player gets possession of the ball after a missed shot",
  },
  {
    key: "ast",
    short: "AST",
    label: "Assists",
    pct: false,
    desc: "Assists — the average number of times per game the player's pass leads to a teammate's score",
  },
  {
    key: "stl",
    short: "STL",
    label: "Steals",
    pct: false,
    desc: "Steals — the average number of times per game the player forces a turnover by intercepting or deflecting a pass or dribble",
  },
  {
    key: "blk",
    short: "BLK",
    label: "Blocks",
    pct: false,
    desc: "Blocks — the average number of times per game the player legally deflects an opponent's field goal attempt",
  },
  {
    key: "fgp",
    short: "FG%",
    label: "Field Goal %",
    pct: true,
    desc: "Field goal % — the ratio of the player's field goals made to field goals attempted",
  },
  {
    key: "tpp",
    short: "3P%",
    label: "3-Point %",
    pct: true,
    desc: "Three-point % — the ratio of the player's three-point field goals made to three-point field goals attempted",
  },
  // The one advanced stat shown: higher is better and it has a league average, so it works in every mode.
  {
    key: "tsPct",
    short: "TS%",
    label: "True Shooting %",
    pct: true,
    desc: "True shooting % — a measure of the player's shooting efficiency that counts two-point shots, three-point shots and free throws",
  },
];

/**
 * A player's ESPN headshot for a photo `size` CSS px tall, best source first: ESPN's image resizer at the
 * size it's shown (3× for sharp phone screens), then the full 600×436 original in case the resizer fails.
 * The originals are ~280 KB each, 5.5 MB on the landing page at 40px (Lighthouse).
 * The resizer (`combiner`) is what ESPN's own site uses; like the headshot path, it isn't documented. It
 * answers 404 for a missing headshot, as the original does, so the initials fallback still fires.
 * `scale=crop` crops rather than stretches a photo that isn't 600×436 (without it, a mismatched shape is
 * squashed — checked 2026-09-28).
 */
export function photoUrls(espnId: string, size: number): [resized: string, original: string] {
  // Encoded: the id comes from the API (digits, so the URL is unchanged), but an odd one could
  // otherwise add its own parameters to the resizer's query ("&w=…") or path segments.
  const path = `/i/headshots/wnba/players/full/${encodeURIComponent(espnId)}.png`;
  const h = size * 3;
  const w = Math.round((h * 600) / 436);
  return [`https://a.espncdn.com/combiner/i?img=${path}&w=${w}&h=${h}&scale=crop`, `https://a.espncdn.com${path}`];
}

/** The description without its "Name — " lead-in, capitalized and closed with a period, for the stat
    detail, whose title already says the name. "Points — the average number of points the player scores per
    game" → "The average number of points the player scores per game." */
export function statDescBody(desc: string): string {
  const body = desc.replace(/^[^—]+—\s*/, "");
  return body.charAt(0).toUpperCase() + body.slice(1) + (body.endsWith(".") ? "" : ".");
}
