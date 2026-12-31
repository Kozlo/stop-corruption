import { expect, test } from '@playwright/test';

// `.github/workflows/freshness.yml` reads this line from the live page every morning, with no
// script run, and is the only alert when the daily import stops. The same pattern is there.
test('the home page as sent says how far the data reaches, for the daily check', async ({
  request,
}) => {
  const html = await (await request.get('/lv')).text();
  expect(html).toMatch(/Dati līdz(?:\s|<[^>]*>)*\d{2}\.\d{2}\.\d{4}/);
});
