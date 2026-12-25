"use client";

// PROTOTYPE — A: the game's own look. A full-bleed trailer loop, the gold
// Cinzel title card, an interactive domain picker, and a download band.

import { useState } from "react";
import { Download, Play, Swords } from "lucide-react";
import Footer from "@/components/Footer";
import { DOMAINS, IMG, LOOP, LOOP_STEPS, SUBLINE, TAGLINE, display, serif } from "./content";

const gold = "bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-transparent";

export default function VariantA() {
  const [active, setActive] = useState(0);
  const d = DOMAINS[active];

  return (
    <div className="bg-[#0b0910] text-stone-200">
      {/* Hero */}
      <section className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={LOOP}
          poster={IMG("gate")}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,9,16,0.35)_0%,rgba(11,9,16,0.85)_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0910] to-transparent" />

        <div className="relative z-10 px-6 text-center">
          <h1 className={`text-6xl font-black drop-shadow-[0_4px_30px_rgba(251,191,36,0.35)] sm:text-8xl md:text-9xl ${gold}`} style={display}>
            DungeonGate
          </h1>
          <p className="mt-4 text-lg uppercase tracking-[0.3em] text-stone-100 sm:text-2xl" style={serif}>
            {TAGLINE}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-stone-400 sm:text-sm" style={serif}>
            {SUBLINE}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#download"
              className="inline-flex items-center gap-3 rounded-sm border border-amber-300 bg-gradient-to-b from-amber-300 to-amber-600 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-stone-950 shadow-[0_0_40px_rgba(251,191,36,0.35)] transition hover:brightness-110"
              style={serif}
            >
              <Download className="h-5 w-5" /> Download free
            </a>
            <a
              href="#trailer"
              className="inline-flex items-center gap-3 rounded-sm border border-stone-300/40 bg-black/40 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-stone-100 backdrop-blur transition hover:border-amber-300 hover:text-amber-200"
              style={serif}
            >
              <Play className="h-5 w-5" /> Watch the trailer
            </a>
          </div>
        </div>
      </section>

      {/* Domain picker */}
      <section className="relative mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-center text-3xl uppercase tracking-[0.2em] sm:text-5xl" style={serif}>
          Five domains. <span style={{ color: d.color }} className="transition-colors">Five bosses.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-stone-400">
          No two floors are the same. Each one rings a heart room for every domain, with its mana font and its boss&apos;s lair beside it.
        </p>

        <div className="mt-12 flex flex-wrap justify-center gap-2">
          {DOMAINS.map((x, i) => (
            <button
              key={x.key}
              onClick={() => setActive(i)}
              className="rounded-sm border px-5 py-2 text-sm uppercase tracking-[0.2em] transition"
              style={{
                ...serif,
                borderColor: i === active ? x.color : "rgba(255,255,255,0.15)",
                color: i === active ? x.color : undefined,
                background: i === active ? `${x.color}1a` : undefined,
              }}
            >
              {x.name}
            </button>
          ))}
        </div>

        <div
          className="mt-8 grid overflow-hidden rounded-sm border md:grid-cols-[1.6fr_1fr]"
          style={{ borderColor: `${d.color}66`, boxShadow: `0 0 80px ${d.color}22` }}
        >
          <div className="relative aspect-video">
            {DOMAINS.map((x, i) => (
              <img
                key={x.key}
                src={IMG(x.img)}
                alt={`The ${x.name} domain`}
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
                style={{ opacity: i === active ? 1 : 0 }}
              />
            ))}
          </div>
          <div className="flex flex-col justify-center gap-6 bg-black/50 p-8">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-stone-500" style={serif}>The {d.name} domain</p>
              <p className="mt-2 text-2xl text-stone-100" style={serif}>{d.blurb}</p>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ["Boss", d.boss],
                ["Elite", d.elite],
                ["Minion", d.minion],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between border-b border-white/10 pb-2">
                  <dt className="uppercase tracking-[0.2em] text-stone-500">{k}</dt>
                  <dd className="text-lg" style={{ ...serif, color: k === "Boss" ? d.color : undefined }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* The run */}
      <section className="border-y border-white/10 bg-black/40 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl uppercase tracking-[0.2em] sm:text-4xl" style={serif}>The run</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {LOOP_STEPS.map((s, i) => (
              <li key={s.title} className="group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10">
                  <img src={IMG(s.img)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 text-4xl text-amber-200/90 drop-shadow" style={display}>{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg uppercase tracking-[0.2em] text-amber-100" style={serif}>{s.title}</h3>
                <p className="mt-1 text-sm text-stone-400">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trailer slot */}
      <section id="trailer" className="mx-auto max-w-5xl px-6 py-24">
        <div className="relative aspect-video overflow-hidden rounded-sm border border-amber-300/30">
          <img src={IMG("boss-fight")} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40">
            <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-200 bg-black/50">
              <Play className="ml-1 h-9 w-9 text-amber-200" />
            </span>
            <span className="text-sm uppercase tracking-[0.3em] text-stone-200" style={serif}>Full trailer · 3:00</span>
          </div>
        </div>
      </section>

      {/* Download band */}
      <section id="download" className="relative overflow-hidden py-24">
        <img src={IMG("gate-close")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0910] via-[#0b0910]/80 to-transparent" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={`text-4xl sm:text-6xl ${gold}`} style={display}>Enter the Gate</h2>
            <p className="mt-3 max-w-md text-stone-300">Free early-access build. Every floor is shared with three other teams.</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <a
              href="#download"
              className="inline-flex items-center gap-3 rounded-sm border border-amber-300 bg-gradient-to-b from-amber-300 to-amber-600 px-10 py-5 text-base font-bold uppercase tracking-[0.2em] text-stone-950 shadow-[0_0_40px_rgba(251,191,36,0.35)]"
              style={serif}
            >
              <Download className="h-5 w-5" /> Download for Windows
            </a>
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-stone-500">
              <Swords className="h-3.5 w-3.5" /> v0.1 · Windows 10/11 · installer TBD
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
