// Every address whose first segment is not a language, and that has a dot in it (so the proxy
// does not see it), is rewritten here by `next.config.ts`: one fixed address, so Next keeps one
// cache entry for all of them. Nothing to read, so the answer is built once. A method other than
// GET gets the same 404 (HEAD is answered from GET), not a 405 that names this route.
// The body is not empty on purpose: Chrome shows its own "HTTP ERROR 404" page in place of an
// error answer with no body (and Playwright's `page.goto` fails with
// `ERR_HTTP_RESPONSE_CODE_FAILURE`), so a short text is what a visitor sees instead.
const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
export const OPTIONS = notFound;
