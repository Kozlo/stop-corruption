import { expect, test } from '@playwright/test';

test('the list names its description, canonical address and its address in each language', async ({
  page,
  baseURL,
}) => {
  await page.goto('/lv/contracts');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${baseURL}/lv/contracts`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
    'href',
    `${baseURL}/ru/contracts`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    `${baseURL}/lv/contracts`
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Visi publisko iepirkumu līgumu piešķīrumi Latvijā/
  );
  await expect(page).toHaveTitle('Piešķirtie līgumi | Pretkorupcija');
});

test('the home page names its own title, description and canonical address', async ({
  page,
  baseURL,
}) => {
  await page.goto('/en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${baseURL}/en`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^A free, open list of every public procurement contract/
  );
  await expect(page).toHaveTitle(
    'Every public contract in Latvia, and the company behind it | Anti-Corruption'
  );
});

test('the sitemap lists every language of the home page and the list, and robots points to it', async ({
  request,
  baseURL,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/en', '/lv', '/ru', '/en/contracts', '/lv/contracts', '/ru/contracts']) {
    expect(sitemap).toContain(`<loc>${baseURL}${path}</loc>`);
  }
  expect(sitemap).not.toContain('/items');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
  expect(robots).toContain('Disallow: /*?*winnerId=');
  expect(robots).toContain('Disallow: /*?*authorityId=');
});

test('the page of one winner or one buyer is titled with its name, also in the preview of a link, and is not in the sitemap', async ({
  page,
  request,
  baseURL,
}) => {
  const address = '/en/contracts?winnerId=40103999001';
  await page.goto(address);
  await expect(page).toHaveTitle('SIA "VAIRĀKU LĪGUMU BŪVE" | Anti-Corruption');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${baseURL}${address}`
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'SIA "VAIRĀKU LĪGUMU BŪVE"'
  );
  await page.goto('/lv/contracts?authorityId=40001384136');
  await expect(page).toHaveTitle('Jelgavas pilsētas pašvaldība | Pretkorupcija');

  // A robot that draws previews reads the <head> alone, and gets the name there.
  const preview = await request.get(address, {
    headers: { 'user-agent': 'facebookexternalhit/1.1' },
  });
  const head = (await preview.text()).split('</head>')[0];
  expect(head).toContain('<title>SIA &quot;VAIRĀKU LĪGUMU BŪVE&quot; | Anti-Corruption</title>');

  // A number that is none is the list, with the list's title.
  await page.goto('/en/contracts?winnerId=not-a-number');
  await expect(page).toHaveTitle('Awarded contracts | Anti-Corruption');

  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('winnerId');
  expect(sitemap).not.toContain('authorityId');
  expect(sitemap).not.toContain('/contracts/of');
});
