"use client";

// PROTOTYPE — B: DungeonGate as one of the site's own projects. The
// portfolio's brutalist look (Permanent Marker, black borders, hard shadows)
// over the brick background; a spec sheet and a changelog; and a download
// card that admits there's no installer yet.

import { useState } from "react";
import Footer from "@/components/Footer";
import { DOMAINS, IMG, SUBLINE, TAGLINE } from "./content";

const btn =
  "group relative inline-flex h-14 items-center justify-center overflow-hidden border-4 border-black px-8 font-permanent text-lg uppercase tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-1 hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] active:scale-95";

const SPEC: [string, string][] = [
  ["Genre", "Roguelite extraction ARPG"],
  ["Camera", "Third-person, over the shoulder"],
  ["Look", "Cel-shaded, outlined"],
  ["Matches", "Four teams per floor; bots fill the gaps"],
  ["Client", "Unity 6 (URP) + Cinemachine"],
  ["Server", "SpacetimeDB, module in Rust"],
  ["Platform", "Windows"],
];

const LOG = [
  { date: "Dec 23, 2026", text: "Extraction inventory (stash, backpack, safe pocket), melee combat with swing trails, and four-team shared dungeons with bots." },
  { date: "Dec 20, 2026", text: "Domain heart rooms with a boss lair beside each mana font. The town rebuilt from scratch: forge, tavern, duel ring, and the Gate." },
  { date: "Sep 29, 2026", text: "Region monsters and bosses, organic caves carved from the WFC layout, enemy animation." },
];

