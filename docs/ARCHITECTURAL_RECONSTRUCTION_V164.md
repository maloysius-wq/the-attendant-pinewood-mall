# Pinewood architectural reconstruction (approved 2026-11-30)
User approved full architectural reconstruction, superseding isolated prop batches. Preserve canonical 41 rooms, nine evidence, original store footprints and story routes, existing furniture, cinematic and local-only assets. V156 remains paused. No private Builder changes. No manual WASD/mobile tests.

## Survey
Run `surveyArchitectureV164()` against actual V67 shell; reports room and plate dimensions, portal apertures, same-plane wall overlap candidates, ceiling overlaps and G/M1 vertical intersections. A positive overlap is not automatically a defect (shared bearing and intentional enclosure are possible). Classify by cross-section before changing solids. Existing floor slabs .19 m, ceiling thickness .18 m, original G retail ceiling underside 5.21 m, gallery 5.19 m, M1 floor surface 5.4 m. The 22 x 69 m atrium and 18 m side walks are spatially oversized; use a hierarchical ceiling and beam language before moving rooms.

## V164 prototype
Review-only real V111 published assembly: west gallery x=-29..-11, z=-66..-53, one existing 13 m column bay adjacent to Fallow's and atrium. Architectural girders, connected inner pier beam, atrium-edge high beam, bulkhead, real tiled grid, vents, fitted luminaire housings, cladding confined to original column plinth, and continuous world-coordinate terrazzo inlay directly on existing floor material. Original wall and store fascia retained; canopy crown only. Existing flat skylight is NOT yet replaced. Compare identical cameras with baseline/new, inspection/ambient lighting; no private draft. Reuse existing local textures; no new remote assets. Architectural geometry is authored, not stand-in furniture.
Review page: `review/architecture-v164/`; not included in game, opening or Builder until visual review and integration. Target next: inspect artifact, refine aesthetics and transition details; then build full structural roof and section coordination. Do not treat this bay as a finished mall or publish as gameplay.

## Sequence
1. Measured survey and classification of ceiling/vertical/partition conflicts.
2. Representative bay and actual visual comparison.
3. Full atrium: pitched framed roof and fountain architecture, coordinated section/structure.
4. Both shopping walks: ceiling hierarchy, wall panels, floor inlays, bay rhythm.
5. Seven unique frontages, shop thresholds and interior architecture.
6. 1992 East Wing and expansion seam.
7. Staff/service spaces.
8. Basement/mezzanine vertical coordination, supports and building services.
9. Exterior/cinematic reconciliation.
10. Localized deterioration and real lighting circuits.
11. Whole-building route/AI/collision/asset/performance audit and publication.

Acceptance: actual desktop captures, source geometry/coverage, no detached fixtures, realistic physical scale, no opaque collision mismatches, native traversal/evidence and chapter continuity, shared scene and local asset audit. Benchmark boot and frame time before promotion. Source checks alone are not visual acceptance.

## Stage 2: full atrium design study
Initial actual 20 captures passed and were visually inspected (artifact 15389650958). The 222-part bay improved the ceiling but the adjacent 12.8m volume remained black and unstructured. Measured survey found four G-ceiling/M1-floor intersections totaling 387m² horizontal overlap and seven same-plane wall pairs; no ceiling-to-ceiling volumetric intersections. The 0.16–0.18m overlapping slabs require coordinated sections, not arbitrary deletion. Redundant same-plane wall pairs must be reviewed with actual door and finish boundaries. V71 broad screenshot timeout, V77 and unified passed; no production code changed.
Stage 2 replaces the flat skylight ONLY in the reversible review scene with raised gabled glazing, primary trusses on all ten original columns, longitudinal bearing beams, segmented roof panels and gable infill, five working suspended fixtures and one failed fixture (retire original four floating lights/markers only during comparison), plus a reconstructed masonry/tiled fountain within the original 5.57m radius and .83m height, preserving the authored octagonal centerpiece. Terrazzo ring uses original floor shader, not a second slab. Added four actual viewpoints. This is a design study, not engineering certification or gameplay integration; further review and coordinated exterior/vertical sections required before promoting.

## Stage 3: full west/east shopping galleries (review only)
Expand the proven 13m bay language across both canonical galleries (2,430m², 12 actual bays). Connect the unequal inner and shop-side pier grids by continuous longitudinal carriers, use transverse girders aligned with inner supports, continuous crown/atrium bulkheads, measured tile fields between beams, vents and restrained physical fixtures (one real point source per bay maximum). All eighteen existing gallery column footprints remain unchanged; no new walk-level solids. Layered wall face finish clipped to actual surveyed solid masonry; excludes glazing, shutters and tenant headers. Continuous mirrored world-coordinate inlay on actual terrazzo meshes (no duplicate floor slab); preserve all storefront wordmarks and furnishings. Existing V164 original bay source retained as historical focused fixture, but preview now uses full gallery plan, no duplicate prototype geometry. New views of both wings, Fallow's, Video Planet, atrium junction and roof. Browser comparison now applies view/fill/reconstruction in one render, rather than three renders per capture. Keep Stage 2 artifact independently tracked. No live game integration, structural slab or individual storefront redesign yet.
