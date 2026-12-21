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
      await expect(page.locator('[data-dragonfly="following"] [data-fly-actor]')).toBeVisible();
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
      await expect(page.locator('[data-dragonfly="perched"] [data-fly-actor]')).toBeVisible();
      await capture("summer");
      await press("Release the dragonfly");
      await expect(page.locator('[data-dragonfly="following"] [data-fly-actor]')).toBeVisible();
      await choose("Spring");
      await press("Shake the cherry blossoms");
      await capture("spring");
      await choose("Autumn");
      await press("Send an autumn breeze");
      await capture("autumn");
      await choose("Winter");
      const greet = button("Greet the bird");
      const hasWinter = () => page.evaluate(() =>
        JSON.parse(localStorage.getItem("portfolio:pond:v1") ?? "{}").found?.includes("winter") ?? false);
      expect(await hasWinter()).toBe(false);
      if (phone) await greet.tap();
      else await greet.press("Space");
      await expect.poll(hasWinter).toBe(true);
      await expect(greet).toBeEnabled();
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

test("autumn gust and winter berry impact award progress only after the active motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof getContext>) {
      return args[0] === "webgl" ? null : getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.clock.install({ time: new Date("2026-10-15T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-10-15T12:00:01Z"));
  await page.goto("/#explore");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const found = () => page.evaluate((): string[] =>
    JSON.parse(localStorage.getItem("portfolio:pond:v1") ?? "{}").found ?? []);
  const gust = button("Send an autumn breeze");
  await gust.dispatchEvent("pointermove", { pointerType: "mouse", clientX: 950 });
  await gust.dispatchEvent("pointermove", { pointerType: "mouse", clientX: 980 });
  expect(await found()).not.toContain("autumn");
  await gust.dispatchEvent("click");
  await expect(gust).toBeDisabled();
  expect(await found()).not.toContain("autumn");
  await gust.dispatchEvent("click");
  await page.clock.runFor(1900);
  await expect(gust).toBeEnabled();
  expect((await found()).filter(season => season === "autumn")).toHaveLength(1);

  await button("Season: Autumn").dispatchEvent("click");
  await button("Switch to Winter").dispatchEvent("click");
  const greet = button("Greet the bird");
  await greet.dispatchEvent("pointermove", { pointerType: "mouse", clientX: 1000 });
  await expect(greet).toBeEnabled();
  expect(await found()).not.toContain("winter");
  await greet.press("Enter");
  await expect(greet).toBeDisabled();
  expect(await found()).not.toContain("winter");
  await greet.dispatchEvent("click");
  await page.clock.runFor(420);
  await expect(page.locator("[data-bird]")).toHaveAttribute("data-bird", "falling");
  expect(await found()).not.toContain("winter");
  await expect(page.locator("[data-attached-berry][data-present=true]")).toHaveCount(0);
  await expect(page.locator("[data-kind=berry] [data-season-ripple]")).toHaveCount(1);
  const finishFall = () => page.locator("[data-kind=berry] i").last().evaluate(drop => {
    const fall = drop.getAnimations().find(animation =>
      animation instanceof CSSAnimation && animation.animationName.includes("season-fall"));
    if (!fall) throw new Error("Missing berry fall animation");
    fall.finish();
  });
  await finishFall();
  await expect(page.locator("[data-bird]")).toHaveAttribute("data-bird", "settle");
  await expect.poll(found).toContain("winter");
  await page.clock.runFor(1100);
  await expect(greet).toBeEnabled();
  await expect(button("Offer a berry")).toHaveCount(0);
  await expect(button("Let it fly")).toHaveCount(0);
  await greet.press("Enter");
  await expect(greet).toBeDisabled();
  await page.clock.runFor(420);
  await finishFall();
  await expect(page.locator("[data-bird]")).toHaveAttribute("data-bird", "settle");
  await page.clock.runFor(1100);
  await expect(greet).toBeEnabled();
  expect((await found()).filter(season => season === "winter")).toHaveLength(1);
  await page.reload();
  await expect.poll(found).toEqual(expect.arrayContaining(["autumn", "winter"]));
});
