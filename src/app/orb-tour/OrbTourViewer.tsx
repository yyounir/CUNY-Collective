"use client";

import { Compass, Hand, Maximize, Orbit } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { LISTINGS_BY_ID } from "@/data/mockListings";

/**
 * Stand-in for the real Orb capture viewer.
 *
 * This renders inside the Orb Walk-In modal's iframe. It is deliberately
 * self-contained — no network, no WebGL, no third-party SDK — so the tour
 * experience is demonstrable offline and on a weak phone. Swapping in a real
 * capture provider means replacing this route's URL in `listing.orb.tourUrl`
 * and nothing else.
 */

interface Scene {
  id: string;
  label: string;
  /** Horizontal strips painted across the panorama, back to front. */
  sky: string;
  wall: string;
  floor: string;
  accents: Array<{ left: string; width: string; height: string; bottom: string; color: string; radius?: string }>;
  hotspots: Array<{ left: string; top: string; label: string }>;
}

const SCENES: Scene[] = [
  {
    id: "bedroom",
    label: "Bedroom",
    sky: "linear-gradient(180deg,#dfe8e2 0%,#cfdbd4 100%)",
    wall: "linear-gradient(180deg,#f0ece1 0%,#e2ded1 100%)",
    floor: "linear-gradient(180deg,#b08456 0%,#8e6940 100%)",
    accents: [
      { left: "6%", width: "13%", height: "46%", bottom: "26%", color: "#cfe3ef", radius: "4px" },
      { left: "24%", width: "17%", height: "20%", bottom: "20%", color: "#4f6f63", radius: "6px" },
      { left: "46%", width: "9%", height: "30%", bottom: "20%", color: "#6c5844", radius: "4px" },
      { left: "62%", width: "15%", height: "44%", bottom: "26%", color: "#cfe3ef", radius: "4px" },
      { left: "84%", width: "11%", height: "26%", bottom: "20%", color: "#8a6a4f", radius: "4px" },
    ],
    hotspots: [
      { left: "12%", top: "40%", label: "Window faces Greenwich St" },
      { left: "32%", top: "62%", label: "Bed fits a full, not a queen" },
      { left: "68%", top: "38%", label: "Second window, north light" },
    ],
  },
  {
    id: "kitchen",
    label: "Kitchen",
    sky: "linear-gradient(180deg,#e3e7e4 0%,#d2d8d4 100%)",
    wall: "linear-gradient(180deg,#eef1ec 0%,#dfe4de 100%)",
    floor: "linear-gradient(180deg,#9aa3a0 0%,#7d8784 100%)",
    accents: [
      { left: "4%", width: "22%", height: "34%", bottom: "22%", color: "#5d6b64", radius: "4px" },
      { left: "30%", width: "12%", height: "48%", bottom: "22%", color: "#b9c2bb", radius: "4px" },
      { left: "47%", width: "20%", height: "30%", bottom: "22%", color: "#6d7a72", radius: "4px" },
      { left: "72%", width: "16%", height: "40%", bottom: "22%", color: "#c8cfc8", radius: "4px" },
    ],
    hotspots: [
      { left: "16%", top: "52%", label: "Shared by 3 tenants" },
      { left: "55%", top: "48%", label: "Gas range, no dishwasher" },
    ],
  },
  {
    id: "bathroom",
    label: "Bathroom",
    sky: "linear-gradient(180deg,#e6ecef 0%,#d6dee2 100%)",
    wall: "linear-gradient(180deg,#f2f5f6 0%,#e1e7e9 100%)",
    floor: "linear-gradient(180deg,#cfd6d8 0%,#b4bdbf 100%)",
    accents: [
      { left: "10%", width: "16%", height: "30%", bottom: "24%", color: "#ffffff", radius: "6px" },
      { left: "34%", width: "10%", height: "22%", bottom: "24%", color: "#f4f7f7", radius: "50%" },
      { left: "56%", width: "26%", height: "46%", bottom: "24%", color: "#dfe7e9", radius: "4px" },
    ],
    hotspots: [{ left: "64%", top: "44%", label: "Tub, no standing shower" }],
  },
  {
    id: "entry",
    label: "Stairwell & entry",
    sky: "linear-gradient(180deg,#d8d6cf 0%,#c6c4bd 100%)",
    wall: "linear-gradient(180deg,#e8e4d9 0%,#d6d2c6 100%)",
    floor: "linear-gradient(180deg,#8d8275 0%,#6f6659 100%)",
    accents: [
      { left: "8%", width: "14%", height: "52%", bottom: "20%", color: "#6f6659", radius: "3px" },
      { left: "38%", width: "24%", height: "16%", bottom: "20%", color: "#9a9183", radius: "3px" },
      { left: "70%", width: "18%", height: "50%", bottom: "20%", color: "#5e564b", radius: "3px" },
    ],
    hotspots: [
      { left: "14%", top: "38%", label: "4 flights, no elevator above 4" },
      { left: "76%", top: "42%", label: "Buzzer and mailboxes" },
    ],
  },
];

