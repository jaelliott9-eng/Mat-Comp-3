import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultNavFlowConfig,
  generateComposeNavGraphKt,
  moveNavDestination,
  sanitizeNavFlowConfig,
  sanitizeRouteSlug,
} from './navFlowBuilder';

test('moveNavDestination swaps route order safely within bounds', () => {
  const flow = createDefaultNavFlowConfig();
  const moved = moveNavDestination(flow.destinations, 0, 1);
  assert.equal(moved[0].route, 'explore');
  assert.equal(moved[1].route, 'home');
  assert.equal(moveNavDestination(flow.destinations, 0, -1)[0].route, 'home');
});

test('sanitizeRouteSlug normalizes routes cleanly', () => {
  assert.equal(sanitizeRouteSlug('  My Detail/123 '), 'my_detail/123');
  assert.equal(sanitizeRouteSlug('!!!', 'fallback'), 'fallback');
});

test('sanitizeNavFlowConfig repairs invalid or missing persisted navigation configs', () => {
  const fallback = sanitizeNavFlowConfig(null);
  assert.equal(fallback.startRoute, 'home');
  assert.equal(fallback.destinations.length, 4);

  const repaired = sanitizeNavFlowConfig({
    startRoute: 'nonexistent',
    chromeType: 'navigation-rail',
    destinations: [
      { ...fallback.destinations[0], headerFont: 'fraunces' },
      { ...fallback.destinations[1], route: 'Discover Tab' },
    ],
  });
  assert.equal(repaired.chromeType, 'navigation-rail');
  assert.equal(repaired.startRoute, 'home');
  assert.equal(repaired.destinations[0].headerFont, 'fraunces');
  assert.equal(repaired.destinations[1].route, 'discover_tab');
});

test('generateComposeNavGraphKt emits NavHost, startDestination, and nested detail routes', () => {
  const flow = createDefaultNavFlowConfig();
  const kt = generateComposeNavGraphKt(flow, 'com.acme.nav');
  assert.match(kt, /package com\.acme\.nav\.navigation/);
  assert.match(kt, /startDestination = "home"/);
  assert.match(kt, /composable\("home\/detail\/\{itemId\}"\)/);
  assert.match(kt, /NavigationBarItem/);
});
