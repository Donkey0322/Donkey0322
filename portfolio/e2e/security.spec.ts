import { expect, test } from "@playwright/test";

test("pages and files send the security headers", async ({ request }) => {
  for (const path of [
    "/",
    "/resume",
    "/pond/koi.webp",
    "/Yun-Chen-Lee-Resume.pdf",
  ]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["referrer-policy"], path).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headers["permissions-policy"], path).toContain("camera=()");
  }
  for (const path of ["/", "/resume"]) {
    const policy = (await request.get(path)).headers()[
      "content-security-policy"
    ];
    expect(policy, path).toContain("frame-ancestors 'none'");
    if (process.env.E2E_PRODUCTION)
      expect(policy, path).not.toContain("unsafe-eval");
  }
  // Browsers may apply a CSP to their built-in PDF viewer.
  expect(
    (await request.get("/Yun-Chen-Lee-Resume.pdf")).headers()[
      "content-security-policy"
    ]
  ).toBeUndefined();
});

test("the unused image optimizer stays closed", async ({ request }) => {
  const response = await request.get(
    "/_next/image?url=%2Fpond%2Fkoi.webp&w=256&q=75"
  );
  expect(response.status()).toBe(404);
});

test("every season and the résumé load within the content security policy", async ({
  page,
}) => {
  const violations: string[] = [];
  await page.exposeFunction("reportViolation", (violation: string) =>
    violations.push(violation)
  );
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const { reportViolation } = window as unknown as {
        reportViolation: (text: string) => void;
      };
      reportViolation(`${event.effectiveDirective} ${event.blockedURI}`);
    });
  });

  for (const season of ["spring", "summer", "autumn", "winter"]) {
    await page.goto("/");
    await page.evaluate(
      (value) => localStorage.setItem("portfolio:season", value),
      season
    );
    await page.goto("/resume");
    await expect(
      page.locator("[aria-label='Résumé preview'] canvas").first()
    ).toBeVisible();
    await page.goto("/#explore");
    await expect(page.locator("html")).toHaveAttribute("data-season", season);
    await expect(page.locator("#main")).toHaveAttribute(
      "data-scene",
      "explore"
    );
    await page.waitForLoadState("networkidle");
  }
  expect(violations).toEqual([]);
});
