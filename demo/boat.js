// Where the boat goes when it is dragged. Like the projections, this is the
// page's arithmetic and not coast-wright's, which only ever sees the centre
// the boat ends up giving the map.

const D = Math.PI / 180;
const { sin, cos, asin, atan2, abs, hypot, max, min } = Math;

export const wrapLon = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;

/** The point `d` radians from (lon0, lat0) on bearing θ. */
export function destination(lon0, lat0, θ, d) {
  const φ0 = lat0 * D;
  const φ = asin(max(-1, min(1, sin(φ0) * cos(d) + cos(φ0) * sin(d) * cos(θ))));
  const λ = atan2(sin(θ) * sin(d) * cos(φ0), cos(d) - sin(φ0) * sin(φ));
  return [wrapLon(lon0 + λ / D), φ / D];
}

/**
 * Moves the boat by a drag of (dx, dy) pixels, y down, on a map of `k` pixels
 * per unit of `spec`'s arithmetic. Each pixel is measured with the projection
 * centred on the boat and sailed as a short great circle, so a drag runs
 * straight over a pole. The map is north-up again on the far side, which
 * turns the rest of the drag round: `polarity` comes back negated, and is
 * handed in with the next piece of the same drag.
 */
export function sail(spec, { lon, lat }, dx, dy, k, polarity = 1) {
  const top = spec.fitLat ?? 90;
  const h = 1e-3;
  const steps = max(1, Math.ceil(hypot(dx, dy)));
  lat = max(-top, min(top, lat));
  for (let i = 0; i < steps; i++) {
    const φ = lat * D;
    const { X, Y } = spec.make(φ);
    const hi = min(φ + h, top * D);
    const lo = max(φ - h, -top * D);
    // Pixels per radian of ground, north and east. An equal-area cylinder
    // squashes north to nothing at the pole, hence the floor.
    const north = k * max((Y(0, hi) - Y(0, lo)) / (hi - lo), 0.05);
    const east = (k * (X(h, φ) - X(-h, φ))) / (2 * h * cos(φ));
    const n = (-polarity * dy) / steps / north;
    const e = dx / steps / east;
    const [lon1, lat1] = destination(lon, lat, atan2(e, n), hypot(e, n));
    if (abs(wrapLon(lon1 - lon)) > 90) polarity = -polarity;
    lon = lon1;
    lat = max(-top, min(top, lat1));
  }
  return { lon, lat, polarity };
}