export default function VariantB() {
  const [email, setEmail] = useState("");
  const [noted, setNoted] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-76px)] w-full flex-col">
      {/* Hero */}
      <section className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-8 py-16 md:grid-cols-2 md:py-24">
        <div>
          <span className="mb-6 inline-block -rotate-1 border-4 border-black bg-orange-500 px-3 py-1 font-permanent text-sm uppercase tracking-wider text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            Project · In development
          </span>
          <h1 className="-rotate-2 font-permanent text-6xl uppercase tracking-tighter text-white drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] sm:text-7xl md:text-8xl">
            Dungeon
            <br />
            <span className="inline-block skew-x-[-12deg] text-teal-400">Gate</span>
          </h1>
          <p className="mt-8 font-permanent text-2xl uppercase tracking-wide text-zinc-100 drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]">{TAGLINE}</p>
          <p className="mt-2 max-w-md text-lg font-semibold text-zinc-200 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            Gear up in town, drop through the Gate with three other teams, and get out with what you can carry. {SUBLINE}.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a href="#download" className={`${btn} bg-white text-black`}>
              <span className="absolute inset-0 translate-x-[-100%] bg-teal-600 transition-transform duration-300 group-hover:translate-x-0" />
              <span className="relative z-10 group-hover:text-white">Get the build</span>
            </a>
            <a href="#log" className={`${btn} bg-black text-white`}>
              <span className="absolute inset-0 translate-x-[-100%] bg-orange-500 transition-transform duration-300 group-hover:translate-x-0" />
              <span className="relative z-10 group-hover:text-black">Devlog</span>
            </a>
          </div>
        </div>

        {/* Polaroid pile */}
        <div className="relative mx-auto h-[380px] w-full max-w-[520px] sm:h-[440px]">
          {[
            { img: "town", cls: "left-0 top-6 -rotate-6", cap: "Town" },
            { img: "ice", cls: "right-0 top-0 rotate-3", cap: "Ice domain" },
            { img: "boss-fight", cls: "left-10 bottom-0 rotate-[-1deg] z-10", cap: "Infernal Lord" },
          ].map((p) => (
            <figure
              key={p.img}
              className={`absolute w-[78%] border-4 border-black bg-white p-2 pb-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] transition-transform hover:z-20 hover:rotate-0 hover:scale-105 ${p.cls}`}
            >
              <img src={IMG(p.img)} alt={p.cap} className="aspect-video w-full border-2 border-black object-cover" />
              <figcaption className="absolute bottom-1.5 left-3 font-permanent text-sm uppercase text-black">{p.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-24 px-8 pb-24">
        {/* The loop, as three big numbered rows */}
        <section className="border-4 border-black bg-white text-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
          {[
            ["01", "Gear up in town", "Trade with other players, imbue gear at the Rune Forge, buy from the merchant, duel in the ring.", "teal"],
            ["02", "Through the Gate", "Every floor is generated fresh, with a heart room for each of five domains. Mine crystals, craft runes, fight what lives there.", "orange"],
            ["03", "Get out alive", "Extract with your loot or descend for more. Die, and your corpse is anyone's to loot. Only the 2×2 safe pocket comes home.", "yellow"],
          ].map(([n, h, p, c], i) => (
            <div key={n} className={`grid items-center gap-6 p-8 md:grid-cols-[120px_1fr] ${i ? "border-t-4 border-black" : ""}`}>
              <span
                className={`font-permanent text-7xl ${c === "teal" ? "text-teal-600" : c === "orange" ? "text-orange-500" : "text-yellow-500"} drop-shadow-[3px_3px_0px_rgba(0,0,0,1)]`}
              >
                {n}
              </span>
              <div>
                <h3 className="font-permanent text-3xl uppercase">{h}</h3>
                <p className="mt-2 max-w-2xl text-lg font-medium text-zinc-700">{p}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Domains strip */}
        <section>
          <h2 className="mx-auto mb-10 w-fit rotate-1 border-b-4 border-black pb-2 font-permanent text-5xl uppercase tracking-tighter text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            Five domains
          </h2>
          <div className="flex flex-col gap-0 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] md:h-[340px] md:flex-row">
            {DOMAINS.map((d, i) => (
              <div
                key={d.key}
                className={`group relative h-40 flex-1 overflow-hidden transition-[flex] duration-500 hover:flex-[3] md:h-auto ${i ? "border-t-4 border-black md:border-l-4 md:border-t-0" : ""}`}
              >
                <img src={IMG(d.img)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-4">
                  <p className="font-permanent text-2xl uppercase" style={{ color: d.color }}>{d.name}</p>
                  <p className="max-h-0 overflow-hidden text-sm font-semibold text-white opacity-0 transition-all duration-500 group-hover:max-h-20 group-hover:opacity-100">
                    {d.blurb}. Boss: {d.boss}.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Spec sheet + log */}
        <section id="log" className="grid gap-10 md:grid-cols-2">
          <div className="border-4 border-black bg-zinc-900 text-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="border-b-4 border-black bg-teal-600 px-6 py-3 font-permanent text-2xl uppercase">Spec sheet</h3>
            <dl>
              {SPEC.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-b-2 border-zinc-800 px-6 py-3 last:border-0">
                  <dt className="font-permanent uppercase text-zinc-400">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="border-4 border-black bg-white text-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="border-b-4 border-black bg-orange-500 px-6 py-3 font-permanent text-2xl uppercase">Devlog</h3>
            <ol>
              {LOG.map((l) => (
                <li key={l.date} className="border-b-2 border-zinc-200 px-6 py-4 last:border-0">
                  <p className="font-permanent text-sm uppercase text-teal-700">{l.date}</p>
                  <p className="mt-1 font-medium">{l.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Download: honest about the installer */}
        <section id="download" className="relative -rotate-1 border-4 border-black bg-yellow-400 p-10 text-black shadow-[14px_14px_0px_0px_rgba(0,0,0,1)]">
          <div className="rotate-1 grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-permanent text-5xl uppercase tracking-tighter">No installer yet</h2>
              <p className="mt-3 max-w-xl text-lg font-semibold">
                Playtest builds for Windows are coming. Leave an address and you&apos;ll get the link when the first one&apos;s up.
              </p>
            </div>
            {noted ? (
              <p className="border-4 border-black bg-white px-6 py-4 font-permanent text-xl uppercase">Noted (prototype: nothing saved)</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNoted(true);
                }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-14 w-72 border-4 border-black bg-white px-4 text-lg font-semibold outline-none"
                />
                <button type="submit" className={`${btn} bg-black text-white`}>
                  <span className="absolute inset-0 translate-x-[-100%] bg-teal-600 transition-transform duration-300 group-hover:translate-x-0" />
                  <span className="relative z-10">Notify me</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
