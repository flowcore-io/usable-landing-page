# Contact form provisioning

The website contact actions use the hosted Usable Forms flow with English,
Faroese and Danish authored variants. Forms supports native English/Faroese
controls; the Danish variant has Danish labels, submit and thank-you copy with
English platform helpers. Its frame policy denies embedding, so use hosted links.

`contact-form-setup.json` is the reviewed request for the existing Forms
`POST /api/setup/register` service. It provisions a dedicated private workspace
under site key `usable-website-contact`, preserving the stable public slugs.
It contains no credential and is excluded from the public payload.

**Release gate: pending authenticated Forms write access.** The current browser
session can read forms, but both the setup broker and normal form creation
returned HTTP 401. No workspace or form has been created by this change.
Do not merge/deploy the new website links until provisioning and live public
form verification succeed.

Submit the request using the owner's authorized Forms session or Usable bearer
token. Read the result before retrying; use `GET
/api/setup/site-or-form/usable-website-contact` to recover a partial/successful
operation. The broker initializes permissions and validates public availability.

The request's write-smoke verification uses synthetic responses with all email
notifications disabled. Read back and redact only those known synthetic records,
then enable link-only owner notifications to the existing company contact
channel. Do not send a test email or enrol contacts in a newsletter. Enable the
supported submit-token/origin protection and verify native anonymous completion
before accepting the release gate.
