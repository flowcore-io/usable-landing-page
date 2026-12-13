// Only an accepted Forms receipt and a persisted pending subscription count.
(() => {
  const form = document.querySelector('#newsletter-form');
  if (!form) return;
  const fields = form.querySelector('fieldset');
  const status = form.querySelector('[role=status]');
  const show = message => { status.textContent = message; };
  if (new URLSearchParams(location.search).has('cms-preview')) {
    show('Hetta er ein forsýning. Tilmeldingin er óvirkin.');
    return;
  }
  if (!globalThis.crypto?.randomUUID || !globalThis.AbortSignal?.timeout || !globalThis.fetch) {
    show('Tilmeldingin krevur ein dagførdan kaga.');
    return;
  }

  const startedAt = Date.now();
  let sessionRequest, attempt;
  const validDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
  async function post(suffix, data) {
    const response = await fetch(form.action + suffix, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), signal: AbortSignal.timeout(60000),
      credentials: 'omit', referrerPolicy: 'strict-origin', redirect: 'error'
    });
    const result = await response.json();
    if (response.status !== 201) throw new Error(result.error || 'unavailable');
    return result;
  }

  async function session() {
    if (!sessionRequest) {
      sessionRequest = post('/session', {}).then(result => {
        if (!/^v1\.[\w-]+\.[\w-]+$/.test(result.submitToken) || result.submitToken.length > 4000 ||
            !validDate(result.issuedAt) || !Number.isInteger(result.minSubmitSeconds) ||
            result.minSubmitSeconds < 0 || result.minSubmitSeconds > 600) throw new Error('unavailable');
        return { ...result, receivedAt: Date.now() };
      }).catch(error => { sessionRequest = undefined; throw error; });
    }
    const current = await sessionRequest;
    if (Date.now() - current.receivedAt < 11 * 3600000) return current;
    sessionRequest = undefined;
    return session();
  }

  fields.addEventListener('focusin', () => { session().catch(() => {}); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled || !form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get('consent') !== 'on') return;
    const email = data.get('email').trim();
    const honeypot = data.get('website');
    if (!attempt || attempt.email !== email || attempt.honeypot !== honeypot) {
      attempt = { email, honeypot, consent: true, idempotencyKey: crypto.randomUUID() };
    }
    fields.disabled = true;
    form.setAttribute('aria-busy', 'true');
    show('Sendi tilmeldingina …');
    try {
      const current = await session();
      const remaining = current.minSubmitSeconds * 1000 - (Date.now() - current.receivedAt);
      if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining + 100));
      const result = await post('', { ...attempt, submitToken: current.submitToken, elapsedMs: Date.now() - startedAt });
      const receipt = result.response;
      if (receipt?.status !== 'accepted' || !/^response_[a-f\d]{24}$/.test(receipt.responseId) ||
          !validDate(receipt.submittedAt) || result.subscription?.status !== 'pending') throw new Error('unavailable');
      show('Kanna teldupostin og vátta tilmeldingina innan 48 tímar. Ert tú longu tilmeldað, heldur haldið fram uttan nýggjan váttanarpost.');
      form.reset();
      sessionRequest = attempt = undefined;
      status.focus({ preventScroll: true });
    } catch (error) {
      if (error.message === 'validation' || error.message === 'session') sessionRequest = undefined;
      if (error.message === 'validation') attempt = undefined;
      const messages = {
        validation: 'Kanna teldupostadressuna og samtykkið og royn aftur.',
        rate_limited: 'Ov nógvar royndir. Bíða eina løtu og royn aftur.',
        session: 'Tilmeldingin er ikki liðug. Royn aftur.'
      };
      show(messages[error.message] || 'Vit kundu ikki vátta, at tilmeldingin kom fram. Royn aftur um eina løtu.');
    } finally {
      fields.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
  fields.disabled = false;
})();
