import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value: string): Buffer => createHash('sha256').update(value).digest();

/**
 * Whether `header` is `Bearer <secret>`. Both sides are hashed first, so the
 * comparison takes the same time whatever their lengths, and it is constant
 * in how much of the token is right. No secret means no one is let in.
 */
export const isBearerToken = ({
  header,
  secret,
}: {
  header: string | null;
  secret: string | undefined;
}): boolean => {
  if (secret === undefined || secret === '' || header === null) return false;
  return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
};
