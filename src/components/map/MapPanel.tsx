"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef, useState } from "react";
import type {
  Map as MapLibreMap,
  Marker as MapLibreMarker,
  StyleSpecification,
} from "maplibre-gl";
import { NYC_CENTER, NYC_DEFAULT_ZOOM } from "@/data/campuses";
import { boundsOf } from "@/lib/geo";
import { formatMoney } from "@/lib/format";
import type { Campus, ListingWithContext } from "@/types";
import { MapFallback } from "./MapFallback";

/**
 * A raster basemap declared inline rather than fetched as a style.json.
 *
 * CARTO Positron needs no API key, and keeping the style object local means
 * the map still initialises (and markers still position correctly) even if the
 * tile CDN is unreachable — we only lose the imagery, not the map.
 */
const BASEMAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    carto: {
      type: "raster",
      tileSize: 256,
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
      ],
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>',
    },
  },
  layers: [{ id: "carto", type: "raster", source: "carto" }],
};

const STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE_URL;

export interface MapPanelProps {
  rows: ListingWithContext[];
  campus: Campus | null;
  selectedId: string | null;
  onSelect: (listingId: string) => void;
}

type MapStatus = "loading" | "ready" | "failed";

/** Builds the price-tag pin element for one listing. */
function createListingMarkerElement(row: ListingWithContext): HTMLButtonElement {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "ax1s-pin";
  element.textContent = formatMoney(row.listing.price, "No price");
  element.setAttribute(
    "aria-label",
    `${row.listing.title}, ${formatMoney(row.listing.price, "price not listed")}, ${row.listing.neighborhood}`,
  );
  if (row.listing.price === null) element.dataset.noPrice = "true";
  if (row.listing.orb.available) element.dataset.orb = "true";
  return element;
}

function createCampusMarkerElement(campus: Campus): HTMLDivElement {
  const element = document.createElement("div");
  element.className = "ax1s-campus-pin";
  element.textContent = campus.shortName;
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", `${campus.name} campus`);
  return element;
}

