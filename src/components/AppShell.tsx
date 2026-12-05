"use client";

import { List, Map as MapIcon } from "lucide-react";
import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import { getCampus } from "@/data/campuses";
import { MOCK_LISTINGS } from "@/data/mockListings";
import {
  applyFilters,
  buildRecoverySuggestions,
  DEFAULT_FILTERS,
  sortListings,
  withContext,
} from "@/lib/filters";
import { useIsDesktop } from "@/lib/useMediaQuery";
import { parseSearchQuery } from "@/services/searchApi";
import {
  EMPTY_SUPPORT_PROFILE,
  type CampusId,
  type Filters,
  type RoomTypeFilter,
  type SortKey,
  type SupportProfile,
} from "@/types";
import type { ParseQueryResult } from "@/types/api";
import { FilterBar } from "./FilterBar";
import { Header } from "./Header";
import { ListingDetailDrawer } from "./ListingDetailDrawer";
import { MapPanel } from "./map/MapPanel";
import { MobilePreviewSheet } from "./MobilePreviewSheet";
import { OrbWalkInModal } from "./OrbWalkInModal";
import { ResultsPanel } from "./ResultsPanel";
import { SearchBar } from "./SearchBar";
import { SupportProfileDrawer } from "./SupportProfileDrawer";
import { UnsupportedLocationBanner } from "./UnsupportedLocationBanner";

type MobileView = "list" | "map";

/**
 * The single stateful component.
 *
 * Everything below it is presentational, which keeps the search bar, the
 * filter bar and the map honest: they all read from and write to one `Filters`
 * object, so the three can never disagree about what is being shown.
 */
