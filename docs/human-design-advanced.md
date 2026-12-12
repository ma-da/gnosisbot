# Human Design v0.3 — compact interactive reading

Static follow-up to v0.2. Keeps the existing Workspace encryption, storage and API. No migrations, restart, new software, branch or server-side private chart storage. The installer verifies exact previous feature sources (normalizing the shared header/footer), patches only the account entrypoint asset-version anchors and the existing HD CSS block, verifies actual served bytes, and restores only its own changes on failure. No permanent installer files are copied. Full GitHub CI and real authenticated browser tests remain release gates.

## Layout and meanings

Four title-row actions; Birth details folds inline; Design and Personality disclosures start closed. Bodygraph uses six-sided gate badges, unchanged separate marker envelopes, and 7.5-unit gray center outlines (previously 2.5). Every displayed summary, advanced value, planetary activation, gate, center and channel has a concise original modal. Keyboard Enter/Space and native dialog Escape work. The actual six-line I Ching hexagram glyph appears in gate modals. Advanced variables, gifts, defined channels/centers, and calculation details are folded by default. A short uncertainty alert stays visible when applicable. Report is two raster PDF pages, generated in the browser.

## Calculation conventions and limitations

Keep geocentric tropical wheel starting 302 degrees, Design Sun 88 degrees before Personality Sun, and existing osculating true lunar node approximation (Astronomy Engine 2.1.19). Subdivide each gate into six lines, each line into six colors, each color into six tones and each tone into five bases (69,120 cell interiors across wheel). Left tones 1–3, right tones 4–6. Design Sun provides digestion and design sense; Design North Node provides environment; Personality Sun provides motivation, transference and sense; Personality North Node provides perspective. Name and angle of incarnation cross follow conventional gate/angle labels; suffix conventions may differ across services. Gifts are the primary Personality Sun gate plus unique other activated gates. Original gate reflection prompts (challenge/gift/aspiration) are not official Gene Keys Shadow/Gift/Siddhi labels or a complete Gene Keys profile. The system is interpretive, not scientific, nutritional or medical guidance.

Advanced variables are precision-sensitive. Base is particularly provisional; the existing birth time is minute resolution and node approximation is not a high-precision ephemeris guarantee. Always compare node and fine subdivisions with another trusted chart. The calculation revision changes the engine tag to prototype-2 but keeps `gnosis.human-design.v1` with additive fields. Reopening an old saved chart recalculates locally; saving explicitly updates the record atomically alongside its profile. No forced data migration or destructive changes. The private AI may explicitly request `human_design_details` with local permission. It receives selected chart labels and structured fields, not the raw birth data, timestamps or longitudes. Collective preview retains only the previous small summary, never this extended field.

Conventions/reference terminology (no copied interpretations):
- https://jovianarchive.com/pages/human-design-dictionary
- https://humandesign.zone/variable-determination
- https://humandesign.zone/variable-environment
- https://humandesign.zone/variable-cognition
- https://humandesign.zone/variable-motivation
- https://myhumdesign.com/knowledge/variables/color
- https://freeastrocartographychart.com/human-design-incarnation-cross
- https://genekeys.com/docs/how-to-read-your-profile/

## Geography

Shared picker in profile and HD. Same-origin static JSON only. The search operates on the browser's local 499-entry catalog: public-domain IANA tzdb `zone.tab` representative locations, plus approximate coordinates for a small curated set of cities. Country outlines are generalized public-domain Natural Earth low-resolution geometry (https://www.naturalearthdata.com/about/terms-of-use/). No street/address/hospital search; no boundary-level timezone polygons or online geocoding. Pin can be moved or zoomed; the map is not street-level imagery. Selecting a catalog entry populates an IANA timezone suggestion; moving pin does not silently replace a previously entered timezone. Nearest entry is only a suggestion. Confirm the timezone explicitly, especially near borders or for historic dates. Decimal and DMS input still available. UTC resolution uses the browser IANA rules. No new third-party runtime network calls. Coordinates, queries and names are never included in a network request by the picker.

## Validation

Node 22 tests: all 69,120 substructure cell interiors; all 192 named cross lookups; 64 gate and 36 channel descriptions; local geography search/nearest; PDF structure; local-only AI permission. Existing Workspace SDK, profile, HD and refinement tests remain. Chromium via an in-memory HTML/module harness with a simulated account and ephemeris: title/activation disclosures, summary/planet/gate modals, save, map autofill, mobile width, actual 2-page local PDF export. This is not real authenticated browser storage or live astronomy validation; inspect on live site. No personal chart data or credentials in test fixtures.
