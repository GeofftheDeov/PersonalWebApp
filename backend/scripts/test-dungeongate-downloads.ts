/**
 * DungeonGate's downloads: only admins and the accounts they let in may have the installer, copies of
 * the game fetch updates with the key they were built with, and everybody else gets nothing.
 *
 * Mounts the real routers and drives them over HTTP, with a stand-in for S3.
 *
 * Run against a throwaway database loaded from db/schema.sql (it inserts and deletes its own rows, and
 * refuses to run against anything but localhost):
 *   DATABASE_URL=postgresql://postgres@127.0.0.1:5433/pwatest npx tsx scripts/test-dungeongate-downloads.ts
 */
import "./use-test-jwt-secret.js";
import crypto from "crypto";
import express from "express";
import http from "http";
import type { AddressInfo } from "net";
import pool from "../db/index.js";
import dungeongateRoutes from "../routes/dungeongateRoutes.js";
import { signJwt } from "../utils/jwt.js";

if (!/(\/\/|@)(127\.0\.0\.1|localhost)[:/]/.test(process.env.DATABASE_URL ?? "")) {
  console.error("\n  Refusing to run: DATABASE_URL must be a local throwaway database.\n");
  process.exit(2);
}

let pass = 0, fail = 0;
function check(name: string, ok: boolean, detail: unknown = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || detail === "" ? "" : `\n          ${JSON.stringify(detail)}`}`);
  ok ? pass++ : fail++;
}

const listen = async (server: http.Server) => {
  server.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
};

async function main() {
  const s3 = http.createServer((req, res) => {
    if (req.url?.startsWith("/games/dungeongate-dev/latest.json")) {
      res.end(JSON.stringify({ version: "0.2.0", size: 5, notes: "- One\n\n* Two" }));
    } else {
      res.writeHead(403).end();
    }
  });
  Object.assign(process.env, {
    DUNGEONGATE_DOWNLOADS: "s3://games/dungeongate-dev", AWS_ENDPOINT_URL_S3: await listen(s3),
    AWS_ACCESS_KEY_ID: "test", AWS_SECRET_ACCESS_KEY: "test", AWS_REGION: "us-east-2",
  });
  const app = express();
  app.use(express.json());
  app.use("/api/dungeongate", dungeongateRoutes);
  const server = http.createServer(app);
  const base = `${await listen(server)}/api/dungeongate`;

  const tag = crypto.randomBytes(4).toString("hex");
  const ids: string[] = [];
  const person = async (name: string, role = "user") => {
    const id = crypto.randomUUID(), email = `${name}-${tag}@example.test`;
    await pool.query(
      `INSERT INTO accounts (id, email, name, handle, user_number, app_role) VALUES ($1, $2, $3, $4, '1234', $5)`,
      [id, email, name, `${name}${tag}`, role]);
    ids.push(id);
    return { id, email, handle: `${name}${tag}#1234`, token: signJwt({ id, email }) };
  };
  const call = async (method: string, path: string, token?: string, body?: unknown) => {
    const res = await fetch(base + path, {
      method, redirect: "manual",
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* a page or nothing */ }
    return { status: res.status, json, text, location: res.headers.get("location") };
  };

  try {
    const admin = await person("admin", "admin");
    const tester = await person("tester");
    const other = await person("other");

    for (const path of ["/release", "/download", "/testers"]) {
      check(`signed out, ${path} is 401`, (await call("GET", path)).status === 401);
      const r = await call("GET", path, tester.token);
      check(`not let in, ${path} is 403 and says nothing of the game`, r.status === 403 && !/0\.2\.0|http/.test(r.text), r);
    }
    check("somebody who isn't an admin can't let themselves in",
      (await call("POST", "/testers", tester.token, { who: tester.email })).status === 403);
    check("an admin can download without being a tester", (await call("GET", "/download", admin.token)).status === 200);

    check("letting in nobody in particular is 400", (await call("POST", "/testers", admin.token, { who: " " })).status === 400);
    check("letting in somebody without an account is 404",
      (await call("POST", "/testers", admin.token, { who: `nobody-${tag}@example.test` })).status === 404);
    const added = await call("POST", "/testers", admin.token, { who: ` ${tester.email.toUpperCase()} ` });
    check("an admin lets somebody in by email", added.status === 200 && added.json.testers.some((t: any) => t.id === tester.id), added);
    check("letting them in again changes nothing",
      (await call("POST", "/testers", admin.token, { who: tester.email })).json.testers.length === added.json.testers.length);

    const release = await call("GET", "/release", tester.token);
    check("a tester sees the version and its notes",
      JSON.stringify(release.json) === JSON.stringify({ release: { version: "0.2.0", size: 5, notes: ["One", "Two"] } }), release);
    const link = new URL((await call("GET", "/download", tester.token)).json.url);
    check("a tester gets a signed link to the installer that runs out",
      link.pathname === "/games/dungeongate-dev/v0.2.0/DungeonGate-Setup.exe"
        && link.searchParams.has("X-Amz-Signature") && link.searchParams.get("X-Amz-Expires") === "900", link.href);
    check("nobody else was let in with them", (await call("GET", "/download", other.token)).status === 403);
    check("a tester can't see who the testers are, or the update key", (await call("GET", "/testers", tester.token)).status === 403);

    const { updateKey } = (await call("GET", "/testers", admin.token)).json;
    const update = await call("GET", `/update/0.1.5?key=${updateKey}`);
    check("a copy of the game gets the version it asks for with its key",
      update.status === 302 && new URL(update.location!).pathname === "/games/dungeongate-dev/v0.1.5/DungeonGate-Setup.exe", update);
    for (const [what, path] of [
      ["no key", "/update/0.1.5"], ["a wrong key", "/update/0.1.5?key=x"], ["two keys", `/update/0.1.5?key=${updateKey}&key=x`],
    ]) {
      const r = await call("GET", path);
      check(`${what} is 403`, r.status === 403 && !r.location, r);
    }
    for (const version of ["latest", "..%2F..%2Fsecret", "1"]) {
      check(`"${version}" is no version`, (await call("GET", `/update/${version}?key=${updateKey}`)).status === 404);
    }

    const byHandle = await call("POST", "/testers", admin.token, { who: `@${other.handle}` });
    check("an admin lets somebody in by handle#1234", byHandle.json.testers?.some((t: any) => t.id === other.id), byHandle);
    check("removing an id that isn't one is no error", (await call("DELETE", "/testers/nope", admin.token)).status === 200);
    await call("DELETE", `/testers/${tester.id}`, admin.token);
    check("a tester who's removed is refused at once", (await call("GET", "/download", tester.token)).status === 403);
    check("and the others aren't", (await call("GET", "/download", other.token)).status === 200);
    await pool.query(`UPDATE accounts SET is_active = false WHERE id = $1`, [other.id]);
    check("a deactivated account is refused", (await call("GET", "/download", other.token)).status === 403);
  } finally {
    await pool.query(`DELETE FROM accounts WHERE id = ANY($1::uuid[])`, [ids]);
    server.close();
    s3.close();
    await pool.end();
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
