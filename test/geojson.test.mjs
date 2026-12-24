import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geojsonLines, geojsonRings } from '../lib/index.js';

const a = [
  [-10, 50],
  [-9, 51],
];
const b = [
  [170, -40],
  [175, -41],
  [170, -40],
];
const c = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 0],
];

test('every line-bearing geometry flattens to its lines, in source order', () => {
  const doc = {
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', geometry: { type: 'LineString', coordinates: a } },
      { type: 'Feature', geometry: { type: 'MultiLineString', coordinates: [a, b] } },
      { type: 'Feature', geometry: { type: 'Polygon', coordinates: [b, c] } },
      { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[b], [c]] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [5, 5] } },
      { type: 'Feature', geometry: null },
      {
        type: 'Feature',
        geometry: {
          type: 'GeometryCollection',
          geometries: [{ type: 'LineString', coordinates: c }],
        },
      },
    ],
  };
  assert.deepEqual(geojsonLines(doc), [a, a, b, b, c, b, c, c]);
});

test('a bare Feature or geometry is read the same as a collection of one', () => {
  const geometry = { type: 'LineString', coordinates: a };
  assert.deepEqual(geojsonLines(geometry), [a]);
  assert.deepEqual(geojsonLines({ type: 'Feature', geometry }), [a]);
});

test('lines are collected once per document and the result reused', () => {
  const doc = { type: 'LineString', coordinates: a };
  assert.equal(geojsonLines(doc), geojsonLines(doc));
});

test('input that is not GeoJSON is refused by name, not by a stray TypeError', () => {
  for (const bad of [null, undefined, 'coastline', 42, {}, { type: 'FeatureCollection' }]) {
    assert.throws(() => geojsonLines(bad), /GeoJSON|features/);
  }
});

test('the old name still returns the same lines, and warns once', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const doc = { type: 'LineString', coordinates: a };
  assert.equal(geojsonRings(doc), geojsonLines(doc));
  geojsonRings(doc);
  assert.equal(warn.mock.callCount(), 1);
  assert.match(warn.mock.calls[0].arguments[0], /geojsonRings.*geojsonLines/);
});
