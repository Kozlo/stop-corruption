import { expect, test } from '@playwright/test';

// The CSV download and the feed of the list, on the made-up rows
// (`src/services/awards-fixture-rows.ts`: three generated rows are the repeated single
// tenders of one buyer and one company).

test('the list links its CSV download, which holds the filtered rows with headings in the language', async ({
  page,
  request,
}) => {
  await page.goto('/lv/contracts?repeat=1&sort=authority&direction=asc');
  const link = page.getByRole('link', { name: 'Lejupielādēt CSV' });
  await expect(link).toHaveAttribute(
    'href',
    '/api/awards/csv?repeat=1&sort=authority&direction=asc&lang=lv'
  );
  const response = await request.get((await link.getAttribute('href')) ?? '');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/csv; charset=utf-8');
  expect(response.headers()['content-disposition']).toBe(
    'attachment; filename="contracts-repeat.csv"'
  );
  const lines = (await response.text()).trimEnd().split('\r\n');
  expect(lines[0]).toContain('Lēmuma datums,Pasūtītājs,');
  expect(lines).toHaveLength(4);
  expect(lines.slice(1).every((line) => line.includes('VIENĪGAIS PIEDĀVĀTĀJS'))).toBe(true);
});

test('each view has a feed, an Atom document of its newest contracts', async ({
  page,
  request,
}) => {
  await page.goto('/en/flags');
  const link = page.locator('article#repeat').getByRole('link', { name: 'Follow with RSS' });
  await expect(link).toHaveAttribute('href', '/api/awards/feed?repeat=1&lang=en');
  const response = await request.get((await link.getAttribute('href')) ?? '');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('application/atom+xml; charset=utf-8');
  const xml = await response.text();
  expect(xml).toContain('<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">');
  expect(xml).toContain('The same buyer, the same company, one tender again');
  expect(xml.match(/<entry>/g)).toHaveLength(3);
});

test('a bad filter in a feed address is ignored, never an error', async ({ request }) => {
  const response = await request.get('/api/awards/feed?priceMin=abc&lang=xx');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('xml:lang="lv"');
});

test('another spelling of an address leads to the canonical one, in one step', async ({
  request,
}) => {
  const canonical = '/api/awards/csv?winner=B%C5%ABve&single=1&lang=lv';
  const first = await request.get('/api/awards/csv?zz=1&winner=B%C5%ABve%00&single=1&page=4', {
    maxRedirects: 0,
  });
  expect(first.status()).toBe(307);
  expect(first.headers()['location']).toBe(canonical);
  const second = await request.get(canonical, { maxRedirects: 0 });
  expect(second.status()).toBe(200);
});

test('HEAD answers the headers of a download and of a feed', async ({ request }) => {
  const csv = await request.head('/api/awards/csv?repeat=1&lang=lv');
  expect(csv.status()).toBe(200);
  expect(csv.headers()['content-type']).toBe('text/csv; charset=utf-8');
  expect(csv.headers()['content-disposition']).toBe('attachment; filename="contracts-repeat.csv"');
  const feed = await request.head('/api/awards/feed?repeat=1&lang=lv');
  expect(feed.status()).toBe(200);
  expect(feed.headers()['content-type']).toBe('application/atom+xml; charset=utf-8');
});

test('a name with other letters or signs in it is searched and shown as typed', async ({
  page,
}) => {
  await page.goto(`/lv/contracts?winner=${encodeURIComponent("BŪVE  'Ю' & +")}`);
  await expect(page.locator('input[name="winner"]')).toHaveValue("BŪVE  'Ю' & +");
});
