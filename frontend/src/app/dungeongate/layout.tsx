/**
 * The DungeonGate section: its landing page and its download page. Both use
 * the trailer's typefaces, Cinzel and Cinzel Decorative. They come from
 * Google Fonts as globals.css's do, since next/font needs SWC and the app
 * builds with Babel (.babelrc).
 */
export default function DungeonGateLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400..900&family=Cinzel+Decorative:wght@700;900&display=swap"
      />
      {children}
    </>
  );
}
