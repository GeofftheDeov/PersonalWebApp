/**
 * DungeonGate's pages on the portfolio: the landing page, open to anyone,
 * with its domain picker and the way to the download page; and the item in
 * the top bar's More menu that leads there.
 */
import { test, expect } from "../../fixtures";

/** A page's first visit compiles it (dev mode): give it the navigation budget. */
const FIRST_LOAD = { timeout: 45_000 };

test("signed out, the landing page shows the game, its domains, and the way to the download page", async ({ page }) => {
  await page.goto("/dungeongate");
  await expect(page.getByRole("heading", { level: 1, name: "DungeonGate" })).toBeVisible(FIRST_LOAD);

  // Each domain shows its own boss.
  await expect(page.getByRole("tabpanel")).toContainText("Infernal Lord");
  await page.getByRole("tab", { name: "Ice" }).click();
  await expect(page.getByRole("tab", { name: "Ice" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Abyssal Leviathan");

  await expect(page.getByRole("heading", { name: "The run" })).toBeVisible();

  await page.getByRole("link", { name: "Download", exact: true }).click();
  await expect(page).toHaveURL(/\/dungeongate\/download$/, FIRST_LOAD);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Gate is not open yet");
  await page.getByRole("link", { name: "Back to DungeonGate" }).click();
  await expect(page).toHaveURL(/\/dungeongate$/);
});

test("signed in, the More menu has DungeonGate", async ({ page, party, signIn }) => {
  await signIn(party.players[0]);
  await page.goto("/about");
  await page.getByRole("button", { name: "MORE" }).click();
  await page.getByRole("link", { name: "DUNGEONGATE" }).click();
  await expect(page).toHaveURL(/\/dungeongate$/, FIRST_LOAD);
  await expect(page.getByRole("heading", { level: 1, name: "DungeonGate" })).toBeVisible(FIRST_LOAD);
});