export function AppShell() {
  const [query, setQuery] = useState("");
  const [lastResult, setLastResult] = useState<ParseQueryResult | null>(null);
  const [isParsing, startParsing] = useTransition();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  // `null` means "no explicit choice yet", so the default can follow the
  // campus without ever overriding a sort the student actually picked.
  const [sortKey, setSortKey] = useState<SortKey | null>(null);

  const [profile, setProfile] = useState<SupportProfile>(EMPTY_SUPPORT_PROFILE);
  const [profileOpen, setProfileOpen] = useState(false);

  const [requestedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [orbListingId, setOrbListingId] = useState<string | null>(null);

  const [mobileView, setMobileView] = useState<MobileView>("list");

  const isDesktop = useIsDesktop();
  const listScrollRef = useRef<HTMLDivElement>(null);

  /* ---------------- derived data ---------------- */

  const campus = getCampus(filters.campusId);

  const allRows = useMemo(
    () => withContext(MOCK_LISTINGS, filters, profile),
    [filters, profile],
  );

  // Picking a campus means "near this campus", so distance leads by default.
  // Without one, distance is meaningless and rent leads instead.
  const effectiveSortKey: SortKey =
    sortKey === null || (sortKey === "distance" && !filters.campusId)
      ? filters.campusId
        ? "distance"
        : "price"
      : sortKey;

  const visibleRows = useMemo(
    () => sortListings(applyFilters(allRows, filters), effectiveSortKey),
    [allRows, filters, effectiveSortKey],
  );

  const countsByRoomType = useMemo(() => {
    const roomTypes: RoomTypeFilter[] = [
      "all",
      "private-room",
      "shared-room",
      "studio",
      "subsidized",
    ];
    return Object.fromEntries(
      roomTypes.map((roomType) => [
        roomType,
        applyFilters(allRows, { ...filters, roomType }).length,
      ]),
    ) as Record<RoomTypeFilter, number>;
  }, [allRows, filters]);

  const suggestions = useMemo(
    () => (visibleRows.length === 0 ? buildRecoverySuggestions(allRows, filters) : []),
    [visibleRows.length, allRows, filters],
  );

  // Derived, not stored: a listing that filters out can never stay selected,
  // so there is no stale-selection state to clean up in an effect.
  const selectedRow = useMemo(
    () => visibleRows.find((row) => row.listing.id === requestedId) ?? null,
    [visibleRows, requestedId],
  );
  const selectedId = selectedRow?.listing.id ?? null;

  const orbListing = useMemo(
    () => MOCK_LISTINGS.find((listing) => listing.id === orbListingId) ?? null,
    [orbListingId],
  );

  const isDirty =
    filters.campusId !== DEFAULT_FILTERS.campusId ||
    filters.maxBudget !== DEFAULT_FILTERS.maxBudget ||
    filters.roomType !== DEFAULT_FILTERS.roomType ||
    query.length > 0;

  /* ---------------- actions ---------------- */

  const handleSearch = useCallback(
    (rawQuery: string) => {
      setBannerDismissed(false);

      startParsing(async () => {
        const result = await parseSearchQuery({
          query: rawQuery,
          currentFilters: filters,
        });

        setLastResult(result);

        // Only overwrite what the parser was actually confident about, so a
        // follow-up like "under $900" keeps the campus already on screen.
        setFilters((current) => ({
          campusId:
            result.filters.campusId !== undefined
              ? result.filters.campusId
              : current.campusId,
          maxBudget:
            result.filters.maxBudget !== undefined
              ? result.filters.maxBudget
              : current.maxBudget,
          roomType: result.filters.roomType ?? current.roomType,
        }));
      });
    },
    [filters],
  );

  const selectListing = useCallback(
    (listingId: string, origin: "list" | "map") => {
      setSelectedId(listingId);

      // A pin click always walks the student to the matching card.
      requestAnimationFrame(() => {
        document
          .getElementById(`listing-card-${listingId}`)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });

      if (origin === "map" && !isDesktop) {
        // On a phone, a pin gives a preview rather than taking the map away.
        setPreviewOpen(true);
        setDetailOpen(false);
        return;
      }

      setPreviewOpen(false);
      setDetailOpen(true);
    },
    [isDesktop],
  );

  const openOrb = useCallback((listingId: string) => {
    setOrbListingId(listingId);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setQuery("");
    setLastResult(null);
    setBannerDismissed(false);
    setSelectedId(null);
    setDetailOpen(false);
    setPreviewOpen(false);
  }, []);

  const applyProfile = useCallback((next: SupportProfile) => {
    setProfile(next);
    // The campus question is the one profile field that is also a filter, so
    // keep the two in step. Nothing else in the profile touches the results.
    if (next.campusId) {
      setFilters((current) => ({ ...current, campusId: next.campusId }));
    }
  }, []);

  const pickCampus = useCallback((campusId: CampusId) => {
    setFilters((current) => ({ ...current, campusId }));
    setBannerDismissed(true);
  }, []);

  const unsupportedLocation = lastResult?.unsupportedLocation ?? null;
  const showBanner = unsupportedLocation !== null && !bannerDismissed;

  /* ---------------- render ---------------- */

  return (
    <>
      <Header profile={profile} onOpenProfile={() => setProfileOpen(true)} />

      <SearchBar
        value={query}
        onChange={setQuery}
        onSubmit={handleSearch}
        isParsing={isParsing}
        lastResult={lastResult}
        resultCount={visibleRows.length}
      />

      {showBanner ? (
        <UnsupportedLocationBanner
          location={unsupportedLocation}
          onPickCampus={pickCampus}
          onDismiss={() => setBannerDismissed(true)}
        />
      ) : null}

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        sortKey={effectiveSortKey}
        onSortChange={setSortKey}
        countsByRoomType={countsByRoomType}
        isDirty={isDirty}
      />

      <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-8 pt-4 sm:px-6">
        {/* Mobile-only view switcher. */}
        <div
          role="group"
          aria-label="Switch between list and map"
          className="mb-3 flex rounded-xl border border-line bg-surface p-1 lg:hidden"
        >
          {(["list", "map"] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={mobileView === view}
              onClick={() => setMobileView(view)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition-colors ${
                mobileView === view ? "bg-green text-white" : "text-muted"
              }`}
            >
              {view === "list" ? (
                <List className="h-4 w-4" aria-hidden="true" />
              ) : (
                <MapIcon className="h-4 w-4" aria-hidden="true" />
              )}
              {view === "list" ? `List View (${visibleRows.length})` : "Map View"}
            </button>
          ))}
        </div>

        <div className="h-[72dvh] min-h-[460px] overflow-hidden rounded-2xl border border-line bg-surface shadow-sm lg:grid lg:h-[calc(100dvh-330px)] lg:min-h-[540px] lg:grid-cols-[45%_55%]">
          <div
            className={`h-full min-h-0 border-line lg:block lg:border-r ${
              mobileView === "list" ? "block" : "hidden"
            }`}
          >
            <ResultsPanel
              rows={visibleRows}
              totalInCatalog={MOCK_LISTINGS.length}
              filters={filters}
              campus={campus}
              selectedId={selectedId}
              suggestions={suggestions}
              onSelect={(listingId) => selectListing(listingId, "list")}
              onOpenOrb={openOrb}
              onApplySuggestion={setFilters}
              scrollContainerRef={listScrollRef}
            />
          </div>

          <div
            className={`h-full min-h-0 lg:block ${mobileView === "map" ? "block" : "hidden"}`}
          >
            <MapPanel
              rows={visibleRows}
              campus={campus}
              selectedId={selectedId}
              onSelect={(listingId) => selectListing(listingId, "map")}
            />
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-3xl text-center text-xs leading-relaxed text-muted">
          AX1S is a public-interest project. Listings in this build are illustrative mock data
          drawn from realistic NYC patterns — not live vacancies. Costs, commute times and
          eligibility rules are estimates to help you prepare questions, not legal or financial
          advice.
        </p>
      </main>

      {/* Overlays */}
      <SupportProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        onChange={applyProfile}
        onReset={() => setProfile(EMPTY_SUPPORT_PROFILE)}
      />

      <ListingDetailDrawer
        row={selectedRow}
        campus={campus}
        open={detailOpen && selectedRow !== null}
        onClose={() => setDetailOpen(false)}
        onOpenOrb={() => selectedRow && openOrb(selectedRow.listing.id)}
      />

      <OrbWalkInModal
        listing={orbListing}
        open={orbListing !== null}
        onClose={() => setOrbListingId(null)}
      />

      {previewOpen && !detailOpen && selectedRow !== null ? (
        <MobilePreviewSheet
          row={selectedRow}
          campus={campus}
          onOpenDetail={() => {
            setPreviewOpen(false);
            setDetailOpen(true);
          }}
          onClose={() => {
            setPreviewOpen(false);
            setSelectedId(null);
          }}
        />
      ) : null}
    </>
  );
}
