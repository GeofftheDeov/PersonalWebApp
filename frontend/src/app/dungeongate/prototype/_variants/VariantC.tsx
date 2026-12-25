"use client";

// PROTOTYPE — C: the page is the run. Full-screen panels in the trailer's
// order, captions like its title cards, a depth gauge down the side, and a
// download pill that follows you down. The last panel is the choice:
// extract (download) or descend (scroll on to the details).

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import Footer from "@/components/Footer";
import { DOMAINS, IMG, SUBLINE, TAGLINE, display, serif } from "./content";

const DEPTHS = ["Town", "The Gate", "Floor 1", "Floor 2", "The Lair", "Extract"];

function Panel({
  id,
  img,
  children,
  align = "bottom",
}: {
  id: number;
  img: string;
  children: React.ReactNode;
  align?: "bottom" | "center";
}) {
  const shade =
    align === "center"
      ? "bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.45)_60%,rgba(0,0,0,0.7)_100%)]"
      : "bg-gradient-to-t from-black via-black/30 to-black/40";
  return (
    <section data-depth={id} className="relative flex min-h-screen w-full overflow-hidden">
      <img src={IMG(img)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className={`absolute inset-0 ${shade}`} />
      <div
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-col px-8 pb-24 pl-20 md:pl-32 ${align === "center" ? "items-center justify-center text-center" : "justify-end"}`}
      >
        {children}
      </div>
    </section>
  );
}

function Caption({ children, small }: { children: React.ReactNode; small?: React.ReactNode }) {
  return (
    <div>
      <h2 className="max-w-3xl text-4xl uppercase leading-tight tracking-[0.12em] text-stone-50 drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)] sm:text-6xl" style={serif}>
        {children}
      </h2>
      {small && <div className="mt-4 max-w-xl text-lg text-stone-300">{small}</div>}
    </div>
  );
}

export default function VariantC() {
  const [depth, setDepth] = useState(0);
  const [openDomain, setOpenDomain] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>("[data-depth]") ?? [];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setDepth(Number((e.target as HTMLElement).dataset.depth));
      },
      { threshold: 0.5 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="relative bg-black text-stone-200">
      {/* Depth gauge */}
      <nav className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 md:block" aria-label="Depth">
        <ol className="relative space-y-6 rounded-sm border-l border-stone-500/70 bg-black/55 py-4 pl-5 pr-4 backdrop-blur-sm">
          {DEPTHS.map((d, i) => (
            <li key={d} className="relative">
              <span
                className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rotate-45 border transition ${i === depth ? "border-violet-300 bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.9)]" : i < depth ? "border-stone-400 bg-stone-500" : "border-stone-600 bg-black"}`}
              />
              <span className={`text-[11px] uppercase tracking-[0.25em] transition ${i === depth ? "text-violet-200" : "text-stone-400"}`} style={serif}>
                {d}
              </span>
            </li>
          ))}
        </ol>
      </nav>

      {/* Following download pill */}
      <a
        href="#extract"
        className="fixed right-5 top-[92px] z-40 inline-flex items-center gap-2 rounded-full border border-violet-300/60 bg-black/60 px-5 py-2.5 text-xs uppercase tracking-[0.25em] text-violet-100 backdrop-blur transition hover:bg-violet-500/30"
        style={serif}
      >
        <Download className="h-4 w-4" /> Download
      </a>

      {/* 0 Town */}
      <Panel id={0} img="town" align="center">
        <h1 className="bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-6xl font-black text-transparent drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)] sm:text-8xl" style={display}>
          DungeonGate
        </h1>
        <p className="mt-4 text-lg uppercase tracking-[0.3em] text-stone-50 drop-shadow sm:text-2xl" style={serif}>{TAGLINE}</p>
        <p className="mt-16 text-sm uppercase tracking-[0.3em] text-stone-300" style={serif}>Every adventure begins in town</p>
        <div className="mt-4 flex gap-8 text-2xl uppercase tracking-[0.2em] text-amber-200" style={serif}>
          <span>Trade</span><span>Forge</span><span>Duel</span>
        </div>
        <ChevronDown className="mt-12 h-8 w-8 animate-bounce text-stone-300" />
      </Panel>

      {/* 1 Gate */}
      <Panel id={1} img="gate-close">
        <Caption small="Queue at the portal. Four teams drop onto every floor, and bots fill any team that's missing.">Then you step through the Gate</Caption>
      </Panel>

      {/* 2 Floor 1: domains accordion */}
      <section data-depth={2} className="relative flex min-h-screen w-full flex-col justify-center bg-[#07060a] px-8 py-24 pl-20 md:pl-32">
        <div className="mx-auto w-full max-w-6xl">
          <Caption small="Every floor is built fresh: a heart room for each of five domains, each with its mana font and its boss.">No two floors are the same</Caption>
          <div className="mt-12 flex h-[60vh] min-h-[380px] gap-2">
            {DOMAINS.map((d, i) => (
              <button
                key={d.key}
                onMouseEnter={() => setOpenDomain(i)}
                onFocus={() => setOpenDomain(i)}
                onClick={() => setOpenDomain(i)}
                className="relative overflow-hidden rounded-sm text-left transition-[flex] duration-500"
                style={{ flex: i === openDomain ? 5 : 1, boxShadow: i === openDomain ? `0 0 0 1px ${d.color}` : undefined }}
              >
                <img src={IMG(d.img)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/30" />
                <span
                  className={`absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap text-sm uppercase tracking-[0.3em] transition-opacity ${i === openDomain ? "opacity-0" : "opacity-100"} [writing-mode:vertical-rl]`}
                  style={{ ...serif, color: d.color }}
                >
                  {d.name}
                </span>
                <div className={`absolute bottom-0 left-0 p-6 transition-opacity duration-300 ${i === openDomain ? "opacity-100" : "opacity-0"}`}>
                  <p className="text-3xl uppercase tracking-[0.15em]" style={{ ...serif, color: d.color }}>{d.name}</p>
                  <p className="mt-1 text-stone-200">{d.blurb}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.25em] text-stone-400" style={serif}>Boss · {d.boss}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Floor 2: combat + runes */}
      <Panel id={3} img="combat">
        <Caption
          small={
            <ol className="mt-2 space-y-1 text-base uppercase tracking-[0.2em] text-stone-300" style={serif}>
              <li>Mine crystals for rune fragments</li>
              <li>Imbue them at the mana fonts</li>
              <li>Then unleash them</li>
            </ol>
          }
        >
          Steel, shield and sorcery
        </Caption>
      </Panel>

      {/* 4 Lair */}
      <Panel id={4} img="boss-fight">
        <Caption small="Fall, and what you carried is theirs to take.">Brave the lairs</Caption>
      </Panel>

      {/* 5 Extract: the download */}
      <section id="extract" data-depth={5} className="relative flex min-h-screen w-full items-center overflow-hidden">
        <img src={IMG("descend")} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-6 px-8 pl-20 md:grid-cols-2 md:pl-32">
          <div className="rounded-sm border border-amber-300/50 bg-black/70 p-8 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-200/80" style={serif}>Extract</p>
            <h2 className="mt-2 text-3xl uppercase tracking-[0.12em] text-stone-50" style={serif}>Take it home</h2>
            <p className="mt-3 text-stone-300">Download the early-access build and play.</p>
            <a
              href="#extract"
              className="mt-6 inline-flex items-center gap-3 rounded-sm bg-gradient-to-b from-amber-300 to-amber-600 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-stone-950"
              style={serif}
            >
              <Download className="h-4 w-4" /> Windows
            </a>
            <div className="mt-4 flex gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-500">
              <span className="rounded-sm border border-stone-700 px-2 py-1">macOS · later</span>
              <span className="rounded-sm border border-stone-700 px-2 py-1">Linux · later</span>
            </div>
          </div>
          <div className="rounded-sm border border-violet-300/40 bg-black/70 p-8 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.3em] text-violet-200/80" style={serif}>Or descend</p>
            <h2 className="mt-2 text-3xl uppercase tracking-[0.12em] text-stone-50" style={serif}>Deeper, for more</h2>
            <ul className="mt-3 space-y-2 text-stone-300">
              <li>Stash, backpack and a 2×2 safe pocket that survives death</li>
              <li>Insure gear before a run</li>
              <li>Craft spells from runes: bomb, projectile, wave or totem</li>
            </ul>
            <p className="mt-6 text-xs uppercase tracking-[0.25em] text-stone-500" style={serif}>{SUBLINE}</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
