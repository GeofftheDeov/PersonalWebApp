"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Download, LogIn } from "lucide-react";
import { ApiError } from "@gtd/shared/api";
import { RETURN_PARAM } from "@gtd/shared/session";
import { api, errorOf } from "@/lib/api";
import { canAdmin, useSession } from "@/lib/session";
import { display, gold, serif } from "../content";
import Testers from "./Testers";
import { button, goldOutline } from "./button";

interface Release {
  version: string;
  size: number | null;
  notes: string[];
}

type Access =
  | { state: "loading" }
  | { state: "refused" }
  | { state: "failed"; error: string }
  | { state: "allowed"; release: Release | null };

/**
 * The installer, for the accounts an admin has let in: everybody else is told how to get in, and not
 * what there is. The backend decides (backend/routes/dungeongateRoutes.ts), and hands out a link that
 * works for a few minutes each time.
 */
export default function DownloadPanel() {
  const { status, user, capabilities } = useSession();
  const [access, setAccess] = useState<Access>({ state: "loading" });
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status !== "signedIn") return;
    let gone = false;
    setAccess({ state: "loading" });
    api.get<{ release: Release | null }>("/api/dungeongate/release")
      .then(({ release }) => { if (!gone) setAccess({ state: "allowed", release }); })
      .catch((e) => {
        if (gone) return;
        setAccess(e instanceof ApiError && e.status === 403
          ? { state: "refused" }
          : { state: "failed", error: errorOf(e, "The download couldn't be loaded. Try again in a moment.") });
      });
    return () => { gone = true; };
  }, [status, user?.id]);

  const download = async () => {
    setStarting(true);
    setError("");
    try {
      const { url } = await api.get<{ url: string }>("/api/dungeongate/download");
      window.location.assign(url);
    } catch (e) {
      setError(errorOf(e, "The download didn't start. Try again in a moment."));
    } finally {
      setStarting(false);
    }
  };

  if (status === "signedOut") {
    return (
      <Notice title="Testers only">
        <p>DungeonGate is in testing. If you&apos;ve been let in, sign in to download it.</p>
        <Link
          href={`/login?${RETURN_PARAM}=${encodeURIComponent("/dungeongate/download")}`}
          className={`${button} ${goldOutline} mt-10`}
          style={serif}
        >
          <LogIn className="h-4 w-4" /> Sign in
        </Link>
      </Notice>
    );
  }
  if (status === "loading" || access.state === "loading") {
    return <p className="text-lg text-stone-400" role="status">Asking the gatekeeper…</p>;
  }
  if (access.state === "failed") return <Notice title="The Gate is stuck"><p>{access.error}</p></Notice>;
  if (access.state === "refused") {
    return (
      <Notice title="Testers only">
        <p>
          This account hasn&apos;t been let in yet. Ask whoever invited you, and give them your email
          {user?.email ? <>: <span className="text-stone-100">{user.email}</span></> : "."}
        </p>
      </Notice>
    );
  }

  const { release } = access;
  return (
    <>
      {release ? (
        <>
          <h1 className={`text-4xl sm:text-6xl ${gold}`} style={display}>Enter the Gate</h1>
          <p className="mt-6 text-lg text-stone-300">
            DungeonGate {release.version} for Windows
            {release.size ? <span className="text-stone-400"> · {Math.round(release.size / 1048576)} MB</span> : null}
          </p>
          <button type="button" onClick={download} disabled={starting} className={`${button} ${goldOutline} mt-10`} style={serif}>
            <Download className="h-4 w-4" /> Download for Windows
          </button>
          {error && <p className="mt-4 text-sm text-red-300" role="alert">{error}</p>}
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
        <Notice title="The Gate is not open yet">
          <p>DungeonGate is still being built. The first Windows build will be here when it&apos;s ready.</p>
        </Notice>
      )}
      {canAdmin(capabilities) && <Testers />}
    </>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className={`text-4xl sm:text-6xl ${gold}`} style={display}>{title}</h1>
      <div className="mt-6 text-lg text-stone-300">{children}</div>
    </>
  );
}
