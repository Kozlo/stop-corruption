import { expect, test, type APIRequestContext } from '@playwright/test';

const redirectTarget = async ({
  request,
  language,
}: {
  request: APIRequestContext;
  language: string;
}) => {
  const response = await request.get('/', {
    headers: { 'Accept-Language': language },
    maxRedirects: 0,
  });
  return { status: response.status(), location: response.headers()['location'] ?? '' };
};

test('/ goes to the visitor’s language from Accept-Language', async ({ request }) => {
  const latvian = await redirectTarget({ request, language: 'lv,en;q=0.5' });
  expect(latvian.status).toBe(307);
  expect(new URL(latvian.location, 'http://localhost').pathname).toBe('/lv');
});

test('/ goes to Latvian when no language of the visitor is supported', async ({ request }) => {
  const german = await redirectTarget({ request, language: 'de' });
  expect(german.status).toBe(307);
  expect(new URL(german.location, 'http://localhost').pathname).toBe('/lv');
});

test('an old address of the list (the home page with a query) goes to the list for good', async ({
  request,
}) => {
  const response = await request.get('/en?winnerId=40103999001&sort=price', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  const location = new URL(response.headers()['location'] ?? '', 'http://localhost');
  expect(`${location.pathname}${location.search}`).toBe(
    '/en/contracts?winnerId=40103999001&sort=price'
  );
});
