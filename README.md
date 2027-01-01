# UT Sniper: EA FC 27 Ultimate Team autobuyer (Tampermonkey userscript)

**English** · [Français](README.fr.md) · [Español](README.es.md)

Website: **https://cestunnom.github.io/ut-sniper/**

UT Sniper is a free, open-source **autobuyer and sniping bot for the EA SPORTS FC 27 Ultimate Team web app** (FUT 27). It runs as a Tampermonkey userscript in your browser and adds a side panel next to the web app. It snipes the transfer market, places bids, lists purchases automatically and completes FUT Gallery sections. It never modifies EA's screens, so it works alongside **Paletools**.

The interface is available in **English, French and Spanish**, with light and dark themes.

![UT Sniper panel, dark and light themes](docs/screenshot.png)

> **Warning.** Automating the FC Ultimate Team web app is against EA's User Agreement. Your account can receive a transfer market ban, a temporary suspension or a permanent ban. You use this script at your own risk. The authors are not responsible for any sanction or loss of coins. This project is not affiliated with or endorsed by Electronic Arts.

## Features

- **Sniping**: several filters in rotation (player, quality, rarity, position, league, nation, club), fixed max price, % of the FUTBIN price, or an automatic floor measured on the market.
- **Bids**: bids on auctions ending soon, automatic outbidding, one max-bid rule per filter (fixed amount, % of FUTBIN, or net resale minus a margin).
- **Selling**: automatic listing after each purchase (FUTBIN or fut.gg price, minimum profit), relisting of unsold cards, clearing of sold items.
- **Market scan**: quick flips on every card, with a max price worked out card by card. Goes first for rising cards (some sellers still list at the old price) and cards that drop on their own, checks FUTBIN sales so it only buys cards that really sell, asks for more margin when a card is falling, skips recent releases, and cuts the price step by step on unsold cards. A watch mode records what it would have bought without spending anything.
- **Collection (FUT Gallery)**: completes a gallery section club by club, up to the tier you choose (B, A, S or the highest reachable), at the lowest cost. Counts your first-owner cards read from Paletools. A "profitable points" mode covers every club collection plus the rarity sets (Icons, TOTW, Heroes, Holographics, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) and buys missing cards only when they can be resold at a profit.
- **Tools**: Explorer (searches price windows with no unprofitable cards), Gem SBCs (points-gauge challenges), import of a FUTBIN SBC solution.
- **Safety**: human-like search pace with presets, automatic pauses, safety pause when EA limits requests, immediate stop on captcha.
- **Recovery**: automatic page reload and bot restart if the web app freezes; optional automatic login (see Privacy).
- **Alerts**: sounds, browser notifications, Discord and Telegram messages.
- **Results**: real vs estimated profit, auction profitability, CSV exports, configuration backup.

## Installation

1. Install the **Tampermonkey** extension for [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/) or [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).
2. On Chrome, enable *Allow user scripts* for Tampermonkey (Extensions → Tampermonkey → Details).
3. Click **[Install UT Sniper](https://raw.githubusercontent.com/CEstUnNom/ut-sniper/main/ut-sniper.user.js)**, then *Install* in the Tampermonkey tab.
4. Open the [FC 27 web app](https://www.ea.com/ea-sports-fc/ultimate-team/web-app/) and log in. A **UT** badge appears at the bottom right: click it to open the panel.

Tampermonkey checks for updates automatically.

## Quick start

1. **Snipe → Filters**: create a filter (player or criteria) and set a max buy price, or click *Import* after setting up a search in the EA transfer market.
2. **Snipe → Buy & bids**: set your coin reserve, enable bids if you want them.
3. **Sale**: choose what happens after a purchase (automatic listing at the FUTBIN price by default).
4. **Settings → Pace & recovery**: keep the *Careful* or *Normal* profile.
5. Click **Start**. Everything the bot does is shown in the log at the bottom of the panel.

The language follows your browser (French, Spanish, otherwise English). Change it with the globe button in the left bar. The button above it switches between automatic, light and dark themes.

## FAQ

**How do I install an autobuyer for FC 27?**
Install the Tampermonkey browser extension, then open the UT Sniper install link and click Install. The panel appears on the EA FC 27 web app as a UT badge at the bottom right.

**Can an autobuyer get my FC 27 account banned?**
Yes. Any automation of the web app breaks EA's User Agreement and can lead to a transfer market ban, a suspension or a permanent ban. UT Sniper uses a human-like pace and stops on captchas, but no setting removes the risk.

**Does UT Sniper work with Paletools?**
Yes. UT Sniper never changes EA's screens or functions, so it runs alongside Paletools. It can also read your first-owner cards from Paletools for the FUT Gallery.

**Is UT Sniper free?**
Yes. It is free and open source under the MIT license. The full code is on GitHub.

**Which browsers and languages are supported?**
Firefox and Chrome with Tampermonkey. The interface is available in English, French and Spanish, in light or dark theme.

**Are my EA credentials safe?**
Automatic login is off by default. If you enable it, your e-mail and password stay in Tampermonkey's storage on your computer and are only sent to EA's login form. They are not encrypted, so anyone with access to your computer session can read them.

## Privacy

- Settings, filters and statistics stay in your browser (Tampermonkey storage).
- Prices are read from **fut.gg** and **FUTBIN**. Discord and Telegram are contacted only if you set up alerts.
- **Automatic login** (off by default): your EA e-mail and password stay on your computer, in the Tampermonkey storage of this script. They are only sent to EA's login form (signin.ea.com), never in the configuration export or in alerts. They are not encrypted: anyone with access to your computer session can read them.

## Updating the gallery data

The FUT Gallery tiers and tokens of each club are written at the top of `ut-sniper.user.js`, in the `UTS_DATA` block (source: fut.gg). They need updating when EA adds clubs, sections or a new season. Pull requests are welcome.

## Compatibility

- Firefox and Chrome with Tampermonkey. Other managers (Violentmonkey) should work but are not tested.
- Works alongside Paletools: UT Sniper never changes EA's screens or methods.

## Credits

- Authors: **CEstUnNom** and **Claude** (Anthropic's AI assistant).
- Inspired by [MagicBuyer-UT](https://github.com/AMINE1921/MagicBuyer-UT).
- Prices: [fut.gg](https://www.fut.gg) and [FUTBIN](https://www.futbin.com).

## License

[MIT](LICENSE)

---

Keywords: FC 27 autobuyer, FUT 27 autobuyer, EA FC 27 web app sniping bot, Ultimate Team sniper, FUT sniping bot, autobid, Tampermonkey userscript, FUT Gallery, SBC.
