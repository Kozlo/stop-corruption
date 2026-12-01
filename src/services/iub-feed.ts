import 'server-only';
import { FEED_BASE_URL, FEED_TIMEOUT_MS } from '@/constants/import';
import type { DayFeed, FeedResponse } from '@/types/import';

/** `https://open.iub.gov.lv/data/notice/2026/11/30-11-2026.json` for `2026-11-30`. */
export const feedUrl = ({ day }: { day: string }): string => {
  const [year, month, date] = day.split('-');
  return `${FEED_BASE_URL}/${year}/${month}/${date}-${month}-${year}.json`;
};

const isJson = (response: Response): boolean =>
  (response.headers.get('content-type') ?? '').toLowerCase().includes('application/json');

/**
 * A day with no file answers 200 with an HTML page, not 404 (feed.md, section
 * 7): the content type and the body say whether a file is there.
 */
const readBody = async (response: Response): Promise<FeedResponse> => {
  if (!isJson(response)) return { kind: 'missing' };
  const body: unknown = await response.json();
  if (!Array.isArray(body)) return { kind: 'missing' };
  return { kind: 'notices', notices: body, etag: response.headers.get('etag') };
};

/** One request for a day file; the ETag of the last import makes an unchanged file a 304. */
const fetchDay: DayFeed['fetchDay'] = async ({ day, etag }) => {
  const response = await fetch(feedUrl({ day }), {
    headers: etag === null ? {} : { 'If-None-Match': etag },
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  if (response.status === 304) return { kind: 'unchanged' };
  if (response.status === 404) return { kind: 'missing' };
  if (!response.ok) throw new Error(`The feed answered HTTP ${response.status} for ${day}`);
  return readBody(response);
};

export const iubFeed: DayFeed = { fetchDay };
