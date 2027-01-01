# Changelog

## 4.3.5 (2027-01-01)

- Fixed: the page froze at launch (up to 44 s in Firefox). Profitable points recalculated every gallery target as soon as prices loaded, even with its tab closed. This dates back to 4.2.0.
- Profitable points: same results, much faster calculation, done in the background without blocking the page, and only when its tab is shown or its mode is running. Collection completion is no longer calculated while its tab is closed either.

## 4.3.4 (2027-01-01)

- Startup trace extended: script timers, Tampermonkey storage access, page loading phases, and time spent inside UT Sniper during each pause. File names only, never full addresses or account data.
- After a freeze, a small box shows the report with a copy button and a "normal start" button. Third rescue level: the script stays idle.

## 4.3.3 (2026-12-31)

- Startup trace: each step is noted in the browser before it runs. If the page freezes, the next opening shows which step did not finish (log and console). No account data is noted.
- Rescue start after a freeze: no automatic bot restart or sign-in for 12 h, panel closed.
- fut.gg prices are loaded only once the web app is connected; the search for EA's login button is limited to 0.4 s.

## 4.3.2 (2026-12-31)

- Page opening: the market scan no longer reads or computes anything before the EA session is open (4.3.0 and 4.3.1 went through every card while the login screen was loading).
- Scan price readings and card names moved from Tampermonkey storage to the browser database (IndexedDB); old copies are moved at first launch. FUTBIN history is written less often while the scan runs.

## 4.3.1 (2026-12-31)

- Market scan: checks FUTBIN sales history before buying. A card must sell often enough (at least one sale every 60 min by default, adjustable), and its value is the median price of real sales, not the lowest listing.
- Holographic cards with no known sale are never bought. If FUTBIN sales cannot be read, other cards are valued lower, based on your own past scan sales.
- One unsold copy of a card at a time. Cards are listed no higher than what they really sell for.
- Targets table shows sale price and sale frequency; holographic cards are marked "holo" in the log and the export.

## 4.3.0 (2026-12-30)

- New Snipe → Market scan mode: short-term flips on every card above a chosen price, with a max price worked out card by card. fut.gg prices (every 5 min) are kept for 3 h to measure how fast each card moves.
- Rising cards first (confirmed by two readings), then cards that drop on their own, then cards whose price moves often.
- Falling-market protection: extra margin equal to the hourly fall, cards in free fall and recent releases (48 h) skipped, purchases blocked when several listings are already under the max price, share of coins per card capped.
- Scan cards are listed for 1 h at the market price, then relisted lower step by step down to the accepted loss, and not bought again for 24 h. An isolated underpriced listing no longer sets the resale price.
- Watch mode: records the purchases the scan would have made and their price 30 min later, without spending coins.

## 4.2.0 (2026-12-30)

- Profitable points: first-owner cards are now taken into account (Paletools database, otherwise EA data). The set score keeps the best combination of first-owner cards (150 / 300 / 500 % bonus) and higher-rated cards, so a purchase is only targeted if it really raises the score.
- Profitable points: a card that counts for several collections appears once, with the sum of the points it brings; cards are tried in order of points gained, then points per coin.
- Collection details show which collected cards are first owner.

## 4.1.0 (2026-12-20)

- Collection → Profitable points now covers every FUT Gallery club collection (Liga Portugal, Trendyol Süper Lig and Liga BBVA MX added) and the rarity sets: Icons, TOTW, Heroes, Holographics, Hall of FUT, Barclaysmen, Winter Wildcards and Ultimate Scream.
- Rarity sets: eligible cards are found on fut.gg (rarity name, Icons league, holographic flag), then their collected state is read in the EA web app.
- Gallery data updated (club sets checked against Paletools 27.2.1, rarity thresholds from fut.gg).

## 4.0.1 (2026-12-13)

- Translations completed for log messages, filter summaries (Auto mode, floor price) and combined messages (English and Spanish).

## 4.0.0 (2026-12-13)

First public release.

- New interface: navigation bar (Snipe, Sale, Collection, Tools, Results, Settings), light and dark themes (automatic by default).
- Interface in English, French and Spanish (follows the browser language, switch in the navigation bar).
- Collection: completion of any FUT Gallery section (major leagues and other leagues), with a target tier (B, A, S or the highest reachable), a budget and a max loss. The former Gallery mode is kept as "Profitable points".
- Max bid: one rule per filter (fixed amount, % of FUTBIN price, or net resale minus a margin). Previously the highest of the three was used.
- Rarely used settings (EA IDs, EA errors) grouped in collapsed "Advanced" sections.
- Automatic login: explicit warning about where credentials are stored.
- FUT Gallery data grouped in one block at the top of the script, to ease updates.
