/**
 * Admin pages that reload themselves keep their scroll position (#279). No database, no browser.
 *
 * /admin/os and /admin/briefs reload on a timer and scroll inside a pinned
 * panel, which browsers don't restore on reload. Each page must ship the
 * keep-scroll script for its panels. This suite renders both pages, runs that
 * script in a vm against a fake DOM and a shared sessionStorage, and checks:
 *
 *   - a reload puts every panel back where it was;
 *   - a fresh navigation (a link to another brief, say) starts at the top;
 *   - a different URL doesn't pick up another page's position.
 *
 *   npx tsx scripts/test-admin-keep-scroll.ts
 *
 * The briefs page is rendered through its router with DATABASE_URL pointing at
 * a closed port, so the run queue fails fast and the page renders without it.
 */
import vm from "vm";
import express from "express";
import type { AddressInfo } from "net";

process.env.DATABASE_URL = "postgres://nobody@127.0.0.1:1/none";
delete process.env.OBSIDIAN_VAULT_PATH;

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail: unknown = "") {
    const d = typeof detail === "string" ? detail : JSON.stringify(detail);
    console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${cond || !d ? "" : `\n          ${d}`}`);
    cond ? pass++ : fail++;
}

/** The page's keep-scroll script (the inline <script> that uses the keep-scroll key), or null. */
function keepScrollScriptOf(html: string): string | null {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    return scripts.find((s) => s.includes("keep-scroll:")) ?? null;
}

type Store = Map<string, string>;

/** Runs a keep-scroll script as one page load. Returns its panels and a way to leave the page. */
function loadPage(script: string, opts: { url: string; selectors: string[]; store: Store; navType: string; scroll?: Record<string, number> }) {
    const panels: Record<string, { scrollTop: number }> = {};
    for (const s of opts.selectors) panels[s] = { scrollTop: 0 };
    const listeners: Record<string, (() => void)[]> = {};
    const u = new URL(opts.url, "https://geoffthedeov.test");
    const win: any = {
        JSON,
        location: { pathname: u.pathname, search: u.search },
        document: { querySelector: (s: string) => panels[s] ?? null },
        addEventListener: (t: string, fn: () => void) => { (listeners[t] ??= []).push(fn); },
        sessionStorage: {
            getItem: (k: string) => opts.store.get(k) ?? null,
            setItem: (k: string, v: string) => { opts.store.set(k, String(v)); },
        },
        performance: { getEntriesByType: (t: string) => (t === "navigation" ? [{ type: opts.navType }] : []) },
    };
    win.window = win;
    vm.runInContext(script, vm.createContext(win));
    return {
        panels,
        leave() { for (const fn of listeners.pagehide ?? []) fn(); },
    };
}

function checkPage(label: string, html: string, url: string, selectors: string[]) {
    const script = keepScrollScriptOf(html);
    check(`${label}: ships a keep-scroll script`, script !== null);
    if (!script) return;
    for (const s of selectors) check(`${label}: ... covering ${s}`, script.includes(JSON.stringify(s)));

    const store: Store = new Map();
    const first = loadPage(script, { url, selectors, store, navType: "navigate" });
    selectors.forEach((s, i) => { first.panels[s].scrollTop = 700 + i * 50; });
    first.leave();

    const reloaded = loadPage(script, { url, selectors, store, navType: "reload" });
    check(`${label}: a reload puts each panel back where it was`,
        selectors.every((s, i) => reloaded.panels[s].scrollTop === 700 + i * 50), reloaded.panels);

    const fresh = loadPage(script, { url, selectors, store, navType: "navigate" });
    check(`${label}: a fresh navigation starts at the top`,
        selectors.every((s) => fresh.panels[s].scrollTop === 0), fresh.panels);

    const other = loadPage(script, { url: url + "&other=1", selectors, store, navType: "reload" });
    check(`${label}: another URL doesn't take this page's position`,
        selectors.every((s) => other.panels[s].scrollTop === 0), other.panels);
}

async function main() {
    // ── /admin/os ───────────────────────────────────────────────────────────
    {
        const { renderOverviewPage } = await import("../os/page.js");
        const html = renderOverviewPage({
            token: "tok", now: new Date("2026-12-18T15:00:00Z"),
            overview: { generatedAt: "2026-12-18T15:00:00Z", tiles: {} }, sources: [],
        });
        checkPage("/admin/os", html, "/admin/os?token=tok", [".os-layout"]);
    }

    // ── /admin/briefs ───────────────────────────────────────────────────────
    {
        const { default: briefsRouter } = await import("../routes/briefsRoutes.js");
        const app = express();
        app.use("/admin/briefs", briefsRouter);
        const server = app.listen(0, "127.0.0.1");
        await new Promise((r) => server.once("listening", r));
        const { port } = server.address() as AddressInfo;
        const origError = console.error;
        console.error = () => {}; // the expected "listRuns failed" line
        let html = "";
        try {
            const res = await fetch(`http://127.0.0.1:${port}/admin/briefs?token=tok`);
            html = await res.text();
            check("/admin/briefs: renders without a database", res.status === 200 && html.includes("briefs-layout"), res.status);
        } finally {
            console.error = origError;
            server.close();
        }
        checkPage("/admin/briefs", html, "/admin/briefs?token=tok", [".briefs-main", ".briefs-side"]);
    }

    console.log(`\n${pass} passed, ${fail} failed`);
    const { default: pool } = await import("../db/index.js").catch(() => ({ default: null as any }));
    await pool?.end?.().catch(() => {});
    process.exit(fail ? 1 : 0);
}

main().catch((err) => { console.error(err); process.exit(1); });
