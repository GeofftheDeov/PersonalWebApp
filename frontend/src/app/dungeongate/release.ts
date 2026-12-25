/**
 * DungeonGate's installers. They live in S3 behind CloudFront (.aws/DUNGEONGATE_DOWNLOADS.md),
 * one folder per version, with latest.json beside them:
 *
 *   <DUNGEONGATE_DOWNLOADS_URL>/latest.json                     what release.ps1 put out last
 *   <DUNGEONGATE_DOWNLOADS_URL>/v<version>/DungeonGate-Setup.exe
 *
 * release.ps1, in the DungeonGate repo, writes latest.json only once the game's server runs that
 * version, so a new player always gets one that can play. Until DUNGEONGATE_DOWNLOADS_URL is
 * set, or while latest.json can't be read, the download page says the Gate isn't open.
 */

export interface Release {
  version: string;
  /** The installer's size in bytes, if latest.json says. */
  size: number | null;
  /** What's new, one line each. */
  notes: string[];
}

/** A version as the game numbers them: 0.1.0, 1.2.3.4. */
export const VERSION = /^\d+(\.\d+){1,3}$/;

/** The downloads' address without a trailing slash, or null if it isn't set. */
export function downloadsBase(): string | null {
  const base = process.env.DUNGEONGATE_DOWNLOADS_URL?.trim().replace(/\/+$/, "");
  return base || null;
}

export function installerUrl(base: string, version: string): string {
  return `${base}/v${version}/DungeonGate-Setup.exe`;
}

/** latest.json, read again at most once a minute; null if there's none to read. */
export async function latestRelease(): Promise<Release | null> {
  const base = downloadsBase();
  if (!base) return null;
  try {
    const res = await fetch(`${base}/latest.json`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return parseRelease(await res.json());
  } catch {
    return null;
  }
}

export function parseRelease(data: unknown): Release | null {
  if (typeof data !== "object" || data === null) return null;
  const { version, size, notes } = data as Record<string, unknown>;
  if (typeof version !== "string" || !VERSION.test(version)) return null;
  return {
    version,
    size: typeof size === "number" && size > 0 ? size : null,
    notes: typeof notes === "string" ? notes.split(/\r?\n/).map((l) => l.replace(/^\s*[-*]\s*/, "").trim()).filter(Boolean) : [],
  };
}
