"use client";

import { useState } from "react";
import { DOMAINS, img, serif } from "./content";

/**
 * "Five domains. Five bosses.": a button per domain, and the chosen one's
 * picture, terrain and monsters, in its colour.
 */
export default function DomainPicker() {
  const [active, setActive] = useState(0);
  const d = DOMAINS[active];

  return (
    <section id="domains" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <h2 className="text-center text-3xl uppercase tracking-[0.2em] sm:text-5xl" style={serif}>
        Five domains. <span style={{ color: d.color }} className="transition-colors">Five bosses.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-stone-400">
        No two floors are the same. Each one rings a heart room for every domain, with its mana font and its boss&apos;s lair beside it.
      </p>

      <div className="mt-12 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Domains">
        {DOMAINS.map((x, i) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={i === active}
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
        role="tabpanel"
        className="mt-8 grid overflow-hidden rounded-sm border md:grid-cols-[1.6fr_1fr]"
        style={{ borderColor: `${d.color}66`, boxShadow: `0 0 80px ${d.color}22` }}
      >
        <div className="relative aspect-video">
          {DOMAINS.map((x, i) => (
            <img
              key={x.key}
              src={img(x.img)}
              alt={i === active ? `The ${x.name} domain` : ""}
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
            ].map(([rank, name]) => (
              <div key={rank} className="flex items-baseline justify-between border-b border-white/10 pb-2">
                <dt className="uppercase tracking-[0.2em] text-stone-500">{rank}</dt>
                <dd className="text-lg" style={{ ...serif, color: rank === "Boss" ? d.color : undefined }}>{name}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
