/**
 * DungeonGate's pages on the portfolio: the landing page, open to anyone,
 * with its domain picker and the way to the download page; the download page,
 * for the testers an admin has let in, and the address the game updates
 * from; and the item in the top bar's More menu that leads there. The stack
 * has a stand-in for the bucket (e2e/stack/downloads.ts).
 */
import { request } from "@playwright/test";
import { test, expect, makeAdmin } from "../../fixtures";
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Testers only");
  await page.getByRole("link", { name: "Back to DungeonGate" }).click();
  await expect(page).toHaveURL(/\/dungeongate$/);
});

test("an admin lets a tester in, who can then download the game, and takes it away again", async ({ page, stack, newPerson, signIn, browser }) => {
  const admin = await newPerson("Gate Keeper");
  await makeAdmin(stack, admin.id);
  const tester = await newPerson("Brave Tester");

  // Signed out: the way to sign in, and back here.
  await page.goto("/dungeongate/download");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Testers only", FIRST_LOAD);
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toHaveAttribute(
    "href", "/login?redirect=%2Fdungeongate%2Fdownload");

  // Signed in, not let in: nothing of the game.
  await signIn(tester);
  await page.reload();
  await expect(page.getByText("This account hasn't been let in yet")).toBeVisible();
  await expect(page.getByText(tester.email)).toBeVisible();
  await expect(page.getByText(FAKE_RELEASE.version)).toHaveCount(0);

  const keeper = await browser.newContext({ baseURL: stack.portfolio, ignoreHTTPSErrors: true });
  try {
    await signIn(admin, keeper);
    const gate = await keeper.newPage();
    await gate.goto("/dungeongate/download");
    const testers = gate.getByRole("region", { name: "Testers" });
    await testers.getByLabel("Email or handle#1234").fill("nobody@people.test");
    await testers.getByRole("button", { name: "Let in" }).click();
    await expect(testers.getByRole("alert")).toContainText("They have to sign up first");
    await testers.getByLabel("Email or handle#1234").fill(tester.email);
    await testers.getByRole("button", { name: "Let in" }).click();
    await expect(testers.getByRole("listitem").filter({ hasText: tester.email })).toBeVisible();

    await page.reload();
    await expect(heading).toHaveText("Enter the Gate");
    await expect(page.getByText(`DungeonGate ${FAKE_RELEASE.version} for Windows`)).toBeVisible();
    await expect(page.getByText("700 MB")).toBeVisible();
    await expect(page.getByRole("heading", { name: `New in ${FAKE_RELEASE.version}` })).toBeVisible();
    await expect(page.getByText("Five domains")).toBeVisible();
    await expect(page.getByRole("region", { name: "Testers" })).toHaveCount(0);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Download for Windows" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("DungeonGate-Setup.exe");

    // The address an installed game updates from, as the admin copies it into a build. Node's HTTP
    // client doesn't use the browser's host rules, so ask 127.0.0.1 with the real Host header.
    await testers.getByText("Update address for the build").click();
    const address = new URL((await testers.locator("code", { hasText: "?key=" }).innerText()).replace("{version}", FAKE_RELEASE.version));
    const api = await request.newContext({ ignoreHTTPSErrors: true, extraHTTPHeaders: { host: address.host } });
    try {
      const get = (query: string) => api.get(`https://127.0.0.1:${address.port}${address.pathname}${query}`, { maxRedirects: 0 });
      const update = await get(address.search);
      expect(update.status()).toBe(302);
      expect(update.headers()["location"]).toContain(`/v${FAKE_RELEASE.version}/DungeonGate-Setup.exe?`);
      expect((await get("")).status()).toBe(403);
    } finally {
      await api.dispose();
    }

    await testers.getByRole("button", { name: `Remove ${tester.email}` }).click();
    await expect(testers.getByText(tester.email)).toHaveCount(0);
    await page.reload();
    await expect(heading).toHaveText("Testers only");
  } finally {
    await keeper.close();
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
