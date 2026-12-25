/**
 * PROTOTYPE — throwaway. Three landing-page variants for the DungeonGate
 * subsection, switchable via `?variant=A|B|C` on /dungeongate/prototype.
 * The winner gets rewritten properly at /dungeongate; the rest stay on the
 * claude/dungeongate-landing-prototype branch.
 *
 * Pictures and the loop are cut from the DungeonGate trailer
 * (art/trailer in the DungeonGate repo).
 */
import { Suspense } from "react";
import Prototype from "./_variants/Prototype";

export const metadata = { title: "DungeonGate (prototype)" };

export default function Page() {
  return (
    <>
      {/* The trailer's typefaces. next/font is out: the app builds with Babel (.babelrc). */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400..900&family=Cinzel+Decorative:wght@700;900&display=swap"
      />
      <Suspense>
        <Prototype />
      </Suspense>
    </>
  );
}
