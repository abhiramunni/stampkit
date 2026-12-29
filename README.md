# StampKit — Your Stamp Album, Valued & Organised

StampKit is a free, single-page web app for stamp collectors. Catalogue your stamps by country, theme and condition, see a rough estimate of what the collection is worth, plan album pages, grade condition with a checklist, and keep a want list with a budget. No signup, no backend — everything is saved in your browser's localStorage on your own device.

## Features

- **My Album** — 8 clearly-labelled sample stamps to explore with. Add, edit and delete your own stamps (name, country, year, theme, condition, quantity, catalogue value). Search, filter by country / theme / condition, sort by year or value, and use the country index tabs on the side. Tap any stamp to see it under the magnifier drawer with its full value math.
- **Value estimator** — estimated value = catalogue value × condition factor × quantity. Factors: Mint Never Hinged 100%, Mint Hinged 70%, Used Fine 45%, Used 25%.
- **Want List** — stamps you are hunting for with a maximum budget each; mark them found when you get them. The total open budget is always visible.
- **Album Page Planner** — page size (A4 / Letter), stamp size (small 25×30 mm, medium 35×40 mm, large / miniature sheet 50×60 mm) and margin → stamps across × down, stamps per page, and pages needed (5 mm gaps between stamps).
- **Condition Grader** — six plain-language checks (gum, hinge mark, perforations, centring, faults, postmark) → a suggested grade and value factor.
- **Care Checklist** — eight tickable habits (tweezers, mounts vs hinges, humidity, silica gel, soaking used stamps, drying flat, sunlight, clean hands), persisted with progress.
- **Six plain-words guides** — starting out, themes, hinges vs mounts, reading catalogue values, spotting fakes/reprints, and storing stamps in Indian humidity.
- Copy a collection summary, remove the sample stamps (your own stamps stay), or erase everything with a two-tap confirm.
- Cinematic perforated-stamp intro (tap to skip, quick on return visits) and a 3-step onboarding coach.

## How to use

1. Open `index.html` in any modern browser (or the published GitHub Pages link).
2. Explore the sample album, tap a stamp to see the magnifier view.
3. Add your own stamps with the form — catalogue value is the price in a stamp catalogue for a perfect mint copy.
4. When you are ready, tap **Remove sample stamps**; your own stamps are untouched.
5. Use the Want List before fairs/auctions, the Page Planner before buying pages, and the Grader before trusting a value.

## Hand-checked example

Sample album value, worked by hand (catalogue × factor × quantity):

| Stamp | Math | Estimate |
|---|---|---|
| India 1947 Independence (MNH) | 1 × ₹1,200 × 100% | ₹1,200 |
| India 1948 Gandhi (MH) | 1 × ₹2,500 × 70% | ₹1,750 |
| UK 1840 Penny Black replica (Used) | 1 × ₹800 × 25% | ₹200 |
| USA 1940 Famous Americans (Used Fine) | 2 × ₹600 × 45% | ₹540 |
| Japan 1964 Tokyo Olympics (MNH) | 3 × ₹400 × 100% | ₹1,200 |
| France 1950 Art Series (MH) | 2 × ₹900 × 70% | ₹1,260 |
| Australia 1932 Harbour Bridge (Used Fine) | 1 × ₹1,800 × 45% | ₹810 |
| Germany 1951 Nature Issue (Used) | 4 × ₹300 × 25% | ₹300 |
| **Total** | **15 stamps, 7 countries, 7 themes** | **₹7,260** |

Page planner example: A4 (210×297 mm), medium stamps (35×40 mm), 15 mm margins → usable 180×267 mm → 4 across × 6 down = **24 stamps per page**; 45 stamps need 2 pages, 49 need 3.

## Tech

- One self-contained `index.html` — HTML, CSS and vanilla JavaScript, no build step, no backend.
- Data in `localStorage` under the key `stampkit_v1`. Works offline once loaded (Google Fonts and the two photos aside).
- Warm editorial design: ivory paper, espresso ink, bronze/amber/terracotta; Fraunces + Inter; perforated stamp-sheet layout with country index tabs and a magnifier detail drawer; Ken Burns drift on the AI-generated philately photography.
- `qa-test.js` — jsdom functional tests (89 assertions): stats and value math, filters/sort, add/edit/delete, want list, planner math, grader, care persistence, remove-samples, two-tap erase, intro/coach, zero uncaught JS errors. Run with `node qa-test.js` (expects jsdom at `../sundown/node_modules/jsdom`, as in sibling projects).

## Privacy

Your collection never leaves your device. There is no account, no analytics, no tracking and no network call with your data. Erasing is two taps in the app, or clear site data in your browser.

## Disclaimer

Every value in StampKit is a rough estimate from the catalogue price you enter and a simple condition factor. It is **not** an appraisal, not a buying or selling price, and not a guarantee of authenticity. Catalogue prices are ceilings for perfect copies; real prices depend on condition, demand and the dealer. For a valuable stamp, get a recognised expert or dealer to examine it in person. The sample Penny Black is explicitly a replica.

## License

MIT — see `LICENSE`.
