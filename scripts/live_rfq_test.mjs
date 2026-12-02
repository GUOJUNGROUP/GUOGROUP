import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const responses = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (error) => errors.push(error.message));
page.on('response', async (response) => {
  if (response.url().includes('api.web3forms.com')) {
    let body = '';
    try { body = await response.text(); } catch {}
    responses.push({ status: response.status(), body: body.slice(0, 1000) });
  }
});
await page.goto('https://mjbiolab.com/bulk-b2b/', { waitUntil: 'networkidle' });
await page.fill('#rfq-name', 'Endpoint Test');
await page.fill('#rfq-company', 'MJ Bio Lab QA — ignore');
await page.fill('#rfq-email', 'test@mjbiolab.com');
await page.fill('#rfq-phone', '+1 555 000 0000');
await page.fill('#rfq-products', 'Endpoint test only — please ignore');
await page.fill('#rfq-notes', 'Automated endpoint verification; no order intended.');
await page.check('input[name="researchUse"]');
await page.check('input[name="privacy"]');
await page.click('button[type="submit"]');
await page.waitForTimeout(5000);
console.log(JSON.stringify({
  responses,
  statusText: await page.locator('[data-rfq-status]').innerText(),
  statusVisible: await page.locator('[data-rfq-status]').isVisible(),
  buttonText: await page.locator('button[type="submit"]').innerText(),
  buttonDisabled: await page.locator('button[type="submit"]').isDisabled(),
  errors,
}, null, 2));
await browser.close();
