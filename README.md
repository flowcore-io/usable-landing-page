# Usable website

Vanilla HTML, CSS and JavaScript. The production homepage implements the approved December 2026 OpenDesign in English, Faroese and Danish. Existing product, legal, blog, conference and unlisted film-preview pages remain available.

## Homepage sources

- `homepage/en.html`, `homepage/fo.html`, `homepage/da.html`: reviewed semantic HTML sources. Edit these, not generated homepages.
- `styles/home/`: isolated brand tokens and responsive styles using Outfit and the authentic coloured offering marks.
- `scripts/home.js`: navigation, language/query/hash continuity, learning examples and public brand-guide controls.
- `assets/home/`: authentic artwork, published team portraits, fonts/licences and the curated partner/media downloads.
- `build/homepage.js`: adds production routes, metadata, legal/resource links and content-hashed resources; generates `/index.html`, `/fo/index.html` and `/da/index.html`.
- `build/public-output.js`: assembles only the intended public payload into `dist/`. The final nginx image copies this directory; authoring sources, OpenDesign drafts, proposed pricing, tests, local secrets and tooling stay outside the web root.

The homepage does not load the legacy stylesheet/components/i18n pipeline. Other pages retain it. This keeps the approved ink/paper design independent of legacy component rules.

## Build and verify

No package install or new dependencies are required. Node 22+ and Python's standard library are sufficient for build/regression checks.

```sh
node build.js
node build.js
python3 -m unittest discover -s tests
node --check scripts/home.js
node --check scripts/campaign-attribution.js
node --check scripts/web-analytics.js
```

The second build must report zero changed homepage outputs and zero versioned HTML updates. Shared legacy assets and homepage resources have content-derived cache keys. The build also refreshes `dist/`.

For production-equivalent verification:

```sh
docker build -t usable-landing-page:verify .
docker run --rm -p 127.0.0.1:8080:8080 usable-landing-page:verify
```

Use the container to verify `/healthz`, all three home routes, native downloads, legacy Faroese pages, canonical-host redirects and protected-path 404s. `scripts/dev_server.py` remains a legacy convenience; nginx is the routing authority.

Run `python3 tests/check_production_http.py http://127.0.0.1:8080` against it. The [December release evidence](docs/evidence/homepage-2026-12/README.md) records the clean-source checks, independent review, resolved finding and six phone/desktop visual proofs.

## Public routes and language

| Entry | Canonical destination |
| --- | --- |
| usable.dev | https://www.usable.dev/ |
| usable.fo / www.usable.fo | https://www.usable.dev/fo/ |
| Danish edition | https://www.usable.dev/da/ |

Each homepage is fully rendered in its language without JavaScript. Language links preserve the current query and section; the Faroese-only newsletter falls back to contact in English/Danish. Saved homepage preferences reuse `usable-lang`; explicit language selection updates that preference. Analytics skips an intermediate root view during a saved-language redirect.

Existing `/fo/<legacy-page>` rewrites and legacy runtime translations remain intact. Danish links to untranslated supporting/legal pages are labelled English. `/brand-kit`, `/media-kit` and their language-prefixed aliases lead to the current inline public brand guide.

## Accounts, pricing and newsletter

Use the approved full product names and neutral account actions: Open Usable Memory and Open Usable Chat. Signup/login start at the same product entry; no free-tier promise or proposed paid tariff is published on the new homepage. Distinct demo/organiser versus existing-user journeys remain where appropriate. Campaign continuity forwards only the established query allowlist, not arbitrary query data; account-entry events are distinct from legacy signup events.

Only the Faroese page loads scripts/newsletter.js. The Usable form posts JSON without credentials to https://usable.fo/api/newsletter/session and /api/newsletter. The existing cms-vilt service verifies the real www.usable.dev origin, issues confirmations and handles signed unsubscribe links. Only a durable accepted receipt means pending, never subscribed. Keep the unchecked consent wording in sync with newsletter/src/content.ts. Keep the old signed vilt.fo routes available. Verify CORS and a session before deploying this page. Never submit a real address as a deployment probe.

The contact-form change replaces email actions with hosted Usable Forms links.
Its [provisioning specification](homepage/CONTACT-FORM-SETUP.md) documents the
published English, Faroese and Danish forms and their verified response handling.
Forms are hosted in a dedicated private workspace; respondents need no account.
Legacy Faroese pages use `data-i18n-href` to localize the form destination.

## Production release

The real host is Fly.io app `usable-landing-page` in Amsterdam, not GitHub Pages. Pushing Git alone does not deploy. Use a reviewed Conventional Commit/PR and an exact clean committed source tree for deployment, so unrelated local modifications cannot leak into a release.

```sh
flyctl deploy -a usable-landing-page --yes
```

Fly authentication is user-scoped; never put its token in this repository or logs. Validate the final image, then verify the live canonical EN/FO/DA pages, script/style hashes, public media ZIP, old routes, aliases, analytics and protected-path 404s. Preserve the exact `www.usable.dev` UWA property and pinned tracker integrity; do not create a second Faroese analytics property.

OpenDesign artifacts remain local review/source material under `opendesign/` and are excluded from deployment. Keep the pre-existing user changes in `translations/fo.json` separate from this release.
