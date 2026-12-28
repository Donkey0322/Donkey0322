import { expect, test } from "@playwright/test";

const goldenKoi = "Catch the golden koi";

for (const phone of [false, true]) {
  test.describe(phone ? "Phone gold koi" : "Desktop gold koi", () => {
    test.use({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 940, height: 590 },
      hasTouch: phone,
    });

    test("swims into view and can be caught at its moving position", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/#explore");
      await expect(page.locator("canvas[data-gold-ready]")).toBeAttached({
        timeout: 30_000,
      });
      const feed = page.getByRole("button", { name: "Feed the koi" });
      for (let i = 0; i < 3; i++) await feed.press("Enter");
      const gold = page.locator(`button[aria-label="${goldenKoi}"]`);
      await expect(gold).toBeAttached();
      await expect(gold).toHaveCount(1);
      await expect(gold).toBeVisible();

      const start = await gold.boundingBox();
      expect(start).not.toBeNull();
      await expect
        .poll(async () => {
          const box = await gold.boundingBox();
          return box && start
            ? Math.hypot(box.x - start.x, box.y - start.y)
            : 0;
        })
        .toBeGreaterThan(18);
      const point = await gold.evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        return {
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height / 2,
        };
      });
      if (phone) await page.touchscreen.tap(point.x, point.y);
      else await page.mouse.click(point.x, point.y);

      await expect(page.locator("[data-moonlight]")).toBeVisible();
      await expect(gold).toHaveCount(0);
    });
  });
}

test("a timed visitor remains in the pond when the player feeds the koi", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize({ width: 680, height: 420 });
  await page.clock.install();
  await page.goto("/#explore");
  await expect(page.locator("canvas[data-gold-ready]")).toBeAttached({
    timeout: 30_000,
  });
  const gold = page.locator(`button[aria-label="${goldenKoi}"]`);
  await page.clock.fastForward(46_100);
  await expect(gold).toBeVisible();
  const visitor = await gold.elementHandle();
  const feed = page.getByRole("button", { name: "Feed the koi" });
  for (let i = 0; i < 4; i++) await feed.press("Enter");
  expect(await visitor?.evaluate((button) => button.isConnected)).toBe(true);
  await expect(gold).toHaveCount(1);
});

test("the gold koi is still catchable without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof getContext>
    ) {
      if (args[0] === "webgl") return null;
      return getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.goto("/#explore");
  const feed = page.getByRole("button", { name: "Feed the koi" });
  for (let i = 0; i < 3; i++) await feed.press("Enter");
  await page.getByRole("button", { name: goldenKoi }).press("Enter");
  await expect(page.locator("[data-moonlight]")).toBeVisible();
});
