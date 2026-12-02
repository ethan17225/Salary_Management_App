# Scroll Layout Inside Astryx `<Dialog>`

## Problem / Symptom
Long modal dialogs (such as `ImportDialog` with the column mapping panel expanded or `PaychequeDialog` with paystub breakdown open) clipped vertically with no scrollbar when content exceeded `maxHeight` (`75dvh` / `88dvh`).

## Root Cause
Astryx's `<Dialog>` renders an internal `.inner` flex column with `flex: 1 1 auto; min-height: 0; overflow: hidden;` (`@astryxdesign/core/src/Dialog/Dialog.tsx`). When the direct child inside `<Dialog>` is a plain `<VStack>` or `<form>` with no scrollable flex-child region, overflowing content is clipped by `.inner`'s `overflow: hidden` instead of scrolling.

## Solution
Structure every `<Dialog>` child (`<div>` or `<form>`) as a flex column (`flex flex-col flex-1 min-h-0 gap-4`) with:
1. `<DialogHeader />` pinned at top
2. Scrollable body `<div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5"><VStack gap={4}>...</VStack></div>`
3. `<Divider />` and footer action `<HStack>` pinned at bottom

## Prevention / Guardrail
- All `<Dialog>` modals in `frontend/src/features/` must give their outer `<form>` / `<div>` `flex flex-col flex-1 min-h-0` and wrap scrollable fields in a `flex-1 min-h-0 overflow-y-auto` container with `maxHeight="88dvh"` set on `<Dialog>`.
