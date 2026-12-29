// The decisions of `scripts/migrate.mjs`, which applies the migrations in
// `drizzle/`. Here, not in `scripts/`, for the same reason as
// `reimport-walk.ts`: the script is plain Node and loads this file as it is, so
// it imports nothing.

type Variables = Record<string, string | undefined>;

/** A place `DATABASE_URL` may be written in: the shell, or a file. */
export interface VariableSource {
  name: string;
  variables: Variables;
  /** A `.env` file: the app reads a `$` in it as the start of another variable. */
  isFile?: boolean;
}

export type DatabaseAddress =
  { url: string; host: string; database: string; from: string } | { problem: string };

const POSTGRES = new Set(['postgres:', 'postgresql:']);

const parseAddress = (text: string): URL | null => {
  const url = URL.canParse(text) ? new URL(text) : null;
  return url !== null && POSTGRES.has(url.protocol) && url.hostname !== '' ? url : null;
};

/**
 * Neon's direct host for a pooled one (`ep-….neon.tech` for
 * `ep-…-pooler.….neon.tech`): the app may use the pooled address, migrations
 * may not (Neon's "Connection pooling" page). Another host stays as it is.
 */
const directHost = (host: string): string =>
  host.endsWith('.neon.tech') ? host.replace(/^([^.]+)-pooler\./, '$1.') : host;

/**
 * Next.js fills in `$NAME` and unescapes `\$` in a `.env` file, Node's own
 * parser does neither: with a `$` the script would use another address than the app.
 */
const dollarProblem = (name: string): string =>
  `DATABASE_URL in ${name} has a "$": write a "$" of the password as %24, and the address in full, with no variable in it`;

/**
 * The address to migrate, from the first source that has one (an empty value
 * counts as unset). A problem names the source and never holds the value: it
 * has the password in it.
 */
export const databaseAddress = ({ sources }: { sources: VariableSource[] }): DatabaseAddress => {
  const source = sources.find(({ variables }) => variables.DATABASE_URL);
  if (source === undefined) {
    const places = sources.map(({ name }) => name).join(', ');
    return { problem: `DATABASE_URL is not set (looked in: ${places})` };
  }
  const text = source.variables.DATABASE_URL ?? '';
  if (source.isFile && text.includes('$')) return { problem: dollarProblem(source.name) };
  const url = parseAddress(text);
  if (url === null) {
    return { problem: `DATABASE_URL in ${source.name} is not a postgresql:// address` };
  }
  url.hostname = directHost(url.hostname);
  return {
    url: url.href,
    host: url.hostname,
    database: url.pathname.slice(1),
    from: source.name,
  };
};

export interface JournalEntry {
  tag: string;
  when: number;
}

/**
 * What Drizzle will do with each migration the database has no record of
 * (`dialect.migrate`): it applies those made after the newest one recorded, and
 * passes over an older one without a word. That happens when two branches each
 * made a migration and the later one was applied first.
 */
export const migrationPlan = ({
  entries,
  applied,
}: {
  entries: JournalEntry[];
  applied: number[];
}): { pending: string[]; passedOver: string[] } => {
  const newest = Math.max(...applied, -Infinity);
  const unrecorded = entries.filter(({ when }) => !applied.includes(when));
  return {
    pending: unrecorded.filter(({ when }) => when > newest).map(({ tag }) => tag),
    passedOver: unrecorded.filter(({ when }) => when <= newest).map(({ tag }) => tag),
  };
};

/** What an error was caused by: `cause`, or `error` for the event a WebSocket fails with. */
const nextError = (error: object): unknown => {
  if ('cause' in error && error.cause) return error.cause;
  return 'error' in error ? error.error : undefined;
};

const messageOf = (error: object): string => {
  const text = 'message' in error && typeof error.message === 'string' ? error.message : '';
  // Drizzle ends its message with the statement's parameters; a migration has none.
  const message = text.replace(/\nparams:.*$/s, '');
  const code = 'code' in error && typeof error.code === 'string' ? ` (${error.code})` : '';
  return message === '' ? '' : `${message}${code}`;
};

/** The password as it is typed; one with a bare `%` is already that. */
const decoded = (password: string): string => {
  try {
    return decodeURIComponent(password);
  } catch {
    return password;
  }
};

/** How deep a chain of causes is followed: one that points back to itself must end. */
const MAX_CAUSES = 5;

/**
 * An error and what caused it, one line each, outermost first. The database's
 * reason is often the last one: Drizzle's own message is only the statement
 * that failed. A connection that never opened gives no text at all (Node's
 * WebSocket): the host is named then. The password is taken out of whatever the
 * text says.
 */
export const describeFailure = ({ error, url }: { error: unknown; url: string }): string[] => {
  const lines: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < MAX_CAUSES && typeof current === 'object' && current; depth += 1) {
    lines.push(messageOf(current));
    current = nextError(current);
  }
  const { host, password } = new URL(url);
  const secrets = [url, password, decoded(password)].filter((secret) => secret !== '');
  const known = [...new Set(lines)].filter((line) => line !== '');
  if (known.length === 0) {
    return [`no answer from ${host}: is the address right, and is this machine online?`];
  }
  return known.map((line) => secrets.reduce((text, secret) => text.replaceAll(secret, '…'), line));
};
