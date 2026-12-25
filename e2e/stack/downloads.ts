/**
 * A stand-in for DungeonGate's downloads (S3 behind CloudFront in prod, see
 * .aws/DUNGEONGATE_DOWNLOADS.md): it serves latest.json for the portfolio's
 * download page, which reads it on the server, out of the browser's reach.
 * The installers themselves aren't served; tests only follow the redirect.
 */
import http from "node:http";
import net from "node:net";

/** What latest.json says during a run. */
export const FAKE_RELEASE = { version: "0.1.1", size: 734_003_200, notes: "- The first playtest\n- Five domains" };

/** Starts it on a free port; resolves with the address the portfolio gets as DUNGEONGATE_DOWNLOADS_URL. */
export function serveDownloads(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    if (req.url === "/dungeongate/latest.json") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(FAKE_RELEASE));
    } else {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as net.AddressInfo;
      resolve({
        url: `http://127.0.0.1:${port}/dungeongate`,
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}
