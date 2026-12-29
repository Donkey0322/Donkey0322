import { expect, test } from "@playwright/test";

test.describe("Landing page", () => {
  test("opens the notebook, browses projects and returns to the pond", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Yun-Chen Lee/, level: 1 })
    ).toBeVisible();
    await page.getByRole("link", { name: "Explore my work" }).click();
    await page.getByRole("link", { name: "Intro" }).click();
    const journal = page.getByRole("dialog");
    await expect(
      journal.getByRole("heading", { name: /Yun-Chen Lee/ })
    ).toBeVisible();
    await journal.getByRole("button", { name: "Education" }).click();
    await expect(journal.getByText("National Taiwan University")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(journal).toHaveCount(0);
    await page.getByRole("link", { name: "Projects" }).click();
    for (const name of ["JobRadar AI", "Kangxi LaiTu", "Heureuse Heure"]) {
      await expect(journal.getByRole("heading", { name })).toBeVisible();
      await journal.getByRole("button", { name: "Next project" }).click();
    }
    await journal.getByText("Read the story").click();
    await expect(
      journal.getByText(/matches listings across sources/)
    ).toBeVisible();
    await journal.getByRole("button", { name: /Back to pond/ }).click();
    await expect(journal).toHaveCount(0);
  });

  test("year stones and direct project links work on small screens", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#projects/jobradar");
    const journal = page.getByRole("dialog");
    await expect(
      journal.getByRole("heading", { name: "JobRadar" })
    ).toBeVisible();
    await journal.getByRole("button", { name: /Back to pond/ }).click();
    await expect(
      page.getByRole("button", { name: "Play motion" })
    ).toBeVisible();
    await page.getByRole("link", { name: "Experience in 2023" }).click();
    await expect(
      journal.getByRole("heading", { name: "NTU — Office of Academic Affairs" })
    ).toBeVisible();
    await journal.getByRole("button", { name: /Appier/ }).click();
    await expect(
      journal.getByRole("heading", { name: "Appier" })
    ).toBeVisible();
  });

  test("uses the calendar season until a visitor makes a choice", async ({
    page,
  }) => {
    const html = page.locator("html");
    for (const [month, season] of [
      ["01", "Winter"],
      ["04", "Spring"],
      ["07", "Summer"],
      ["10", "Autumn"],
      ["12", "Winter"],
    ]) {
      await page.clock.setFixedTime(new Date(`2026-${month}-15T12:00:00Z`));
      await page.goto("/");
      await expect(html).toHaveAttribute("data-season", season.toLowerCase());
      await expect(
        page.getByRole("button", { name: "Season: " + season })
      ).toBeVisible();
    }
  });

  test("season switcher persists the chosen palette across reloads", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2026-12-15T12:00:00Z"));
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Season: Winter" })
    ).toBeVisible();
    await page.getByRole("button", { name: /^season:/i }).click();
    await page.getByRole("button", { name: /switch to autumn/i }).click();

    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-season", "autumn");

    await page.reload();
    await expect(html).toHaveAttribute("data-season", "autumn");
  });

  test("résumé page renders the heading and a download link", async ({
    page,
  }) => {
    await page.goto("/resume");
    await expect(
      page.locator("[aria-label='Résumé preview'] canvas").first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /download pdf/i })
    ).toHaveAttribute("download", "Yun-Chen-Lee-Resume.pdf");
    await expect(page.getByRole("link", { name: /open pdf/i })).toHaveAttribute(
      "href",
      "/Yun-Chen-Lee-Resume.pdf"
    );

    await expect(
      page.getByRole("heading", { name: /Yun-Chen Lee/i, level: 1 })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /download pdf/i })
    ).toBeVisible();
  });
});

test.describe("Season picker on touch screens", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("selects a season on both the cover and the explore page", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2026-12-15T12:00:00Z"));
    const html = page.locator("html");

    for (const [url, current, next] of [
      ["/", "Winter", "Summer"],
      ["/#explore", "Summer", "Spring"],
    ]) {
      await page.goto(url);
      const trigger = page.getByRole("button", { name: "Season: " + current });
      await trigger.tap();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(
        page.getByRole("button", { name: "Switch to " + current })
      ).toBeFocused();
      await page.getByRole("button", { name: "Switch to " + next }).tap();
      const updated = page.getByRole("button", { name: "Season: " + next });
      await expect(updated).toHaveAttribute("aria-expanded", "false");
      await expect(html).toHaveAttribute("data-season", next.toLowerCase());

      await updated.tap();
      await expect(updated).toHaveAttribute("aria-expanded", "true");
      await page.touchscreen.tap(24, 400);
      await expect(updated).toHaveAttribute("aria-expanded", "false");
    }

    await page.reload();
    await expect(html).toHaveAttribute("data-season", "spring");
  });
});

