/**
 * A stand-in for the S3 bucket with DungeonGate's installers (.aws/DUNGEONGATE_DOWNLOADS.md): the
 * backend reads latest.json from it and signs links to it. It serves the installer only to a signed
 * link, as S3 does, without checking the signature.
 */
import http from "node:http";
import net from "node:net";

/** What latest.json says during a run. */
export const FAKE_RELEASE = { version: "0.1.1", size: 734_003_200, notes: "- The first playtest\n- Five domains" };

const FOLDER = "/dungeongate-downloads/dungeongate";

/** Starts it on a free port; resolves with what the backend needs in its environment to use it. */
export function serveDownloads(): Promise<{ env: Record<string, string>; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://s3");
    if (url.pathname === `${FOLDER}/latest.json`) {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(FAKE_RELEASE));
    } else if (url.pathname === `${FOLDER}/v${FAKE_RELEASE.version}/DungeonGate-Setup.exe` && url.searchParams.has("X-Amz-Signature")) {
      res.writeHead(200, { "content-type": "application/vnd.microsoft.portable-executable" });
      res.end("installer");
    } else {
      res.writeHead(403).end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as net.AddressInfo;
      resolve({
        env: {
          DUNGEONGATE_DOWNLOADS: `s3:/${FOLDER}`,
          AWS_ENDPOINT_URL_S3: `http://127.0.0.1:${port}`,
          AWS_REGION: "us-east-2",
          AWS_ACCESS_KEY_ID: "e2e",
          AWS_SECRET_ACCESS_KEY: "e2e",
        },
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}
