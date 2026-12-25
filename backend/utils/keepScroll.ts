/**
 * Keeps an admin page's scroll position across a reload (#279).
 *
 * /admin/os and /admin/briefs reload themselves on a timer, and both scroll
 * inside a pinned panel rather than the window (the shared admin shell centres
 * a 100vh body). Browsers restore only the window's scroll on reload, so each
 * refresh dropped the user back at the top of the panel.
 *
 * The script saves each panel's scrollTop to sessionStorage as the page goes
 * away and puts it back when the reloaded page runs. It restores only on a
 * reload of the same URL, so following a link (another brief, another page)
 * still starts at the top. Put it after the panels in the document.
 */
export function keepScrollScript(selectors: string[]): string {
    return `
        (function () {
            var sels = ${JSON.stringify(selectors)};
            var key = 'keep-scroll:' + location.pathname + location.search;
            var store;
            try { store = window.sessionStorage; } catch (e) { return; }
            if (!store || !window.addEventListener) return;
            function save() {
                var pos = {};
                sels.forEach(function (s) { var el = document.querySelector(s); if (el) pos[s] = el.scrollTop; });
                try { store.setItem(key, JSON.stringify(pos)); } catch (e) { /* storage full or blocked */ }
            }
            window.addEventListener('pagehide', save);
            window.addEventListener('beforeunload', save);
            var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
            if (nav && nav.type !== 'reload') return;
            var saved;
            try { saved = JSON.parse(store.getItem(key) || 'null'); } catch (e) { saved = null; }
            if (!saved) return;
            sels.forEach(function (s) {
                var el = document.querySelector(s);
                if (el && typeof saved[s] === 'number') el.scrollTop = saved[s];
            });
        })();`;
}
