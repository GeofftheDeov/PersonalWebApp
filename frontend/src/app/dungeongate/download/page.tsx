import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import Footer from "@/components/Footer";
import { display, gold, img, serif } from "../content";
import { latestRelease } from "../release";

export const metadata = { title: "Download DungeonGate" };
/** latest.json is read when the page is asked for (at most once a minute), not when the site is built. */
export const dynamic = "force-dynamic";

const button =
  "inline-flex items-center gap-2 rounded-sm border px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] transition";

/**
 * The installer of the version the game's server runs (./release.ts). Until there is one, the
 * page says the Gate isn't open yet.
 */
export default async function DungeonGateDownloadPage() {
  const release = await latestRelease();
  return (
    <div className="flex min-h-[calc(100vh-76px)] flex-col bg-[#0b0910] text-stone-200">
      <section className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24">
        <img src={img("descend")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,9,16,0.6)_0%,rgba(11,9,16,0.95)_75%)]" />
        <div className="relative z-10 max-w-xl text-center">
          {release ? (
            <>
              <h1 className={`text-4xl sm:text-6xl ${gold}`} style={display}>Enter the Gate</h1>
              <p className="mt-6 text-lg text-stone-300">
                DungeonGate {release.version} for Windows
                {release.size ? <span className="text-stone-400"> · {Math.round(release.size / 1048576)} MB</span> : null}
              </p>
              <a
                href={`/dungeongate/download/${release.version}`}
                className={`${button} mt-10 border-amber-300/70 bg-amber-500/10 text-amber-100 hover:border-amber-200 hover:bg-amber-500/20`}
                style={serif}
              >
                <Download className="h-4 w-4" /> Download for Windows
              </a>
              <p className="mt-6 text-sm text-stone-400">
                After this the game keeps itself up to date. The installer isn&apos;t signed yet, so Windows may
                say it protected your PC: choose <span className="text-stone-200">More info</span>, then{" "}
                <span className="text-stone-200">Run anyway</span>.
              </p>
              {release.notes.length > 0 && (
                <div className="mt-10 text-left">
                  <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200" style={serif}>
                    New in {release.version}
                  </h2>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-stone-300">
                    {release.notes.map((note, i) => <li key={i}>{note}</li>)}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 className={`text-4xl sm:text-6xl ${gold}`} style={display}>The Gate is not open yet</h1>
              <p className="mt-6 text-lg text-stone-300">
                DungeonGate is still being built. The first Windows build will be here when it&apos;s ready.
              </p>
            </>
          )}
          <div>
            <Link
              href="/dungeongate"
              className={`${button} mt-10 border-stone-300/40 bg-black/40 text-stone-100 hover:border-amber-300 hover:text-amber-200`}
              style={serif}
            >
              <ArrowLeft className="h-4 w-4" /> Back to DungeonGate
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
