// Shared 3D drawing of the Earth with its (strongly exaggerated) water envelope: the southern half, cut at the equator, so the depth of
// the water all around the equator and the coastal point stay in sight from every side.
import { MOON, SUN, tideHeight } from '../../../core/physics/tides';
import { arc, around } from '../../../core/picture3d';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { screenAxes } from '../../../core/globe3d';

/** Height of the water, m, in direction `angle` (rad) for the Moon at angle 0 and the Sun at `sun` (null: Moon only). */
export const waterHeight = (angle: number, sun: number | null, moon = MOON): number =>
  tideHeight(moon, angle) + (sun === null ? 0 : tideHeight(SUN, angle - sun));

const ORIGIN: Vec3 = [0, 0, 0];
const EARTH_RADIUS = 44;
const LON = 32;
const LAT = 5;
const BEHIND_CUT = -500;

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Draws water and Earth around the world origin; `observer` is the angle of the coastal point, `size` scales the whole drawing. */
export function drawEarth(view: View3d, camera: Camera, sun: number | null, observer: number, size = 1): void {
  const toSun: Vec3 | null = sun === null ? null : around(ORIGIN, 1, sun, 'level');
  /** Drawn distance of the water surface from the centre in the unit direction `d`. */
  const surface = (d: Vec3): number => {
    const height = tideHeight(MOON, Math.acos(Math.min(1, Math.max(-1, d[0])))) + (toSun ? tideHeight(SUN, Math.acos(Math.min(1, Math.max(-1, dot(d, toSun))))) : 0);
    return size * (62 + 40 * height);
  };
  const direction = (lat: number, lon: number): Vec3 => [Math.cos(lat) * Math.cos(lon), -Math.sin(lat), -Math.cos(lat) * Math.sin(lon)];
  const point = (lat: number, lon: number): Vec3 => {
    const d = direction(lat, lon);
    const r = surface(d);
    return [d[0] * r, d[1] * r, d[2] * r];
  };
  const { toward, right, up } = screenAxes(camera);
  // round outside of the lower half; sides that look away from the viewer are left out
  for (let i = 0; i < LAT; i += 1) {
    for (let k = 0; k < LON; k += 1) {
      const [a0, a1] = [(i * Math.PI) / (2 * LAT), ((i + 1) * Math.PI) / (2 * LAT)];
      const [b0, b1] = [(2 * Math.PI * k) / LON, (2 * Math.PI * (k + 1)) / LON];
      const middle = direction((a0 + a1) / 2, (b0 + b1) / 2);
      if (dot(middle, toward) < -0.12) continue;
      const light = 0.5 + 0.22 * dot(middle, up) - 0.12 * dot(middle, right) + 0.2 * dot(middle, toward);
      view.face([point(a0, b0), point(a0, b1), point(a1, b1), point(a1, b0)], shade('#38bdf8', Math.max(0.2, light)), { bias: BEHIND_CUT });
    }
  }
  // the cut face: water around the solid Earth
  const rim = Array.from({ length: 72 }, (_, i) => point(0, (i * Math.PI) / 36));
  view.face(rim, '#2b7ea8', { stroke: '#7dd3fc', bias: BEHIND_CUT / 2 });
  view.face(arc(ORIGIN, size * EARTH_RADIUS, 0, 2 * Math.PI, 'level'), '#4d7c0f', { stroke: '#a3e635', bias: BEHIND_CUT / 4 });
  const coast = around(ORIGIN, size * EARTH_RADIUS, observer, 'level');
  view.line([ORIGIN, coast], '#f8fafc', 1, { dash: '3 3', bias: -10 });
  view.ball(coast, 6, '#facc15');
}
