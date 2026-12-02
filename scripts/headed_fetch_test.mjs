import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: false,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto('https://mjbiolab.com/bulk-b2b/', { waitUntil: 'networkidle' });
const result = await page.evaluate(async () => {
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: '57d11fb9-5717-4a81-8483-d66c393236be',
        subject: '[TEST] JSON endpoint check',
        from_name: 'MJ Bio Lab Website Test',
        name: 'Endpoint Test',
        email: 'test@mjbiolab.com',
        message: 'One-time JSON endpoint check. Please ignore.',
      }),
    });
    const text = await response.text();
    return { status: response.status, text: text.slice(0, 1000) };
  } catch (error) {
    return { error: String(error) };
  }
});
console.log(JSON.stringify(result, null, 2));
await browser.close();
