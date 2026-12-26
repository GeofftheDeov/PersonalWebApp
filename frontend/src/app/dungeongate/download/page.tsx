import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import { img, serif } from "../content";
import DownloadPanel from "./DownloadPanel";
import { button } from "./button";

export const metadata = { title: "Download DungeonGate" };

/** Where testers get the installer. What it shows depends on who's asking: ./DownloadPanel.tsx. */
export default function DungeonGateDownloadPage() {
  return (
    <div className="flex min-h-[calc(100vh-76px)] flex-col bg-[#0b0910] text-stone-200">
      <section className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24">
        <img src={img("descend")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,9,16,0.6)_0%,rgba(11,9,16,0.95)_75%)]" />
        <div className="relative z-10 w-full max-w-xl text-center">
          <DownloadPanel />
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
