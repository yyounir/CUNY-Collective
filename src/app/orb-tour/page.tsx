import { Suspense } from "react";
import type { Metadata } from "next";
import { OrbTourViewer } from "./OrbTourViewer";

export const metadata: Metadata = {
  title: "Orb Walk-In — AX1S",
  description: "Virtual walkthrough of a listing, before you travel to see it.",
};

/**
 * The document loaded inside the Orb Walk-In iframe.
 *
 * `OrbTourViewer` reads `?listing=` with `useSearchParams`, so it sits behind
 * a Suspense boundary — with Cache Components enabled, that keeps the rest of
 * the route in the prerendered static shell instead of forcing the whole page
 * to render on the client.
 */
export default function OrbTourPage() {
  return (
    <Suspense
      fallback={
        <main className="grid h-dvh place-items-center bg-[#0c1714] text-sm font-semibold text-white/70">
          Loading tour…
        </main>
      }
    >
      <OrbTourViewer />
    </Suspense>
  );
}
