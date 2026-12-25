"use client";

/**
 * PROTOTYPE ONLY. The floating bar that flips a prototype route between its
 * `?variant=` keys (← / → also work). Hidden in production builds so a stray
 * merge can't ship it.
 */
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: { key: string; name: string }[];
  current: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const index = Math.max(0, variants.findIndex((v) => v.key === current));

  const go = (step: number) => {
    const next = variants[(index + step + variants.length) % variants.length];
    router.replace(`${pathname}?variant=${next.key}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;

  const v = variants[index];
  return (
    <div className="fixed bottom-5 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-1 rounded-full bg-fuchsia-600 p-1 font-mono text-sm text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-2 ring-white">
      <button onClick={() => go(-1)} className="rounded-full px-3 py-1.5 hover:bg-white/20" aria-label="Previous variant">
        ←
      </button>
      <span className="whitespace-nowrap px-2">
        <b>{v.key}</b> — {v.name} <span className="opacity-70">({index + 1}/{variants.length})</span>
      </span>
      <button onClick={() => go(1)} className="rounded-full px-3 py-1.5 hover:bg-white/20" aria-label="Next variant">
        →
      </button>
    </div>
  );
}
