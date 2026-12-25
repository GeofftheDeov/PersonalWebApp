import Link from "next/link";
import { Download, Skull } from "lucide-react";
import Footer from "@/components/Footer";
import DomainPicker from "./DomainPicker";
import { DOMAINS_LOOP, RUN, SUBLINE, TAGLINE, display, gold, img, serif } from "./content";

export const metadata = {
  title: "DungeonGate",
  description: `${TAGLINE}. ${SUBLINE}.`,
};

const goldButton =
  "inline-flex items-center gap-3 rounded-sm border border-amber-300 bg-gradient-to-b from-amber-300 to-amber-600 font-bold uppercase tracking-[0.2em] text-stone-950 shadow-[0_0_40px_rgba(251,191,36,0.35)] transition hover:brightness-110";

/**
 * DungeonGate's landing page, in the game's own look: the domain loop behind
 * the trailer's title card, the domains, the run, and the way to the
 * download page. Public, signed in or not.
 */
export default function DungeonGatePage() {
  return (
    <div className="bg-[#0b0910] text-stone-200">
      {/* Hero */}
      <section className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={DOMAINS_LOOP}
          poster={img("gate")}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,9,16,0.35)_0%,rgba(11,9,16,0.85)_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0910] to-transparent" />

        <div className="relative z-10 px-6 text-center">
          <h1 className={`text-5xl font-black drop-shadow-[0_4px_30px_rgba(251,191,36,0.35)] sm:text-8xl md:text-9xl ${gold}`} style={display}>
            DungeonGate
          </h1>
          <p className="mt-4 text-lg uppercase tracking-[0.3em] text-stone-100 sm:text-2xl" style={serif}>
            {TAGLINE}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-stone-400 sm:text-sm" style={serif}>
            {SUBLINE}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/dungeongate/download" className={`${goldButton} px-8 py-4 text-sm`} style={serif}>
              <Download className="h-5 w-5" /> Download
            </Link>
            <a
              href="#domains"
              className="inline-flex items-center gap-3 rounded-sm border border-stone-300/40 bg-black/40 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-stone-100 backdrop-blur transition hover:border-amber-300 hover:text-amber-200"
              style={serif}
            >
              <Skull className="h-5 w-5" /> Meet the bosses
            </a>
          </div>
        </div>
      </section>

      <DomainPicker />

      {/* The run */}
      <section className="border-y border-white/10 bg-black/40 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl uppercase tracking-[0.2em] sm:text-4xl" style={serif}>The run</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {RUN.map((step, i) => (
              <li key={step.title} className="group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10">
                  <img src={img(step.img)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 text-4xl text-amber-200/90 drop-shadow" style={display}>{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg uppercase tracking-[0.2em] text-amber-100" style={serif}>{step.title}</h3>
                <p className="mt-1 text-sm text-stone-400">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* To the download page */}
      <section className="relative overflow-hidden py-24">
        <img src={img("gate-close")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0910] via-[#0b0910]/80 to-transparent" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={`text-4xl sm:text-6xl ${gold}`} style={display}>Enter the Gate</h2>
            <p className="mt-3 max-w-md text-stone-300">Every floor is shared with three other teams. Bring your best gear, and get out with better.</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <Link href="/dungeongate/download" className={`${goldButton} px-10 py-5 text-base`} style={serif}>
              <Download className="h-5 w-5" /> Download for Windows
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
