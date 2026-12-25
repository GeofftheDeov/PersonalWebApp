/**
 * DungeonGate's pages on the portfolio: the landing page, open to anyone,
 * with its domain picker and the way to the download page; the download page
 * and the links the game updates through; and the item in the top bar's More
 * menu that leads there. The stack serves a stand-in latest.json
 * (e2e/stack/downloads.ts).
 */
import { request } from "@playwright/test";
import { test, expect } from "../../fixtures";
import { FAKE_RELEASE } from "../../stack/downloads";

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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Enter the Gate");
  await page.getByRole("link", { name: "Back to DungeonGate" }).click();
  await expect(page).toHaveURL(/\/dungeongate$/);
});

test("the download page offers the newest version, and its links lead to the installers", async ({ page, stack }) => {
  await page.goto("/dungeongate/download");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Enter the Gate", FIRST_LOAD);
  await expect(page.getByText(`DungeonGate ${FAKE_RELEASE.version} for Windows`)).toBeVisible();
  await expect(page.getByText("700 MB")).toBeVisible();
  await expect(page.getByRole("heading", { name: `New in ${FAKE_RELEASE.version}` })).toBeVisible();
  await expect(page.getByText("The first playtest")).toBeVisible();
  await expect(page.getByText("Five domains")).toBeVisible();
  const download = page.getByRole("link", { name: "Download for Windows" });
  await expect(download).toHaveAttribute("href", `/dungeongate/download/${FAKE_RELEASE.version}`);

  // Where the button goes, where the game goes for an update, and where "latest" goes. Node's
  // HTTP client doesn't use the browser's host rules, so ask 127.0.0.1 with the real Host header.
  const portfolio = new URL(stack.portfolio);
  const api = await request.newContext({ ignoreHTTPSErrors: true, extraHTTPHeaders: { host: portfolio.host } });
  try {
    const get = (path: string) => api.get(`https://127.0.0.1:${portfolio.port}${path}`, { maxRedirects: 0 });
    const installer = `/dungeongate/v${FAKE_RELEASE.version}/DungeonGate-Setup.exe`;
    for (const path of [`/dungeongate/download/${FAKE_RELEASE.version}`, "/dungeongate/download/latest"]) {
      const res = await get(path);
      expect(res.status(), path).toBe(302);
      expect(new URL(res.headers()["location"]).pathname, path).toBe(installer);
    }
    expect((await get("/dungeongate/download/not-a-version")).status()).toBe(404);
  } finally {
    await api.dispose();
  }
});

test("signed in, the More menu has DungeonGate", async ({ page, party, signIn }) => {
  await signIn(party.players[0]);
  await page.goto("/about");
  await page.getByRole("button", { name: "MORE" }).click();
  await page.getByRole("link", { name: "DUNGEONGATE" }).click();
  await expect(page).toHaveURL(/\/dungeongate$/, FIRST_LOAD);
  await expect(page.getByRole("heading", { level: 1, name: "DungeonGate" })).toBeVisible(FIRST_LOAD);
});
