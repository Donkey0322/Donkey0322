import { expect, test } from "@playwright/test";

for (const phone of [false, true]) {
  test.describe(phone ? "Phone" : "Desktop", () => {
    test.use({
      viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      hasTouch: phone,
    });

    test("collect six seals, revisit moonlight and download a postcard", async ({ page }, info) => {
      test.slow();
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      const button = (name: string) => page.getByRole("button", { name, exact: true });
      const press = (name: string) => phone ? button(name).tap() : button(name).click();
      const picker = page.getByRole("button", { name: /^Season:/ });
      async function choose(scene: string) {
        await picker.click();
        await press("Switch to " + scene);
        await expect(picker).toHaveAccessibleName("Season: " + scene);
      }
      const capture = async (name: string) => {
        if (["spring", "summer", "autumn", "winter"].includes(name)) {
          await page.evaluate(() => {
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          });
        }
        await page.screenshot({ path: info.outputPath(name + ".png") });
      };
      await page.clock.setFixedTime(new Date("2026-07-15T12:00:00Z"));
      await page.goto("/#explore");
      await expect(button("Call the dragonfly")).toBeVisible();
      await expect(button("Open Pond Passport")).toHaveCount(0);
      const header = page.locator('[data-scene="explore"] header');
      await expect(header.getByRole("link", { name: "Résumé" })).toHaveAttribute("href", "/resume");
      await expect(header.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "#contact");
      await picker.click();
      await expect(button("Switch to Moonlit Night")).toHaveCount(0);
      await capture("menu");
      await expect(page.getByRole("group", { name: "Season" })).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(picker).toBeFocused();
      await press("Call the dragonfly");
      await capture("summer");
      await press("Release the dragonfly");
      await choose("Spring");
      await press("Shake the cherry blossoms");
      await capture("spring");
      await choose("Autumn");
      const autumn = page.locator('[data-season-play="autumn"]');
      const hedgehog = autumn.locator("[data-autumn-hedgehog]");
      await expect(hedgehog).toHaveCSS("opacity", "0");
      const dryBank = await autumn.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return {
          x: bounds.left + bounds.width * 0.94,
          y: bounds.top + bounds.height * 0.91,
        };
      });
      if (phone) await page.touchscreen.tap(dryBank.x, dryBank.y);
      else await page.mouse.click(dryBank.x, dryBank.y);
      await expect(autumn.locator("[data-cleared=true]")).toHaveCount(0);
      for (let i = 0; i < 3; i++) await press("Brush aside the leaves");
      await expect(button("Cover the hedgehog")).toBeVisible();
      await expect(hedgehog).toHaveCSS("opacity", "1");
      await expect(autumn.getByRole("status")).toHaveText("A hedgehog is hiding in the leaves.");
      await capture("autumn");
      await choose("Winter");
      const roll = button("Roll a snowball");
      if (phone) await roll.tap();
      else await roll.press("Space");
      await press("Stack the snowballs");
      await press("Wrap the snowman's scarf");
      await expect(button("Build another snowman")).toBeVisible();
      await capture("winter");
      for (let i = 0; i < 3; i++) await press("Make the frog jump");
      await press("Read the message in a bottle");
      await expect(page.getByRole("dialog")).toContainText("résumé");
      await press("Fold it back");
      await expect(button("Read the message in a bottle")).toBeFocused();
      await press("Read the message in a bottle");
      await expect(page.getByRole("dialog")).toContainText("office");
      await press("Fold it back");
      await page.getByRole("link", { name: "Intro" }).click();
      await capture("intro");
      await press("Drink tea");
      await press("Refill tea");
      await press("Bounce the shuttlecock");
      await press("Turn the porcelain vase");
      await press("Open laptop");
      await press("whoami");
      await expect(page.locator("output")).toContainText("Yun-Chen Lee");
      await press("Close terminal");
      await press("Back to pond");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      for (let i = 0; i < 3; i++) await button("Feed the koi").press("Enter");
      await press("Catch the golden koi");
      await expect(picker).toHaveAccessibleName("Season: Moonlit Night");
      await page.reload();
      await expect(picker).toHaveAccessibleName("Season: Moonlit Night");
      await expect(page.locator("html")).toHaveAttribute("data-season", "winter");
      await expect(page.locator("[data-moon-reflection]")).toBeVisible();
      await capture("moon");
      await choose("Spring");
      await expect(page.locator("[data-moon-reflection]")).toHaveCount(0);
      await choose("Moonlit Night");
      await press("Open Pond Passport");
      await expect(page.locator("[data-imprint][data-earned=true]")).toHaveCount(6);
      await capture("passport");
      await press("Claim your postcard");
      await page.getByLabel("Nickname").fill("Donkey");
      await expect(button("Download PNG")).toBeEnabled();
      await capture("postcard");
      const download = page.waitForEvent("download");
      await press("Download PNG");
      const png = await download;
      expect(png.suggestedFilename()).toBe("pond-night.png");
      await png.saveAs(info.outputPath("pond-night.png"));
      await page.getByLabel("Postcard scene").selectOption("spring");
      await expect(button("Download PNG")).toBeEnabled();
      await capture("spring-card");
      await press("Close passport");
      await expect(button("Open Pond Passport")).toBeFocused();
      expect(errors).toEqual([]);
    });
  });
}

test("local storage unavailable still allows collecting stamps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("Storage disabled"); };
    Storage.prototype.setItem = () => { throw new Error("Storage disabled"); };
  });
  await page.goto("/#explore");
  await page.getByRole("button", { name: "Read the message in a bottle" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Open Pond Passport" }).click();
  await expect(page.locator("[data-imprint][data-earned=true]")).toHaveCount(1);
});

test("portrait icons are served for both routes", async ({ page }) => {
  for (const path of ["/", "/resume"]) {
    await page.goto(path);
    for (const selector of ['link[rel="icon"][href*="favicon.ico"]','link[rel="apple-touch-icon"]']) {
      const url = await page.locator(selector).first().getAttribute("href");
      const response = await page.request.get(url!);
      expect(response.ok()).toBeTruthy();
      expect((await response.body()).length).toBeGreaterThan(10000);
    }
  }
});

test("a golden visitor brings moonlight with motion on", async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#explore");
  await expect(page.getByRole("button", { name: "Pause motion" })).toBeVisible();
  const feed = page.getByRole("button", { name: "Feed the koi" });
  for (let i=0; i<3; i++) await feed.click({position: {x:405,y:430}});
  const gold = page.getByRole("button", { name: "Catch the golden koi" });
  await expect(gold).toBeInViewport();
  await expect(gold).toBeVisible();
  await gold.focus();
  await page.screenshot({ path: info.outputPath("gold.png") });
  await gold.press("Enter");
  await expect(page.locator("[data-moonlight]")).toBeVisible();
  await expect(page.locator("[data-glints]")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("night.png") });
  await page.getByRole("button", { name: "Season: Moonlit Night" }).click();
  await page.mouse.click(402,432);
  await expect(page.getByRole("group", { name: "Season" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Season: Moonlit Night" })).toBeVisible();
});
