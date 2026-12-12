# Production homepage verification — 12 December 2026

The approved OpenDesign is implemented in the production EN `/`, FO `/fo/` and DA `/da/` homepage sources. This evidence covers the actual nginx image built from clean committed source `0beec6c4908d9a6fe3ca272e7394ec2adbd2a58d`. It does not claim a live deployment.

- `clean-source-gates.json`: two deterministic builds and all 37 Python regression tests pass in a clean `git archive`. Filtering public HTML uses repository-relative paths, so an external temporary-directory name cannot suppress analytics coverage.
- `http-verification.json`: 35 checks pass for home/legacy routes, canonical hosts, query-preserving aliases, native downloads, health and private-path 404s. The served media ZIP matches the approved bytes exactly.
- `independent-review.json`: 167 checks and 38 inspected visual samples. The original reviewer found one minor issue, repeated across 21 viewports: footer language links narrower than 44 px. The original failure is retained rather than relabelled.
- `final-image-closure.json`: that finding is closed in the final rebuilt image across EN/FO/DA at 320, 390, 768, 1024, 1150, 1151 and 1440 px. All 21 checks pass with at least 44 × 44 px targets and no horizontal overflow. Served homepage hashes match the final committed outputs.
- Six `*-hero.png` images preserve the independent phone/desktop visual proofs. The subsequent CSS change only increases footer language target widths; blank-line whitespace was also removed from source HTML.
- `faroese-proofreading.json`: nine new production-only Faroese fields checked through Rættles; safe label corrections adopted.
- `release-source.json`: code/image identity and final runtime/source SHA256 values. Authentic imported SVG/font licence bytes are preserved; `.gitattributes` exempts their original trailing whitespace.

The independent review also passed native artwork/portrait integrity, no-JavaScript reading and navigation, language/query/hash and saved-preference handling, compact navigation and keyboard controls, learning examples, public guide/downloads, HEX copy/fallback, legacy Faroese privacy, and nine safely intercepted account-entry clicks. No external account, subscription or email flow was completed.

The Faroese newsletter action opens the real existing signup on `vilt.fo`. Its service/consent/signed-link migration and VILT retirement remain separate work. Proposed future paid tariffs are private design handoff material; this release does not implement billing or entitlements.

Authoring sources, the local OpenDesign folder, proposed pricing, tooling, tests and this evidence folder stay outside the public payload. The existing public auth.md screenshots remain available. Four unrelated user edits in `translations/fo.json` were preserved in the working tree and excluded from the release archive.

To reproduce the standard gates, run `node build.js` twice and `python3 -m unittest discover -s tests`. Build/run the Dockerfile and use `python3 tests/check_production_http.py http://127.0.0.1:<port>` for the HTTP checks. Browser verification used an already-installed Playwright runtime; the website gained no package dependency.
