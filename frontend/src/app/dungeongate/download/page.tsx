import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import { display, gold, img, serif } from "../content";

export const metadata = { title: "Download DungeonGate" };

/**
 * Where the installer will be. There's no build to hand out yet (how it's
 * built and hosted is still open), so for now the page says so.
 */
export default function DungeonGateDownloadPage() {
  return (
    <div className="flex min-h-[calc(100vh-76px)] flex-col bg-[#0b0910] text-stone-200">
      <section className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24">
        <img src={img("descend")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,9,16,0.6)_0%,rgba(11,9,16,0.95)_75%)]" />
        <div className="relative z-10 max-w-xl text-center">
          <h1 className={`text-4xl sm:text-6xl ${gold}`} style={display}>The Gate is not open yet</h1>
          <p className="mt-6 text-lg text-stone-300">
            DungeonGate is still being built. The first Windows build will be here when it&apos;s ready.
          </p>
          <Link
            href="/dungeongate"
            className="mt-10 inline-flex items-center gap-2 rounded-sm border border-stone-300/40 bg-black/40 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-stone-100 transition hover:border-amber-300 hover:text-amber-200"
            style={serif}
          >
            <ArrowLeft className="h-4 w-4" /> Back to DungeonGate
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
