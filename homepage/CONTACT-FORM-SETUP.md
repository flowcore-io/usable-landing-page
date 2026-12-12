# Website contact forms

The native Usable Forms variants were published and verified on 2026-12-12.
They use the dedicated private workspace **Forms - Usable Website Contact**
(`6b6a4012-7a91-4219-89d7-7dbb4d896be6`), site key
`usable_website_contact`, project `usable-landing-page`.

| Language | Published form | Definition fragment |
| --- | --- | --- |
| English | [Contact Usable](https://forms.usable.dev/f/6b6a4012-7a91-4219-89d7-7dbb4d896be6/usable-contact-en) | `b3dbc25c-ac11-4f1f-94e4-7ab81dbffa38` |
| Faroese | [Samband við Usable](https://forms.usable.dev/f/6b6a4012-7a91-4219-89d7-7dbb4d896be6/usable-contact-fo) | `611134e7-0ce1-4817-b916-30f5d40e6ac4` |
| Danish | [Kontakt Usable](https://forms.usable.dev/f/6b6a4012-7a91-4219-89d7-7dbb4d896be6/usable-contact-da) | `7709259f-97c5-4c87-ae4a-1bce2b4e7033` |

Each form asks for name, reply email, optional organisation, topic and message.
Topics cover products/projects, support, billing/cancellation/refunds, privacy,
press, events/Usable Luttaka and other enquiries. Respondents need no account.
Hosted links follow the Forms frame policy; no iframe or additional website
submission service is required. Danish authored labels, notices, submission and
thank-you copy are Danish; native platform helpers/validation use English because
Forms currently supports only `en` and `fo` locales.

## Verified response handling

- All three definitions and anonymous public form/session endpoints were read
  successfully. Each form requires a submit token, allows the native
  `https://forms.usable.dev` origin and retains the two-second minimum submit time.
- Broker write-smoke responses were accepted and read back for all three forms.
  A further Faroese submission through the native rendered form reached the
  localized thank-you screen and was read back as accepted.
- Email notifications were disabled during every synthetic submission. All four
  known synthetic responses were subsequently redacted, and all answer envelopes
  were read back as redacted. Audit/receipt records remain.
- Link-only owner notifications to the existing `usable@usable.dev` contact
  channel are enabled on all three forms and were read back. No email-delivery
  test was performed. Respondent confirmations and answer copies are disabled.
- IP collection and AI analysis are disabled, and every field has
  `agentReadable: false`. Privacy notices identify Usable Sp/f and the enquiry
  purpose; no new retention or compliance promise is introduced.

## Maintenance and recovery

Use the owner's authenticated [Usable Forms](https://forms.usable.dev/) session
and select the workspace above. The definition fragment UUID, rather than the
inner `formId`, identifies owner API routes.

`contact-form-setup.json` records the reviewed initial request for
`POST /api/setup/register`; it contains no credential and stays outside `dist/`.
Its notification settings are intentionally disabled for initial write-smoke QA.
Review the existing form before reapplying it: re-registration is an upsert and
can overwrite authored settings. Restore verified owner notifications after QA.

The broker normalizes site/form keys to underscores. Recover a partial or
timed-out request with `GET /api/setup/site-or-form/usable_website_contact` before
retrying. Provisioning can outlast the browser automation timeout while the
server continues successfully. An expired owner access token can return 401
despite a visible signed-in session; refresh the owner sign-in before a write.

Keep notifications off for synthetic writes, read back only the known test
records, redact their answers and then restore owner notifications. Newsletter
enrolment and test emails are outside this workflow.
