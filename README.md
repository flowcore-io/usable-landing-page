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
node --test tests/guide.test.cjs
node --check scripts/carousel.js
node --check scripts/home.js
node --check scripts/campaign-attribution.js
node --check scripts/web-analytics.js
```

The second build must report zero changed homepage outputs and zero versioned HTML updates. Shared legacy assets and homepage resources have content-derived cache keys. The build also refreshes `dist/`.

## Homepage guide

The homepage opens on the existing overview. The guide arrow, left and right keys or a swipe reveal a second slide. Selecting a day updates the local customer reply without a network request. Submitting a role opens the corresponding `/explore/` locale. A one-use nonce in the fragment identifies a tab-scoped introduction valid for 60 seconds. The receiving page clears the fragment and removes the introduction from session storage before lookup. If session storage is blocked the introduction stays on the homepage with a retry message. Empty guide URLs, invalid handoffs and unsaved reloads return to the homepage guide slide. Saving keeps the current page open and refresh restores the saved chapters locally for seven days. Never put visitor text in a URL or analytics event.

The build copies only the selected guide's public assets. Node runs the API on container loopback. nginx serves the site and forwards only `/guide/ask` and `/guide/company` without response buffering. Deploy the same container on port 8080. Keep TLS at the trusted edge and preserve the canonical host and Origin. The guide accepts only `https://www.usable.dev` and uses Secure, HttpOnly, SameSite=Strict cookies. The Kubernetes ingress terminates TLS. Keep the existing hostnames and migrate their DNS only after preflight.

Provision both keys in the Kubernetes Secret `usable-landing-page-credentials` in namespace `usable` at runtime. Missing values prevent startup. For an offline container routing test use disposable non-secret placeholders and mock external calls.

- `embed-key` → `USABLE_GUIDE_EMBED_KEY` must be a stateless, origin-restricted Usable Chat embed scoped to Usable Public with only workspace and fragment read/search. Set an upstream spending limit before exposure.
- `word-list-token` → `USABLE_GUIDE_WORD_LIST_TOKEN` holds a JSON object with `client_id` and `client_secret` for a dedicated Usable organization service account. Grant only `fragments.read` in Usable Public for the [Faroese corrections fragment](https://usable.dev/dashboard/workspaces/b0881475-b514-405d-912e-1aa4428a5eb9/fragments/b08287a7-622e-4f15-81f3-f393dfe0c3d4). The guide obtains a short-lived bearer token from the production Keycloak realm for each list refresh. Never store a temporary access token, personal token or preview key in the production Secret.

Keep one replica for the in-memory conversation and workplace state. A restart or replacement clears it. Before scaling out, provide shared session storage and shared rate limits. The current listener bounds concurrent requests, stored profiles and sessions. The NetworkPolicy restricts HTTP traffic to the nginx namespace. Confirm that the controller replaces X-Real-IP, that separate visitors have independent limits and that the edge enforces the spending budget before rollout. See [guide behavior](homepage/guide/README.md).

Before sending public traffic, test the approved embed at the canonical origin, the word list, workplace confirmation, streaming and a second question. Preserve the previous image for rollback. No customer forms need to be submitted.

For production-equivalent verification

```sh
docker build -t usable-landing-page:verify .
docker run --rm -p 127.0.0.1:8080:8080 -e USABLE_GUIDE_EMBED_KEY -e USABLE_GUIDE_WORD_LIST_TOKEN usable-landing-page:verify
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

## Production release on Kubernetes

Use the Azure EU cluster, namespace `usable`. Argo CD reconciles [flowcore-io/usable-manifests](https://github.com/flowcore-io/usable-manifests) with `configuration/azure-eu.yaml`. The landing page and guide share one Linux AMD64 image. Never deploy the guide by itself.

1. Review both repositories. The companion Helm template remains disabled until a verified image and credentials are available. A merged site PR alone sends no traffic.
2. Merging to `main` runs **Verify and package landing page**. A manual run from `main` is also available. It runs the regressions, tests the non-root container with a read-only filesystem, and publishes that image to ECR in eu-west-1. The workflow summary includes its full commit-based image tag and immutable registry digest. For local checks run `docker build --platform linux/amd64 -t usable-landing-page:verify .` and `bash scripts/check-landing-container.sh usable-landing-page:verify`.
3. Provision the credentials above. In the manifest repository set `usableLandingPage.deployment.tag` and `digest` to the workflow output. Set `enabled: true` with `hosts: []` first. Review and merge this private stage, verify Argo sync, image digest, health and the internal Service on 8080.
4. Follow the companion repository's hostname and certificate checklist. Check HTTPS against the cluster before DNS changes, including streaming, locale redirects, newsletter session, terms, downloads, and Flowcore legacy redirects. Keep the existing analytics property and tracker integrity. Verify both IPv4 and IPv6 routing after cutover. Keep the previous host available until the DNS rollback window closes.

OpenDesign artifacts stay outside the production build.
