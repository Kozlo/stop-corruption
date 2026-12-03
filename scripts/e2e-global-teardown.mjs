import { removeFixture } from '../e2e/public-fixture.mjs';

// Playwright loads a global teardown by its default export. It sits in scripts/ because the
// lint rule against default exports exempts that folder, and there are no disable comments here.
export default function globalTeardown() {
  removeFixture();
}
