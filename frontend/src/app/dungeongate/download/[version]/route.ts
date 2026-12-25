import { NextResponse } from "next/server";
import { downloadsBase, installerUrl, latestRelease, VERSION } from "../../release";

export const dynamic = "force-dynamic";

/**
 * /dungeongate/download/<version> sends the browser on to that version's installer, and
 * /dungeongate/download/latest to the newest. The game downloads its updates from here
 * (`download` in the DungeonGate repo's release/release.json), so moving the installers
 * somewhere else takes only DUNGEONGATE_DOWNLOADS_URL, even for copies already installed.
 */
export async function GET(_request: Request, { params }: { params: { version: string } }) {
  const base = downloadsBase();
  if (!base) return new NextResponse("DungeonGate can't be downloaded yet.", { status: 404 });

  let version = params.version;
  if (version === "latest") {
    const latest = await latestRelease();
    if (!latest) return new NextResponse("DungeonGate can't be downloaded yet.", { status: 404 });
    version = latest.version;
  } else if (!VERSION.test(version)) {
    return new NextResponse("No such version.", { status: 404 });
  }
  return NextResponse.redirect(installerUrl(base, version), 302);
}
