import { expect, openPlayer, test } from "./support";

// The narrowest phone layout WCAG asks for (1.4.10): the page never scrolls sideways; wide content scrolls in its
// own box.
test.use({ viewport: { width: 320, height: 640 } });

const sideways = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("the landing page fits 320px", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await sideways(page)).toBe(0);
});

// A plate's label sits on its border and never wraps, so a plate narrower than its label lets the label run past
// it, and the label's own box grows to fit, so only a comparison with the plate sees it. The plates' breakpoints are
// in em, so the text size is swept at each width: together they cover stat sections from about 9em to 35em wide,
// across every breakpoint. Nothing sets the root's font size, so a percentage there acts like the browser's text-size
// setting.
for (const [plates, slug] of [
  [4, "aja-wilson"],
  [3, "michelle-campbell-120"], // two seasons, neither ranked: no Best rank plate
] as const) {
  test(`${plates} plates' labels stay inside their plates at 320–1280px and 100–200% text`, async ({ page }) => {
    await openPlayer(page, slug);
    await expect(page.locator(".cs-plate")).toHaveCount(plates);
    await page.evaluate(() => document.fonts.ready);
    const overflows: string[] = [];
    const rowCounts = new Set<number>();
    for (const width of [320, 390, 480, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const seen = await page.evaluate((width) => {
        const root = document.documentElement;
        const out: { overflows: string[]; rows: number[] } = { overflows: [], rows: [] };
        for (let size = 100; size <= 200; size += 2) {
          root.style.fontSize = `${size}%`;
          const tops = new Set<number>();
          for (const plate of document.querySelectorAll(".cs-plate")) {
            const p = plate.getBoundingClientRect();
            const k = plate.querySelector(".cs-k")!.getBoundingClientRect();
            tops.add(Math.round(p.top));
            if (k.left < p.left - 0.5 || k.right > p.right + 0.5) {
              out.overflows.push(
                `${width}px, ${size}%: "${plate.querySelector(".cs-k [aria-hidden]")!.textContent}" by ${Math.round(k.right - p.right)}px`,
              );
            }
          }
          out.rows.push(tops.size);
        }
        root.style.fontSize = "";
        return out;
      }, width);
      overflows.push(...seen.overflows);
      for (const r of seen.rows) rowCounts.add(r);
    }
    expect(overflows).toEqual([]);
    // Proof the sweep reached every layout: one row, two rows, one plate per row.
    expect([...rowCounts].sort()).toEqual(plates === 4 ? [1, 2, 4] : [1, 2, 3]);
  });
}

test("a player page fits 320px, the heatmap scrolling inside its own box", async ({ page }) => {
  await openPlayer(page, "aja-wilson/fgp");
  await expect(page.getByRole("table")).toBeVisible();
  expect(await sideways(page)).toBe(0);
  const grid = await page.locator(".hm-scroll").evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(grid).toBeGreaterThan(0);
});