export function OrbTourViewer() {
  const searchParams = useSearchParams();
  const listingId = searchParams.get("listing");
  const listing = listingId ? LISTINGS_BY_ID.get(listingId) : undefined;

  const [sceneIndex, setSceneIndex] = useState(0);
  // 0 = looking straight ahead; range is -50..50 percent of the extra width.
  const [pan, setPan] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef<{ startX: number; startPan: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const scene = SCENES[sceneIndex];

  const clampPan = (value: number) => Math.min(50, Math.max(-50, value));

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      dragState.current = { startX: event.clientX, startPan: pan };
      setDragging(true);
    },
    [pan],
  );

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragState.current;
    const stage = stageRef.current;
    if (!state || !stage) return;
    const delta = ((event.clientX - state.startX) / stage.clientWidth) * 100;
    setPan(clampPan(state.startPan + delta));
  }, []);

  const endDrag = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragState.current = null;
    setDragging(false);
  }, []);

  const heading = Math.round(((-pan + 50) / 100) * 360);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-[#0c1714] text-white">
      <div
        ref={stageRef}
        role="application"
        aria-label={`Virtual tour: ${scene.label}. Drag or use the left and right arrow keys to look around.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") setPan((value) => clampPan(value + 8));
          if (event.key === "ArrowRight") setPan((value) => clampPan(value - 8));
        }}
        className={`relative min-h-0 flex-1 touch-none select-none overflow-hidden ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* The panorama is 180% of the stage, so there is somewhere to pan to. */}
        <div
          className="absolute inset-y-0 left-1/2 w-[180%] will-change-transform"
          style={{
            transform: `translateX(calc(-50% + ${pan * 0.8}%))`,
            transition: dragging ? "none" : "transform 220ms ease-out",
          }}
        >
          <div className="absolute inset-x-0 top-0 h-[22%]" style={{ background: scene.sky }} />
          <div className="absolute inset-x-0 top-[22%] h-[56%]" style={{ background: scene.wall }} />
          <div className="absolute inset-x-0 bottom-0 h-[22%]" style={{ background: scene.floor }} />

          {scene.accents.map((accent, index) => (
            <div
              key={`${scene.id}-accent-${index}`}
              className="absolute shadow-[0_6px_20px_rgb(0_0_0/0.18)]"
              style={{
                left: accent.left,
                width: accent.width,
                height: accent.height,
                bottom: accent.bottom,
                background: accent.color,
                borderRadius: accent.radius,
              }}
            />
          ))}

          {scene.hotspots.map((hotspot) => (
            <div
              key={hotspot.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: hotspot.left, top: hotspot.top }}
            >
              <span className="flex items-center gap-2 rounded-full bg-[#0c1714]/85 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#9ce6c2] shadow-[0_0_8px_#9ce6c2]" />
                {hotspot.label}
              </span>
            </div>
          ))}

          {/* Vignette, so the edges read as a lens rather than a flat image. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse at center, transparent 48%, rgb(12 23 20 / 0.42) 100%)" }}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3">
          <span className="flex items-center gap-1.5 rounded-full bg-[#0c1714]/80 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20">
            <Orbit className="h-3.5 w-3.5 text-[#9ce6c2]" aria-hidden="true" />
            {listing ? listing.title : "Orb Walk-In demo capture"}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#0c1714]/80 px-3 py-1.5 text-xs font-bold tabular-nums ring-1 ring-white/20">
            <Compass className="h-3.5 w-3.5 text-[#9ce6c2]" aria-hidden="true" />
            {heading}°
          </span>
        </div>

        <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto flex w-fit items-center gap-2 rounded-full bg-[#0c1714]/80 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20">
          <Hand className="h-3.5 w-3.5" aria-hidden="true" />
          Drag to look around
          <span className="text-white/55">·</span>
          <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
          {scene.label}
        </p>
      </div>

      <nav
        aria-label="Rooms in this tour"
        className="flex shrink-0 gap-2 overflow-x-auto border-t border-white/10 bg-[#0c1714] p-2.5"
      >
        {SCENES.map((candidate, index) => (
          <button
            key={candidate.id}
            type="button"
            aria-current={index === sceneIndex ? "true" : undefined}
            onClick={() => {
              setSceneIndex(index);
              // Walking into a room always starts you facing forward.
              setPan(0);
            }}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
              index === sceneIndex
                ? "bg-[#9ce6c2] text-[#0c1714]"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {candidate.label}
          </button>
        ))}
      </nav>

      <p className="shrink-0 bg-[#081110] px-3 py-1.5 text-center text-[10px] text-white/50">
        Demonstration capture. A virtual tour is not an inspection — confirm heat, water pressure
        and locks in person.
      </p>
    </main>
  );
}