export function MapPanel({ rows, campus, selectedId, onSelect }: MapPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const listingMarkersRef = useRef<Map<string, MapLibreMarker>>(new Map());
  const campusMarkerRef = useRef<MapLibreMarker | null>(null);

  const [status, setStatus] = useState<MapStatus>("loading");
  const [failureReason, setFailureReason] = useState("WebGL unavailable");
  const [tilesUnavailable, setTilesUnavailable] = useState(false);

  // Keep the latest onSelect without making the init effect depend on it —
  // re-creating the map on every render would be catastrophic.
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  /* ---- initialise the map exactly once ---- */
  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    // Captured for the cleanup closure. `.current` is never reassigned on
    // these refs, only mutated, so the local alias stays correct.
    const listingMarkers = listingMarkersRef.current;

    (async () => {
      try {
        // Dynamic import keeps ~900 KB of MapLibre out of the initial bundle
        // and off the server, where `window` does not exist.
        const maplibre = await import("maplibre-gl");
        if (cancelled) return;

        const map = new maplibre.Map({
          container,
          style: STYLE_URL ?? BASEMAP_STYLE,
          center: [...NYC_CENTER] as [number, number],
          zoom: NYC_DEFAULT_ZOOM,
          attributionControl: { compact: true },
          // Two-finger pan on touch, so the page can still be scrolled.
          cooperativeGestures: true,
        });

        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        map.on("load", () => {
          if (!cancelled) setStatus("ready");
        });

        map.on("error", (event) => {
          // Tile fetch failures are recoverable: the map still works, it just
          // has no imagery. Anything else means we could not start at all.
          const sourceId = (event as { sourceId?: string }).sourceId;
          if (sourceId === "carto") {
            if (!cancelled) setTilesUnavailable(true);
            return;
          }
          console.warn("[AX1S] MapLibre error", event.error ?? event);
        });

        map.on("sourcedata", (event) => {
          if (event.sourceId === "carto" && event.isSourceLoaded && !cancelled) {
            setTilesUnavailable(false);
          }
        });

        mapRef.current = map;
      } catch (error) {
        if (cancelled) return;
        console.warn("[AX1S] MapLibre failed to initialise", error);
        setFailureReason(
          error instanceof Error && /webgl/i.test(error.message)
            ? "WebGL unavailable"
            : "renderer could not start",
        );
        setStatus("failed");
      }
    })();

    return () => {
      cancelled = true;
      listingMarkers.forEach((marker) => marker.remove());
      listingMarkers.clear();
      campusMarkerRef.current?.remove();
      campusMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  /* ---- sync listing markers ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;

    let cancelled = false;

    (async () => {
      const { Marker } = await import("maplibre-gl");
      if (cancelled || !mapRef.current) return;

      const markers = listingMarkersRef.current;
      const nextIds = new Set(rows.map((row) => row.listing.id));

      // Drop markers for listings that filtered out.
      for (const [id, marker] of markers) {
        if (!nextIds.has(id)) {
          marker.remove();
          markers.delete(id);
        }
      }

      // Add markers for listings that filtered in.
      for (const row of rows) {
        if (markers.has(row.listing.id)) continue;

        const element = createListingMarkerElement(row);
        const marker = new Marker({ element, anchor: "bottom" })
          .setLngLat([...row.listing.coordinates] as [number, number])
          .addTo(map);

        element.addEventListener("click", (event) => {
          event.stopPropagation();
          onSelectRef.current(row.listing.id);
        });

        markers.set(row.listing.id, marker);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [rows, status]);

  /* ---- campus marker ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;

    let cancelled = false;

    (async () => {
      const { Marker } = await import("maplibre-gl");
      if (cancelled || !mapRef.current) return;

      campusMarkerRef.current?.remove();
      campusMarkerRef.current = null;

      if (!campus) return;

      campusMarkerRef.current = new Marker({
        element: createCampusMarkerElement(campus),
        anchor: "bottom",
      })
        .setLngLat([...campus.coordinates] as [number, number])
        .addTo(map);
    })();

    return () => {
      cancelled = true;
    };
  }, [campus, status]);

  /* ---- highlight the selected pin ---- */
  useEffect(() => {
    for (const [id, marker] of listingMarkersRef.current) {
      marker.getElement().classList.toggle("is-selected", id === selectedId);
    }

    const map = mapRef.current;
    if (!map || !selectedId || status !== "ready") return;

    const target = rows.find((row) => row.listing.id === selectedId);
    if (!target) return;

    map.easeTo({
      center: [...target.listing.coordinates] as [number, number],
      zoom: Math.max(map.getZoom(), 13.5),
      duration: 520,
    });
  }, [selectedId, rows, status]);

  /* ---- frame the current result set ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;

    const points = rows.map((row) => row.listing.coordinates);
    if (campus) points.push(campus.coordinates);

    const bounds = boundsOf(points);
    if (!bounds) {
      map.easeTo({ center: [...NYC_CENTER] as [number, number], zoom: NYC_DEFAULT_ZOOM });
      return;
    }

    map.fitBounds(bounds, { padding: 64, maxZoom: 14.5, duration: 620 });
    // Deliberately not reacting to `selectedId`: re-framing on every selection
    // would yank the map away from whatever the student was looking at.
  }, [rows, campus, status]);

  if (status === "failed") {
    return (
      <MapFallback
        rows={rows}
        campus={campus}
        selectedId={selectedId}
        onSelect={onSelect}
        reason={failureReason}
      />
    );
  }

  return (
    <div className="relative h-full w-full bg-surface-sunken">
      <div ref={containerRef} className="h-full w-full" aria-hidden="true" />

      {status === "loading" ? (
        <div className="absolute inset-0 grid place-items-center bg-surface-sunken">
          <p className="text-sm font-semibold text-muted">Loading map…</p>
        </div>
      ) : null}

      {tilesUnavailable ? (
        <p
          role="status"
          className="absolute inset-x-3 top-3 z-10 rounded-xl border border-gold bg-gold-soft px-3 py-2 text-xs font-semibold text-gold-ink shadow-sm"
        >
          Map imagery is not loading, but pins are still placed correctly. Your listings are
          unaffected.
        </p>
      ) : null}

      {/* The map canvas is aria-hidden; this is the accessible equivalent. */}
      <p className="sr-only">
        Map showing {rows.length} listings
        {campus ? ` around ${campus.name}` : " across New York City"}. Every listing on this map is
        also in the list, which is the keyboard-accessible way to browse them.
      </p>

      <style>{`
        .ax1s-pin {
          cursor: pointer;
          font: 700 12px/1 var(--font-sans), system-ui, sans-serif;
          color: #fff;
          background: var(--color-green);
          border: 2px solid #fff;
          border-radius: 20px;
          padding: 4px 9px;
          box-shadow: 0 2px 8px rgb(32 56 43 / 0.34);
          white-space: nowrap;
          transition: transform 140ms ease, background-color 140ms ease;
        }
        .ax1s-pin[data-no-price="true"] {
          background: var(--color-gold);
        }
        .ax1s-pin[data-orb="true"]::after {
          content: "";
          display: inline-block;
          width: 6px;
          height: 6px;
          margin-left: 5px;
          border-radius: 50%;
          background: #ecffed;
          box-shadow: 0 0 0 2px rgb(255 255 255 / 0.45);
          vertical-align: middle;
        }
        .ax1s-pin:hover {
          transform: scale(1.06);
        }
        .ax1s-pin.is-selected {
          background: var(--color-ink);
          transform: scale(1.12);
          box-shadow: 0 0 0 3px var(--color-green-bright), 0 4px 14px rgb(32 56 43 / 0.4);
        }
        .ax1s-campus-pin {
          font: 700 12px/1 var(--font-sans), system-ui, sans-serif;
          color: #fff;
          background: var(--color-navy);
          border: 2px solid #fff;
          border-radius: 20px;
          padding: 5px 10px;
          box-shadow: 0 2px 8px rgb(35 63 89 / 0.4);
          white-space: nowrap;
        }
        @media (prefers-reduced-motion: reduce) {
          .ax1s-pin { transition: none; }
        }
      `}</style>
    </div>
  );
}
