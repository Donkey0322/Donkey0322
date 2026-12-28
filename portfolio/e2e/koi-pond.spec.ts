import { expect, test } from "@playwright/test";

test("entering the pond changes scenes, with fish feeding and a frog surprise", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const canvas = page.locator("[data-water] canvas");
  await expect(
    page.getByRole("button", { name: "Pause motion" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Intro" })).toHaveCount(0);
  await page.mouse.move(500, 380);
  await page.mouse.move(790, 440, { steps: 6 });
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/#explore$/);
  await expect(page.getByRole("link", { name: "Intro" })).toBeVisible();
  await expect(page.locator("[data-curtain]")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Feed the koi" })
    .click({ position: { x: 550, y: 410 } });
  await expect(page.locator("[data-crumbs] i")).toHaveCount(8);
  await expect(canvas).toHaveCount(1);
  const frog = page.getByRole("button", { name: "Make the frog jump" });
  for (const stone of ["1", "0", "1"]) {
    await frog.click();
    await expect(frog).toHaveAttribute("data-stone", stone);
  }
  await expect(page.locator("[data-parade] i")).toHaveCount(9);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(
    page.getByRole("link", { name: "Explore my work" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Play motion" })).toBeVisible();
  await expect(canvas).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("dialog").getByText("Say hello")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the cover supports keyboard entry and reduced motion on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const enter = page.getByRole("link", { name: "Explore my work" });
  await enter.press("Enter");
  await expect(page.getByRole("link", { name: "Intro" })).toBeVisible();
  await expect(page.locator("[data-curtain]")).toHaveCount(0);
  await page.goBack();
  await expect(enter).toBeVisible();
});
