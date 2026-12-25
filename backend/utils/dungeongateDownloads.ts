/**
 * DungeonGate's installers (.aws/DUNGEONGATE_DOWNLOADS.md). They're in a private S3 bucket, one folder
 * per version with latest.json beside them, and nobody reaches them but through links signed here:
 *
 *   <DUNGEONGATE_DOWNLOADS>/latest.json                      what release.ps1 put out last
 *   <DUNGEONGATE_DOWNLOADS>/v<version>/DungeonGate-Setup.exe
 *
 * DUNGEONGATE_DOWNLOADS is s3://bucket/folder, a folder for each environment. Unset, there's nothing
 * to download.
 */
import crypto from "crypto";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { macFor } from "./jwt.js";

export interface Release {
    version: string;
    /** The installer's size in bytes, if latest.json says. */
    size: number | null;
    /** What's new, one line each. */
    notes: string[];
}

/** A version as the game numbers them: 0.1.0, 1.2.3.4. */
export const VERSION = /^\d+(\.\d+){1,3}$/;

/** How long a link to the installer works. A download that has started by then finishes. */
const LINK_SECONDS = 15 * 60;
const LATEST_TTL_MS = 60_000;

let client: S3Client | null = null;
const s3 = () => (client ??= new S3Client({ region: process.env.AWS_REGION?.trim() || "us-east-2" }));

function location(): { bucket: string; folder: string } | null {
    const match = /^s3:\/\/([^/]+)\/(.+?)\/*$/.exec(process.env.DUNGEONGATE_DOWNLOADS?.trim() ?? "");
    return match && { bucket: match[1], folder: match[2] };
}

/** A link to a version's installer that works for a few minutes; null if there are no downloads here. */
export async function installerUrl(version: string): Promise<string | null> {
    const at = location();
    if (!at || !VERSION.test(version)) return null;
    return getSignedUrl(s3(),
        new GetObjectCommand({ Bucket: at.bucket, Key: `${at.folder}/v${version}/DungeonGate-Setup.exe` }),
        { expiresIn: LINK_SECONDS });
}

let cached: { from: string; at: number; release: Release | null } | null = null;

/** latest.json, read at most once a minute; null while there's none. */
export async function latestRelease(): Promise<Release | null> {
    const at = location();
    if (!at) return null;
    const from = `${at.bucket}/${at.folder}`;
    if (cached?.from === from && Date.now() - cached.at < LATEST_TTL_MS) return cached.release;
    let release: Release | null = null;
    try {
        const object = await s3().send(new GetObjectCommand({ Bucket: at.bucket, Key: `${at.folder}/latest.json` }));
        release = parseRelease(JSON.parse(await object.Body!.transformToString()));
    } catch (err: any) {
        // Before the first version is out, S3 says AccessDenied: the task role may read files, not list them
        console.warn(`[DUNGEONGATE] No latest.json in s3://${from}: ${err.name} ${err.message}`);
    }
    cached = { from, at: Date.now(), release };
    return release;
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

/**
 * What an installed game shows to fetch its update: it has no login. The key is built into every copy,
 * so it says "this is a copy of the game", not who has it. Made from the environment's own secret, so
 * there's nothing to set up; change the "1" to make a new one, after which copies already out can't
 * update and have to be downloaded again.
 */
export const updateKey = (): string => macFor("dungeongate-update", "1");

export function isUpdateKey(given: unknown): boolean {
    if (typeof given !== "string") return false;
    const digest = (s: string) => crypto.createHash("sha256").update(s).digest();
    return crypto.timingSafeEqual(digest(given), digest(updateKey()));
}
