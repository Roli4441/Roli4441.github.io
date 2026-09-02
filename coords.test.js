'use strict';

// Zero-dependency test runner. Run: node coords.test.js
const assert = require('assert');
const { parseCoords } = require('./coords.js');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + (e && e.message || e)); }
}
function near(a, b, eps) { assert.ok(Math.abs(a - b) < (eps || 1e-4), a + ' !~ ' + b); }

test('DMS like Google Maps shows it', () => {
  const c = parseCoords('47°27\'45.4"N 18°57\'46.3"E');
  near(c.lat, 47.462611);
  near(c.lng, 18.962861);
});

test('DMS with a comma between the two parts', () => {
  const c = parseCoords('47°27\'45.4"N, 18°57\'46.3"E');
  near(c.lat, 47.462611);
  near(c.lng, 18.962861);
});

test('DMS southern / western hemisphere goes negative', () => {
  const c = parseCoords('33°51\'54.5"S 151°12\'54.0"E');
  near(c.lat, -33.865139);
  near(c.lng, 151.215);
});

test('DMS tokens given lng-first are put back in lat,lng order', () => {
  const c = parseCoords('18°57\'46.3"E 47°27\'45.4"N');
  near(c.lat, 47.462611);
  near(c.lng, 18.962861);
});

test('plain "lat, lng"', () => {
  const c = parseCoords('47.4626, 18.9628');
  near(c.lat, 47.4626);
  near(c.lng, 18.9628);
});

test('plain "lat lng" separated by a space', () => {
  const c = parseCoords('47.4626 18.9628');
  near(c.lat, 47.4626);
  near(c.lng, 18.9628);
});

test('Google Maps URL with @lat,lng', () => {
  const c = parseCoords('https://www.google.com/maps/@47.4979,19.0402,15z');
  near(c.lat, 47.4979);
  near(c.lng, 19.0402);
});

test('Google Maps URL with !3d..!4d.. prefers the pin over the view center', () => {
  const c = parseCoords('https://www.google.com/maps/place/X/@47.50,19.05,17z/data=!3d47.4979123!4d19.0402456');
  near(c.lat, 47.4979123);
  near(c.lng, 19.0402456);
});

test('?q=lat,lng query form', () => {
  const c = parseCoords('https://maps.google.com/?q=47.4979,19.0402');
  near(c.lat, 47.4979);
  near(c.lng, 19.0402);
});

test('decimal input keeps 7 places (do not lose precision)', () => {
  const c = parseCoords('47.1234567, 18.7654321');
  assert.strictEqual(c.lat, 47.1234567);
  assert.strictEqual(c.lng, 18.7654321);
});

test('!3d..!4d.. from a URL keeps 7 places', () => {
  const c = parseCoords('/data=!3d47.1234567!4d18.7654321');
  assert.strictEqual(c.lat, 47.1234567);
  assert.strictEqual(c.lng, 18.7654321);
});

test('unrecognised input returns null', () => {
  assert.strictEqual(parseCoords('nem koordináta'), null);
  assert.strictEqual(parseCoords(''), null);
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
