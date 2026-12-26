"use client";

import { useEffect, useState, type FormEvent } from "react";
import { UserPlus, X } from "lucide-react";
import { api, errorOf } from "@/lib/api";
import { serif } from "../content";
import { button, goldOutline } from "./button";

interface Tester {
  id: string;
  email: string | null;
  handle: string | null;
  name: string | null;
}

/** For admins: who may download the game, and the address its updates come from. */
export default function Testers() {
  const [testers, setTesters] = useState<Tester[] | null>(null);
  const [updateKey, setUpdateKey] = useState("");
  const [who, setWho] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ testers: Tester[]; updateKey: string }>("/api/dungeongate/testers")
      .then((r) => { setTesters(r.testers); setUpdateKey(r.updateKey); })
      .catch((e) => setError(errorOf(e, "The testers couldn't be loaded.")));
  }, []);

  const change = async (call: () => Promise<{ testers: Tester[] }>, fallback: string): Promise<boolean> => {
    setBusy(true);
    setError("");
    try {
      setTesters((await call()).testers);
      return true;
    } catch (e) {
      setError(errorOf(e, fallback));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const add = async (event: FormEvent) => {
    event.preventDefault();
    if (await change(() => api.post("/api/dungeongate/testers", { who }), "They couldn't be let in.")) setWho("");
  };
  const remove = (t: Tester) => change(() => api.delete(`/api/dungeongate/testers/${t.id}`), "They couldn't be removed.");
  const label = (t: Tester) => t.email ?? t.name ?? t.handle ?? t.id;

  return (
    <section aria-labelledby="testers" className="mt-12 rounded-sm border border-stone-300/20 bg-black/50 p-6 text-left">
      <h2 id="testers" className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200" style={serif}>Testers</h2>
      <p className="mt-2 text-sm text-stone-400">Only you see this. They need an account here first.</p>
      <form onSubmit={add} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={who}
          onChange={(e) => setWho(e.target.value)}
          aria-label="Email or handle#1234"
          placeholder="Email or handle#1234"
          required
          className="min-w-0 flex-1 rounded-sm border border-stone-300/30 bg-black/60 px-4 py-3 text-stone-100 placeholder:text-stone-500 focus:border-amber-300 focus:outline-none"
        />
        <button type="submit" disabled={busy} className={`${button} ${goldOutline} justify-center`} style={serif}>
          <UserPlus className="h-4 w-4" /> Let in
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-300" role="alert">{error}</p>}
      {testers?.length === 0 && <p className="mt-4 text-sm text-stone-400">Nobody yet.</p>}
      {testers && testers.length > 0 && (
        <ul className="mt-4 divide-y divide-stone-300/10">
          {testers.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-2">
              <span className="min-w-0 truncate text-stone-200">
                {label(t)}
                {t.name && t.name !== label(t) ? <span className="text-stone-500"> · {t.name}</span> : null}
              </span>
              <button
                type="button"
                onClick={() => remove(t)}
                disabled={busy}
                aria-label={`Remove ${label(t)}`}
                className="rounded-sm p-2 text-stone-400 transition hover:text-red-300 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {updateKey && (
        <details className="mt-6 text-sm text-stone-400">
          <summary className="cursor-pointer hover:text-stone-200">Update address for the build</summary>
          <p className="mt-2">
            <code>download</code> in the game&apos;s <code>release/release.json</code>. Installed copies fetch updates with it, so keep it private.
          </p>
          <code className="mt-2 block select-all break-all rounded-sm bg-black/60 p-3 text-stone-200">
            {`${window.location.origin}/api/dungeongate/update/{version}?key=${updateKey}`}
          </code>
        </details>
      )}
    </section>
  );
}
