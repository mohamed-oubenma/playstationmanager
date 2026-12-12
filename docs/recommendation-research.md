# PS3 and PS4 acquisition shortlist

Researched **12 December 2026** against the recorded starter inventory: **38 available PS4 games and 51 available PS3 games**. Selection has **no target count, minimum list size or maximum list size**. The current outcome is **102 PS4 picks and 59 PS3 picks**, ranked by suggested acquisition priority. These totals follow from the selected games; they are not quotas. Previously recommended games remain when supported by the research. The refresh replaces recommendation flags, not the entire inventory.

## Sources and selection

- [PlayStation Store, November 2026](https://blog.playstation.com/2026/12/07/playstation-store-november-2026s-top-downloads/): recent PS4 paid-download charts for US/Canada and Europe.
- [PlayStation Store, full year 2025](https://blog.playstation.com/2026/01/14/playstation-stores-top-downloads-of-2025/): a longer PS4 demand signal.
- [PlatPrices' PlayStation Store ratings](https://platprices.com/charts/top-rated/): another audience signal, including a PS4 table requiring 25,000 ratings. Some ratings span editions and PS4/PS5 releases. These are not PS4-only sales or local requests; its platform tags were not used as the authority for console compatibility.
- [Push Square PS4](https://www.pushsquare.com/guides/best-ps4-games) and [PS3](https://www.pushsquare.com/guides/best-ps3-games-of-all-time): community-rated lists, with at least 50 ratings required for inclusion. These measure reader preference rather than purchases. The lists span multiple pages.
- [PS3 sales compilation](https://en.wikipedia.org/wiki/List_of_best-selling_PlayStation_3_video_games): historical platform-specific reported sales, used qualitatively for Gran Turismo 5/6, Uncharted: Drake's Fortune and God of War: Ascension. Not a current sales chart.
- [GamesRadar's PS3 selection](https://www.gamesradar.com/best-ps3-games/): editorial support for Burnout Paradise, distinct from player ratings and sales.
- [GamesRadar's PS4 selection](https://www.gamesradar.com/best-ps4-games/): a second editorial view, including Battlefield 1, Fallout 4, Dishonored 2 and Wolfenstein II.
- Push Square's [fighting](https://www.pushsquare.com/guides/best-fighting-games-on-ps4), [racing](https://www.pushsquare.com/guides/best-racing-games-on-ps4?page=2) and [local multiplayer](https://www.pushsquare.com/guides/best-local-multiplayer-games-on-ps4?page=4) lists: genre-specific discovery to avoid relying solely on one general ranking.
- Title-specific player pages and reviews fill gaps for established series, including Street Fighter 6, Watch Dogs 2, Driver: San Francisco, Modern Warfare 3, Tekken Tag Tournament 2, Borderlands 2 and Sonic Generations. Each selected title links its supporting page in the app.

Admission uses chart presence, substantial positive player reception, inclusion among a platform's or genre's best games, or positive reception for an established series. Evidence strength varies; a genre favourite is not automatically as broadly wanted as a chart leader. Priority combines these separate signals with gaps in the recorded inventory, genre variety, and local multiplayer usefulness. It is an editorial acquisition order, not a source ranking or numerical demand score. Local customer requests and Morocco-specific demand have not been measured. Games already recorded as available are excluded from the shortlist.

No game was added to fill a count. Older football seasons largely duplicate the newer games and patches already owned. UFC 4 was removed from the researched selection because the previous support was an old monthly chart, while Tekken 7 and Mortal Kombat 11 now have genre-list support. Cyberpunk 2077's combined ratings do not resolve its PS4-specific reputation and performance concerns, so it is not an automatic recommendation. Redundant bundles, PS5-only games and VR requirements were checked during selection. Gran Turismo 7 and other titles with material connectivity requirements carry explicit notes.

The checked-in source of truth is [`data/recommendations.js`](../data/recommendations.js), which includes each selected game's source, priority, short reason, and relevant edition or play-mode notes. It adds 47 PS4 and 47 PS3 catalog entries in total, all unavailable by default. New titles use the existing placeholder when no local cover is mapped. All added sizes are approximate planning figures, not verified package measurements; actual installed size depends on region, edition, updates and DLC.

Online-service notes were checked against [PlayStation's discontinued services](https://www.playstation.com/en-gb/legal/gameservers/), the [GT5 closure notice](https://www.gran-turismo.com/us/news/00_4372104.html), [GT6 closure notice](https://www.gran-turismo.com/au/news/00_5985704.html), [Demon's Souls closure coverage](https://www.gamespot.com/articles/demons-souls-shuts-down-online-servers-soon-losing/1100-6455205/), and [Burnout Paradise closure coverage](https://www.pcgamesn.com/burnout-paradise/burnout-paradise-servers). Multiplayer usefulness refers to local play only where explicitly stated. Compatibility with the shop's particular console firmware and packages has not been verified.

## Saved data

The recommendation revision `2026-12-12.2` refreshes built-in recommendation flags once, including the first researched edition and imports from older backups. It keeps availability, existing game IDs, edited titles, sizes, drive labels, custom games and orders. Subsequent user edits to recommendations survive reloads and current-edition backups. Marking a recommended game available automatically removes it from the missing-games tab; the list is not replenished to a fixed count.

## Verification

Run `node --test tests/recommendations.test.js` for catalog integrity, saved-data migration and backup round-trip checks. This static JavaScript project has no configured lint or TypeScript pipeline; syntax can be checked using `node --check` on its JavaScript files.

All five tests, JavaScript syntax checks and whitespace checks pass. Tests validate catalog integrity, sources, consecutive priorities, preservation of inventory, old-edition migration and backup round trips without asserting an exact recommendation count. Browser verification of revision `2026-12-12.2` confirmed 102 PS4 / 59 PS3 cards, one source per card, no owned games in the recommendations, unchanged availability and orders, no mobile horizontal overflow, and no console errors. Earlier browser checks also covered Arabic alias search and availability updates surviving reload.
