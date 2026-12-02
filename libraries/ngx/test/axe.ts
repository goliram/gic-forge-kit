import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Fails the test with a readable list when axe finds accessibility violations.
 * Colour contrast is off: happy-dom does not compute styles, and the token build
 * already enforces WCAG AA for every colour pair. `region` is off because a single
 * component is not expected to sit inside a page landmark.
 */
export async function expectNoAxeViolations(root: Element): Promise<void> {
  const { violations } = await axe.run(root, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  expect(violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}
