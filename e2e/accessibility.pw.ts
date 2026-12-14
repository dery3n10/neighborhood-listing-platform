import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/properties", (route) =>
    route.fulfill({
      json: {
        properties: [
          {
            id: "10000000-0000-4000-8000-000000000001",
            title: "Demo Garden Cottage",
            address_line: "100 Example Lane",
            city: "San Diego",
            state: "CA",
            zip_code: "92109",
            price: 850000,
            bedrooms: 2,
            bathrooms: 1,
            square_feet: 950,
            approval_status: "approved",
          },
        ],
      },
    }),
  );

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Demo Garden Cottage" }),
  ).toBeVisible();
});

test("homepage passes the automated accessibility scan", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(
    violations.map(({ id, help, nodes }) => ({
      id,
      help,
      elements: nodes.map(({ target }) => target),
    })),
  ).toEqual([]);
});

test("keyboard users can reach and toggle Favorite", async ({ page }) => {
  const favorite = page.getByRole("button", {
    name: "Favorite 100 Example Lane",
  });

  await expect(favorite).toHaveAttribute("aria-pressed", "false");

  for (let step = 0; step < 20; step++) {
    await page.keyboard.press("Tab");
    if (await favorite.evaluate((button) => button === document.activeElement)) {
      break;
    }
  }

  await expect(favorite).toBeFocused();
  await page.keyboard.press("Space");
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
});
