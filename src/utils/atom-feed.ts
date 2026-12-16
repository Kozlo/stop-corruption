/** One entry of an Atom feed. Every address is absolute. */
export interface AtomEntry {
  /** A permanent id that never changes for this entry (a `urn:uuid:` or an address). */
  id: string;
  title: string;
  summary: string;
  href: string;
  /** yyyy-mm-dd, read as midnight UTC. */
  updated: string;
}

export interface AtomFeedHead {
  id: string;
  title: string;
  subtitle: string;
  /** The feed's own address. */
  selfHref: string;
  /** The page that shows the same rows. */
  pageHref: string;
  author: string;
  /** yyyy-mm-dd, read as midnight UTC. */
  updated: string;
  /** The language of the texts (`lv`). */
  language: string;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

/** A character XML 1.0 does not allow at all: a control character other than tab and the line breaks, U+FFFE or U+FFFF. */
const isNotXml = (character: string): boolean => {
  const code = character.codePointAt(0) ?? 0;
  const control = code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d;
  return control || code === 0xfffe || code === 0xffff;
};

/** A text for an XML element or attribute: escaped, with what XML cannot hold left out. */
export const escapeXml = ({ text }: { text: string }): string =>
  Array.from(text)
    .filter((character) => !isNotXml(character))
    .join('')
    .replace(/[&<>"']/g, (character) => ESCAPES[character] ?? character);

const time = (day: string): string => `${day}T00:00:00Z`;

const entryXml = (entry: AtomEntry): string =>
  [
    '  <entry>',
    `    <id>${escapeXml({ text: entry.id })}</id>`,
    `    <title>${escapeXml({ text: entry.title })}</title>`,
    `    <link rel="alternate" href="${escapeXml({ text: entry.href })}"/>`,
    `    <updated>${time(entry.updated)}</updated>`,
    `    <summary>${escapeXml({ text: entry.summary })}</summary>`,
    '  </entry>',
  ].join('\n');

/** An Atom 1.0 feed (RFC 4287): plain text in every element, no HTML. */
export const atomFeed = ({ head, entries }: { head: AtomFeedHead; entries: AtomEntry[] }): string =>
  [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${escapeXml({ text: head.language })}">`,
    `  <id>${escapeXml({ text: head.id })}</id>`,
    `  <title>${escapeXml({ text: head.title })}</title>`,
    `  <subtitle>${escapeXml({ text: head.subtitle })}</subtitle>`,
    `  <link rel="self" type="application/atom+xml" href="${escapeXml({ text: head.selfHref })}"/>`,
    `  <link rel="alternate" type="text/html" href="${escapeXml({ text: head.pageHref })}"/>`,
    `  <author><name>${escapeXml({ text: head.author })}</name></author>`,
    `  <updated>${time(head.updated)}</updated>`,
    ...entries.map(entryXml),
    '</feed>',
    '',
  ].join('\n');
