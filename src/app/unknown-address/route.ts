// Every address whose first segment is not a language, and that has a dot in it (so the proxy
// does not see it), is rewritten here by `next.config.ts`: one fixed address, so Next keeps one
// cache entry for all of them. Nothing to read, so the answer is built once. A method other than
// GET gets the same 404 (HEAD is answered from GET), not a 405 that names this route.
const notFound = () => new Response(null, { status: 404 });

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
export const OPTIONS = notFound;
