# Mission 2027 — first draft

A private, responsive React app prototype with three experiences:
- Home: daily quest card, XP, filmstrip and event countdown examples.
- Someday, Somehow: freeform draggable vision board. Add photos and notes; positions and content persist in local browser storage.
- Month by Month: November exhibition concept and a locally saved curator reflection.

## Run locally
1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev` and open the local URL.

## Android
1. Install Android Studio and its Android SDK.
2. Run `npm run android:add` once.
3. Run `npm run android:sync`.
4. Run `npm run android:open` to open the native project in Android Studio.

## Current limitations / next development steps
- This is the first UI and interaction draft. It does not yet connect to Supabase.
- Current persistence is local to each browser/device using localStorage. The offline-first shared sync layer, authentication, private cloud storage, conflict handling and backups are planned next.
- Homepage images and vision-board starter pieces are placeholders, not the user's personal photographs. Add your own photos using the board's Add photo control.
- The Month by Month November exhibit uses illustrative content and can be populated with real monthly records later.
- Replace demo dates/countdowns and sample daily quest text with editable data.
- Keep the supplied reference screenshots in `references/` for future design refinement.

## Palette
`#F5EFC6` Transparent Yellow · `#4D0E12` Sceptre Red · `#A5BCD6` Cerulean Blue · `#4A2E27` Potting Soil · `#231815` Java Brown
