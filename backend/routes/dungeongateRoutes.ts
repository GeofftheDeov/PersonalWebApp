/**
 * DungeonGate's downloads: for the accounts an admin has let in, and for copies of the game fetching
 * their update. The files are private; every way in ends in a link that works for a few minutes
 * (utils/dungeongateDownloads.ts).
 */
import express, { type NextFunction, type Response } from "express";
import { query } from "../db/index.js";
import { auth, requireAdmin } from "../middleware/auth.js";
import { installerUrl, isUpdateKey, latestRelease, updateKey } from "../utils/dungeongateDownloads.js";

const router = express.Router();

// Who may download changes with a click, and links expire: nothing here is for a cache
router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

/** Admins, and accounts in dungeongate_testers. Read on every request, so taking it away works at once. */
async function requireTester(req: any, res: Response, next: NextFunction) {
    try {
        const { rows } = await query(
            `SELECT 1 FROM accounts a
              WHERE a.id = $1 AND a.is_active
                AND (a.app_role = 'admin' OR EXISTS (SELECT 1 FROM dungeongate_testers t WHERE t.account_id = a.id))`,
            [req.user.id]);
        if (!rows.length) return res.status(403).json({ error: "This account can't download DungeonGate yet" });
        next();
    } catch (err) {
        console.error("[DUNGEONGATE] tester lookup failed:", err);
        res.status(500).json({ error: "Failed to check access" });
    }
}

/** What there is to download: `{release: null}` before the first version is out. */
router.get("/release", auth, requireTester, async (_req, res) => {
    res.json({ release: await latestRelease() });
});

/** A link to the newest installer. */
router.get("/download", auth, requireTester, async (_req, res) => {
    const release = await latestRelease();
    const url = release && await installerUrl(release.version);
    if (!url) return res.status(404).json({ error: "There's nothing to download yet" });
    res.json({ url });
});

/** Where an installed game gets its update: `download` in the DungeonGate repo's release/release.json. */
router.get("/update/:version", async (req, res) => {
    if (!isUpdateKey(req.query.key)) return res.status(403).send("Wrong key.");
    const url = await installerUrl(req.params.version);
    if (!url) return res.status(404).send("No such version.");
    res.redirect(302, url);
});

const TESTERS = `
    SELECT a.id, a.email, a.handle, coalesce(a.name, concat_ws(' ', a.first_name, a.last_name)) AS name, t.granted_at AS "grantedAt"
      FROM dungeongate_testers t JOIN accounts a ON a.id = t.account_id
     ORDER BY t.granted_at DESC`;

router.get("/testers", auth, requireAdmin(false), async (_req, res) => {
    try {
        res.json({ testers: (await query(TESTERS)).rows, updateKey: updateKey() });
    } catch (err) {
        console.error("[DUNGEONGATE] listing testers failed:", err);
        res.status(500).json({ error: "Failed to load testers" });
    }
});

/** Lets an account in, by its email or handle#1234. */
router.post("/testers", auth, requireAdmin(false), async (req: any, res) => {
    const who = typeof req.body?.who === "string" ? req.body.who.trim() : "";
    if (!who) return res.status(400).json({ error: "Whose account? Give an email or handle#1234" });
    try {
        const [, handle, number] = /^@?([^#]+)#(\w+)$/.exec(who) ?? [];
        const { rows: [account] } = await query(
            handle
                ? `SELECT id FROM accounts WHERE is_active AND lower(handle) = lower($1) AND user_number = $2`
                : `SELECT id FROM accounts WHERE is_active AND email = $1`,
            handle ? [handle, number] : [who]);
        if (!account) return res.status(404).json({ error: `No account for ${who}. They have to sign up first.` });
        await query(
            `INSERT INTO dungeongate_testers (account_id, granted_by) VALUES ($1, $2) ON CONFLICT (account_id) DO NOTHING`,
            [account.id, req.user.id]);
        res.json({ testers: (await query(TESTERS)).rows });
    } catch (err) {
        console.error("[DUNGEONGATE] adding a tester failed:", err);
        res.status(500).json({ error: "Failed to add the tester" });
    }
});

router.delete("/testers/:id", auth, requireAdmin(false), async (req, res) => {
    try {
        // As text, so an id that isn't one matches nobody rather than failing
        await query(`DELETE FROM dungeongate_testers WHERE account_id::text = $1`, [req.params.id]);
        res.json({ testers: (await query(TESTERS)).rows });
    } catch (err) {
        console.error("[DUNGEONGATE] removing a tester failed:", err);
        res.status(500).json({ error: "Failed to remove the tester" });
    }
});

export default router;