test("contact stamps open the same résumé on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#contact");
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("[data-motif]")).toHaveCount(4);
  const curtain = page.locator("[data-page-curtain]");
  await dialog.getByRole("link", { name: "Résumé" }).click();
  await expect(curtain.locator("[data-opening=false]")).toBeVisible();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(curtain).toHaveCount(0);
  await expect(
    page.locator("[aria-label='Résumé preview'] canvas").first()
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore the pond" })
  ).toHaveAttribute("href", "/#explore");
  expect(
    await page
      .locator("main")
      .evaluate((el) => el.scrollWidth <= el.clientWidth)
  ).toBe(true);
  await page.getByRole("link", { name: "Explore the pond" }).click();
  await expect(curtain.locator("[data-opening=false]")).toBeVisible();
  await expect(page).toHaveURL(/#explore$/);
  await expect(curtain).toHaveCount(0);
  await expect(page.locator("[data-scene=explore]")).toBeFocused();
});

test("reduced motion opens the résumé without sliding doors", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#explore");
  await page.getByRole("link", { name: "Résumé" }).click();
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.locator("[data-page-curtain]")).toHaveCount(0);
});

for (const width of [1280, 390]) {
  test.describe(`Project previews at ${width}px`, () => {
    const phone = width === 390;
    test.use({
      viewport: { width, height: phone ? 844 : 800 },
      hasTouch: phone,
    });

    test("play both previews and show the project links", async ({
      page,
    }, info) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/#explore");
      const prints = page.getByRole("navigation", { name: "Explore" });
      await expect(prints.getByText("Coming soon")).toHaveCount(1);
      const home = page.getByRole("link", { name: "Back to home" });
      await expect(home.locator("svg")).toHaveCSS("display", "inline-block");
      await page.screenshot({ path: info.outputPath("prints.png") });
      const print = prints.getByRole("link", { name: "Kangxi LaiTu" });
      await expect(print).toHaveAccessibleDescription("Coming soon");
      if (phone) await print.tap();
      else await print.click();
      const book = page.getByRole("dialog");
      await expect(book.getByText("Coming soon")).toBeVisible();
      const reaction = book.getByRole("button", { name: "The double take" });
      if (phone) await reaction.tap();
      else await reaction.click();
      await expect(book.getByText(/deployed on a Friday/)).toBeVisible();
      await page.screenshot({ path: info.outputPath("kangxi.png") });
      await book.getByRole("button", { name: "Next project" }).click();
      await expect(page).toHaveURL(/#projects\/heureuse-heure$/);
      await page.reload();
      await expect(book.getByText(/London detective/)).toBeVisible();
      await page.screenshot({ path: info.outputPath("clue.png") });
      const mime = book.getByRole("button", { name: "Act it out" });
      if (phone) await mime.tap();
      else await mime.click();
      await expect(book.getByText(/invisible magnifying glass/)).toBeVisible();
      const name = book.getByRole("button", { name: "Show the name" });
      if (phone) await name.tap();
      else await name.click();
      await expect(book.getByText("Sherlock Holmes")).toBeVisible();
      await expect(
        book.getByRole("link", { name: "Play online" })
      ).toHaveAttribute("href", "https://heureuse.donkeylee.com");
      await expect(
        book.getByRole("link", { name: "View on GitHub" })
      ).toHaveAttribute("href", "https://github.com/Donkey0322/heureuse-heure");
      await page.screenshot({ path: info.outputPath("heureuse.png") });
      await book.getByRole("button", { name: "Next project" }).click();
      await expect(
        book.getByRole("link", { name: "View on GitHub" })
      ).toHaveAttribute("href", "https://github.com/Donkey0322/JobRadar-AI");
      await page.screenshot({ path: info.outputPath("jobradar.png") });
      await book.getByRole("button", { name: "Back to pond" }).click();
      await expect(page).toHaveURL(/#explore$/);
    });
  });
}
