# An Post Size & Rate Calc

An offline-first Ireland (IE) An Post domestic size, weight, and 2026 postal tariff checker for phones, tablets, and desktops.

- **Four Official Domestic Categories**: Automatically classifies Republic of Ireland & Northern Ireland (Zone 1) items into **Letter / Postcard** (up to 23.5 × 16.2 × 0.5 cm, 100 g), **Large Envelope** (up to 40.0 × 30.0 × 2.5 cm, 500 g), **Packet** (box L+W+D ≤ 90.0 cm or cylindrical Poster Tube L + 2×Diameter < 104.0 cm, up to 2 kg), and **Parcel** (max 150 cm length, L+Girth ≤ 300 cm, up to 20 kg with optional `L×W×D ÷ 6,000` volumetric weight).
- **2026 Domestic Rates (Effective 3 Feb 2026)**: Instant exact euro-cent pricing across Standard Post (`€1.85` N Stamp, `€3.50` Large Envelope, `€4.40–€9.00` Packet, `€9.00–€16.00` Parcel), Digital Stamp (`€2.85`), Registered Post, and Express Post (with optional ROI signature & €350 cover toggle).
- **Practical Counter Safeguards**: Auto-sorts Box/Flat dimensions (`L ≥ W ≥ D`), highlights the exact bottleneck causing a tier bump, warns below the 14.0 × 9.0 cm minimum flat size, and surfaces upgrade-saving tips.
- **Local & Private**: Zero uploads, zero external runtime dependencies, A4 print layout, summary copy, and formula-safe UTF-8 BOM CSV export.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ie-anpost-size/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML** to save a standalone portable HTML copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
