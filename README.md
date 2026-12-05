# AX1S — Before You Visit

CUNY student housing & urban equity. A map-and-list search where the **whole**
cost of a room is on the card before you spend a fare going to see it: rent,
utilities, move-in fees, commute to your campus, data provenance, and the
tenant rights that apply to that specific listing.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind v4,
MapLibre GL and Lucide. Frontend only — the catalog is mock data and the one
API route is a reference implementation of the contract a Python/Ollama
backend would fulfil.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
```

No API keys, no environment variables, no backend. The basemap is CARTO
Positron (keyless) and everything else is local.

```bash
npm run build   # production build
npm run lint    # eslint
npx tsc --noEmit
```

## Layout

```
src/
  app/
    layout.tsx                 root layout, fonts, metadata, skip link
    page.tsx                   server shell -> <AppShell/>
    globals.css                design tokens (@theme) + MapLibre overrides
    api/parse-query/route.ts   POST /api/parse-query
    orb-tour/                  the document loaded inside the Orb iframe
  types/
    index.ts                   domain model (Listing, Campus, Filters, ...)
    api.ts                     the frontend <-> backend contract
  data/
    campuses.ts                8 CUNY campuses with coordinates + aliases
    mockListings.ts            11 listings, including the awkward ones
    resources.ts               support resources, keyed off the profile
  lib/
    parseQuery.ts              natural-language -> filters (pure)
    filters.ts                 filtering, sorting, empty-state recovery
    geo.ts                     haversine distance, commute estimate, bounds
    format.ts                  money/distance/date formatting, MTA colours
    useMediaQuery.ts           useSyncExternalStore media query
  services/
    searchApi.ts               the only module that knows a network exists
  components/
    AppShell.tsx               the single stateful component
    Header, SearchBar, FilterBar, ResultsPanel, ListingCard,
    ListingDetailDrawer, OrbWalkInModal, SupportProfileDrawer,
    MobilePreviewSheet, UnsupportedLocationBanner,
    map/MapPanel.tsx           MapLibre + custom price-tag pins
    map/MapFallback.tsx        projected pins when WebGL is unavailable
    ui/                        Drawer, Badge, Pill
public/thumbs/*.svg            generated flat-illustration thumbnails
```

## Swapping in the real backend

Everything the UI knows about the server is in `src/types/api.ts`, and the
only module that performs I/O is `src/services/searchApi.ts`.

```ts
POST /api/parse-query
  -> ParseQueryRequest  { query, currentFilters? }
  <- ParseQueryResponse { query, filters, interpretations,
                          unsupportedLocation, confidence }
```

Point `NEXT_PUBLIC_AX1S_API_BASE` at the real service and nothing in
`src/components` changes. The client validates the response shape and, on any
failure or a timeout over 2.5s, re-parses locally with the identical pure
function and labels the result **"Parsed offline"** in the UI. A demo should
degrade visibly, not silently.

`ListingsRequest` / `ListingsResponse` are specified in the same file for when
the catalog moves server-side.

## Decisions worth knowing

**A missing price is never a reason to hide a listing.** `price: null` is a
first-class value. Those listings survive a budget filter, render a
"Price Not Listed" badge, and sort last. `ax1s-bmcc-005` is the one in the
catalog — a rent-stabilized unit from NYC Open Data with no published rent.

**The budget filters on rent, but the warning fires on true cost.** A $1,175
room with $95 of utilities passes a $1,200 filter and then tells you that
$1,270/mo does not. `trueMonthlyCost` is rent + estimated utilities.

**Picking a campus means "near this campus".** Selecting one switches the
default sort to distance; anything over ~45 minutes door-to-door is flagged as
a long commute on the card. Commute times are estimates from straight-line
distance (see `estimateCommuteMinutes`), labelled as estimates everywhere they
appear. Real routing needs GTFS.

**The Student Support Profile cannot filter anything.** It lives in React
memory for one tab — no storage, no cookie, no network. It surfaces resources
and annotates cards. `applyFilters` does not take the profile as an argument,
which is the enforcement mechanism, not just the policy.

**The map is declared inline, not fetched.** `BASEMAP_STYLE` is a raster style
object, so the map initialises and positions pins correctly even when the tile
CDN is unreachable — you lose the imagery and get a banner, not the map. If
MapLibre cannot start at all (no WebGL), `MapFallback` projects the same pins
onto a grid and they stay clickable.

## The four edge-case states

| State | Try | What happens |
| --- | --- | --- |
| Exact match | `Find rooms under $1,200 near BMCC` | 5 results, flagship Tribeca listing (0.4 mi, Orb tour) first |
| Missing price | same search | `ax1s-bmcc-005` appears with a "Price Not Listed" badge, sorted last |
| Unsupported location | `cheap apartments near UCLA` | Navy banner naming the matched term, with one-click BMCC / Hunter / CCNY chips |
| Zero matches | `studios under $300` | Empty state offering "Raise budget to $1,390 (1)", "Show every room type", "Clear budget and room type (11)" — each count checked against the real catalog first |

Three listings carry an Orb Walk-In tour (`ax1s-bmcc-001`, `ax1s-bmcc-003`,
`ax1s-bc-001`). The tour opens in a sandboxed iframe with a
**Test on Mobile Viewport** toggle that constrains it to a 390px device frame.

## Accessibility

Single focus ring on every interactive element; drawers trap Tab, close on
Escape, and return focus to their trigger; the map canvas is `aria-hidden`
with the list as the keyboard-accessible equivalent; result counts are in
`aria-live` regions; subway bullets carry text labels; `prefers-reduced-motion`
is respected.

## This is a prototype

Listings are illustrative mock data built from realistic NYC patterns — not
live vacancies. Costs, commute times and eligibility rules are estimates meant
to help students prepare questions. Tenant-rights copy is general information,
not legal advice.
