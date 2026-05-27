# TODO — Aanand Dairy Next.js prototype stabilization (PHASE 1.6)

## Completed
- [x] StatusBadge: remove non-canonical "All"; introduce `StatusBadgeStatus` union and make prop strictly canonical.
- [x] Fix accidental corruption in `app/lib/view-models/dashboard.ts`.

## In Progress / Next
- [ ] Fix Next.js type validation failures caused by utility modules living under `app/lib/`.
      - Move (or re-home) these modules out of `app/` so Next stops treating them as route handlers:
        - `app/lib/selectors/route.ts` -> `src/lib/selectors/route.ts`
        - `app/lib/selectors/route/route.ts` -> `src/lib/selectors/route/route.ts`
        - `app/lib/view-models/route.ts` -> `src/lib/view-models/route.ts`
      - Update all imports referencing the moved modules.
- [ ] Re-run:
      - `npx next build`
      - `npx tsc -p tsconfig.json --noEmit`
      - (then next Phase 1.6 steps: metrics normalization + admin pages selector-driven)

