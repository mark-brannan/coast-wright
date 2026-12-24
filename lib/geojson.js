// GeoJSON in, lines out. Natural Earth publishes GeoJSON, and its coordinates
// are already [lon, lat] -- the same lines `limn` strokes -- so drawing it
// needs no decoder, only a walk that flattens every geometry to its lines.

import { deprecated } from './compat.js';

const cache = new WeakMap();

/**
 * Every line of a GeoJSON document as [lon, lat] pairs, in source order: each
 * LineString, open or closed, and each polygon ring. Points are skipped: there
 * is nothing to stroke.
 *
 * Kept per document, like `rings`: a map redraws on every resize, and a
 * full-detail coastline is tens of thousands of points. The cached array is
 * shared between calls, so do not mutate it.
 */
export function geojsonLines(geojson) {
  const hit = cache.get(geojson);
  if (hit) return hit;
  assertGeoJSON(geojson);
  const out = [];
  const visit = (geometry) => {
    if (!geometry) return;
    switch (geometry.type) {
      case 'LineString':
        out.push(geometry.coordinates);
        break;
      case 'MultiLineString':
      case 'Polygon':
        // A loop, not a spread: a spread's argument count has a ceiling,
        // and a full-detail layer can pass it.
        for (const line of geometry.coordinates) out.push(line);
        break;
      case 'MultiPolygon':
        for (const polygon of geometry.coordinates) {
          for (const ring of polygon) out.push(ring);
        }
        break;
      case 'GeometryCollection':
        geometry.geometries.forEach(visit);
        break;
    }
  };
  if (geojson.type === 'FeatureCollection') {
    for (const feature of geojson.features) visit(feature.geometry);
  } else if (geojson.type === 'Feature') {
    visit(geojson.geometry);
  } else {
    visit(geojson);
  }
  cache.set(geojson, out);
  return out;
}

/** @deprecated Use `geojsonLines`. */
export function geojsonRings(geojson) {
  deprecated('geojsonRings', 'geojsonLines');
  return geojsonLines(geojson);
}

const polygonCache = new WeakMap();

/**
 * Every polygon of a GeoJSON document as `[outer, ...holes]` of [lon, lat]
 * rings, in source order: what `fill` and `trace` take. Lines and points are
 * skipped: they enclose nothing. Cached and shared like `geojsonLines`.
 */
export function geojsonPolygons(geojson) {
  const hit = polygonCache.get(geojson);
  if (hit) return hit;
  assertGeoJSON(geojson);
  const out = [];
  const visit = (geometry) => {
    if (!geometry) return;
    if (geometry.type === 'Polygon') out.push(geometry.coordinates);
    else if (geometry.type === 'MultiPolygon')
      for (const polygon of geometry.coordinates) out.push(polygon);
    else if (geometry.type === 'GeometryCollection') geometry.geometries.forEach(visit);
  };
  if (geojson.type === 'FeatureCollection') {
    for (const feature of geojson.features) visit(feature.geometry);
  } else if (geojson.type === 'Feature') {
    visit(geojson.geometry);
  } else {
    visit(geojson);
  }
  polygonCache.set(geojson, out);
  return out;
}

function assertGeoJSON(geojson) {
  if (!geojson || typeof geojson !== 'object' || typeof geojson.type !== 'string') {
    throw new Error(`not a GeoJSON object: ${JSON.stringify(geojson?.type ?? geojson)}`);
  }
  if (geojson.type === 'FeatureCollection' && !Array.isArray(geojson.features)) {
    throw new Error('FeatureCollection has no features array');
  }
}
