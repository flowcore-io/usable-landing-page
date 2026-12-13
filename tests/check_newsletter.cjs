// Run against the local production image. Never send signup data to a provider.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:8080');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname));

async function check(engine, width) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({viewport: {width, height: 850}, serviceWorkers: 'block'});
    page.setDefaultTimeout(5000);
    const requests = [];
    let sessions = 0;
    await page.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === base.origin && req.method() === 'GET') return route.continue();
      if (url.origin !== 'https://usable.fo' || req.method() !== 'POST') return route.abort();
      const reply = (status, json) => route.fulfill({status, json, headers: {'Access-Control-Allow-Origin': base.origin}});
      if (url.pathname === '/api/newsletter/session') {
        sessions++;
        return reply(201, {submitToken:'v1.mock.test', issuedAt:new Date().toISOString(), minSubmitSeconds:0});
      }
      assert.equal(url.pathname, '/api/newsletter');
      requests.push(req.postDataJSON());
      if (requests.length === 1) return reply(201, {});
      if (requests.length === 2) return reply(429, {error:'rate_limited'});
      return reply(201, {response:{responseId:'response_'+'a'.repeat(24), status:'accepted',
        submittedAt:new Date().toISOString()}, subscription:{status:'pending'}});
    });
    await page.goto(base.origin+'/fo/#tidindabraev');
    const form = page.locator('#newsletter-form');
    const email = form.locator('[name=email]');
    const consent = form.locator('[name=consent]');
    const submit = form.locator('button');
    assert.equal(await consent.isChecked(), false);
    assert.equal(sessions, 0);
    assert.ok(await form.evaluate(el => el.getBoundingClientRect().right <= innerWidth+1));
    await email.fill('invalid');
    await submit.click();
    await email.fill('reader@example.invalid');
    await submit.click();
    assert.equal(requests.length, 0);
    await consent.check();
    await form.evaluate(el => { el.requestSubmit(); el.requestSubmit(); });
    await form.getByText(/Vit kundu ikki vátta/).waitFor();
    assert.equal(requests.length, 1);
    assert.equal(await email.inputValue(), 'reader@example.invalid');
    await submit.click();
    await form.getByText(/Ov nógvar royndir/).waitFor();
    await submit.click();
    await form.getByText(/Kanna teldupostin/).waitFor();
    assert.equal(requests.length, 3);
    assert.equal(sessions, 1);
    assert.equal(new Set(requests.map(r => r.idempotencyKey)).size, 1);
    assert.equal(requests[0].consent, true);
    assert.equal(requests[0].honeypot, '');
    assert.equal(await email.inputValue(), '');
    assert.equal(await consent.isChecked(), false);
    await page.goto(base.origin+'/fo/?cms-preview=1#tidindabraev');
    assert.equal(await submit.isDisabled(), true);
    console.log(engine.name(), width, 'passed');
  } finally { await browser.close(); }
}

(async () => { await check(chromium, 1440); await check(webkit, 375); })()
  .catch(error => { console.error(error); process.exitCode = 1; });
