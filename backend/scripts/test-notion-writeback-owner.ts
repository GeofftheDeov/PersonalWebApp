/**
 * Notion writeback stays with the owner's own tasks (GitHub #264).
 *
 * The notion-writeback worker writes a task into NOTION_TASKS_DATABASE_ID with
 * the server's NOTION_API_KEY: the owner's personal Notion tasks database. The
 * task routes enqueue that job for every signed-in account, so before the fix
 * any account's task (title, description, owner name) landed in the owner's
 * Notion. This runs the real worker processor against tasks in the database,
 * with fetch replaced so nothing leaves the machine, and checks that:
 *   - a non-admin's task makes no Notion call;
 *   - a task whose owner id resolves to no account makes no Notion call;
 *   - the admin's (owner's) task is still written back;
 *   - a task with no owner (pulled from the owner's Notion or Salesforce) is
 *     still written back.
 *
 * Run against a throwaway database loaded from db/schema.sql (it inserts and
 * deletes its own rows, and refuses to run against anything but localhost):
 *   DATABASE_URL=postgresql://postgres@127.0.0.1:5433/pwatest npx tsx scripts/test-notion-writeback-owner.ts
 */
import crypto from "crypto";
import pool from "../db/index.js";
import { notionWritebackProcessor } from "../jobs/workers.js";

if (!/(\/\/|@)(127\.0\.0\.1|localhost)[:/]/.test(process.env.DATABASE_URL ?? "")) {
  console.error("\n  Refusing to run: DATABASE_URL must be a local throwaway database.\n");
  process.exit(2);
}

let pass = 0, fail = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n          ${detail}`}`);
  ok ? pass++ : fail++;
}

// Fake Notion: record every call to api.notion.com and answer as Notion would.
process.env.NOTION_API_KEY = "test-notion-key";
process.env.NOTION_TASKS_DATABASE_ID = "test-notion-db";
const notionCalls: { url: string; body: any }[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: any, init?: any) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.startsWith("https://api.notion.com/")) {
    notionCalls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify({ id: `page-${crypto.randomUUID()}` }), {
      status: 200, headers: { "content-type": "application/json" } });
  }
  return realFetch(input, init);
}) as typeof fetch;

async function main() {
  const tag = crypto.randomBytes(4).toString("hex");
  const accounts: string[] = [];
  const tasks: string[] = [];

  const account = async (role: "admin" | "user") => {
    const { rows: [a] } = await pool.query(
      `INSERT INTO accounts (id, name, email, app_role, app_role_source, is_verified)
       VALUES (gen_random_uuid(), $1, $2, $3, 'manual', true) RETURNING id`,
      [`Writeback ${role}`, `writeback-${role}-${tag}@example.test`, role]);
    accounts.push(a.id);
    return a.id as string;
  };
  const task = async (ownerId: string | null, title: string) => {
    const { rows: [t] } = await pool.query(
      `INSERT INTO tasks (title, description, due_date, owner_id, owner_name)
       VALUES ($1, 'private notes', now(), $2, $3) RETURNING id`,
      [title, ownerId, ownerId ? `owner-${tag}` : null]);
    tasks.push(t.id);
    return t.id as string;
  };
  /** Run the worker on one task; return the Notion calls it made (and any error). */
  const runWriteback = async (taskId: string) => {
    const before = notionCalls.length;
    let error: string | null = null;
    try {
      await notionWritebackProcessor({ data: { taskId } } as any);
    } catch (err: any) {
      error = err.message;
    }
    return { calls: notionCalls.slice(before), error };
  };
  const notionPageOf = async (taskId: string) =>
    (await pool.query(`SELECT notion_page_id FROM tasks WHERE id = $1`, [taskId])).rows[0]?.notion_page_id ?? null;

  try {
    const admin = await account("admin");
    const member = await account("user");

    // A non-admin's task never reaches the owner's Notion.
    const memberTask = await task(member, `member task ${tag}`);
    const m = await runWriteback(memberTask);
    check("a non-admin's task makes no Notion call", m.calls.length === 0,
      `${m.calls.length} call(s): ${m.calls.map((c) => c.url).join(", ")}`);
    check("the skipped job doesn't fail (no BullMQ retries)", m.error === null, m.error ?? "");
    check("a non-admin's task gets no notion_page_id", (await notionPageOf(memberTask)) === null);

    // An owner id that is no account (unknown, or not a uuid) is refused too.
    const ghostTask = await task(crypto.randomUUID(), `ghost task ${tag}`);
    const g = await runWriteback(ghostTask);
    check("a task whose owner is no account makes no Notion call", g.calls.length === 0);
    const junkTask = await task("not-a-uuid", `junk task ${tag}`);
    const j = await runWriteback(junkTask);
    check("a task with a non-uuid owner id makes no Notion call", j.calls.length === 0 && j.error === null,
      j.error ?? `${j.calls.length} call(s)`);

    // The owner's own task still goes to Notion.
    const adminTask = await task(admin, `admin task ${tag}`);
    const a = await runWriteback(adminTask);
    check("the admin's task is written to Notion", a.calls.length === 1 && a.error === null,
      a.error ?? `${a.calls.length} call(s)`);
    check("the admin's task records its notion_page_id", (await notionPageOf(adminTask)) !== null);

    // A task with no owner came from the owner's Notion or Salesforce; it still syncs.
    const syncedTask = await task(null, `synced task ${tag}`);
    const s = await runWriteback(syncedTask);
    check("an ownerless (synced) task is still written to Notion", s.calls.length === 1 && s.error === null,
      s.error ?? `${s.calls.length} call(s)`);
  } finally {
    if (tasks.length) await pool.query(`DELETE FROM tasks WHERE id = ANY($1::uuid[])`, [tasks]);
    if (accounts.length) await pool.query(`DELETE FROM accounts WHERE id = ANY($1::uuid[])`, [accounts]);
    await pool.end();
  }

  console.log(`\n  ${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
