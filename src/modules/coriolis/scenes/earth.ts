// Lanjut level: the rotating Earth on the flat "f-plane" (constant Coriolis parameter f = 2 Omega sin(latitude)). An object
// launched eastward at speed v with no force but the Coriolis one moves on an inertial circle of radius v/|f| and period 2 pi/|f|,
// curving right in the northern hemisphere, left in the southern one, and going straight at the equator (f = 0). The map is
// an upright 3D board scaled to fit the path; the rest of the circle is drawn dashed inside the map box. The right column shows f, the inertial
// period and radius, the position after the chosen time, the Foucault pendulum period and the geostrophic wind for the chosen
// pressure gradient. Every number comes from core/physics/coriolis.ts.
// Mulai replays the motion from t = 0 to the chosen duration while a small 3D globe turns by the same number of hours.
import {
  coriolisParameter,
  foucaultPeriod,
  geostrophicWind,
  inertialCirclePosition,
  inertialPeriod,
  inertialRadius,
  AIR_DENSITY,
  EARTH_ROTATION_RATE,
  SIDEREAL_DAY,
} from '../../../core/physics/coriolis';
import { arc, BEHIND } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, INFINITE, clean, fixed, mountSvg, num, rich, sci, sig } from './view';

export interface EarthValues {
  /** Latitude, degrees (positive north). */
  latitude: number;
  /** Speed of the object, m/s. */
  speed: number;
  /** Duration, hours. */
  duration: number;
  /** Pressure gradient, hPa per 100 km. */
  gradient: number;
}

const MAP = { x0: 12, y0: 42, x1: 226, y1: 262 }; // the map in the first view, px on the stage
const RAISED = 6; // px, how far the path stands out of the map
const SAMPLES = 240;
const WALLS = 60; // pieces of the raised path
const PLAY_SECONDS = 8;
const FIRST = { yaw: 0.16, pitch: 0.14 }; // first view of the map, rad
const GLOBE = { cx: 306, cy: 236, radius: 30, pitch: 0.35 };
const DEG = Math.PI / 180;
const FAR_KM = 1000; // beyond this travelled distance the f-plane is only a rough picture
const WEAK_LATITUDE = 15; // below this |latitude| the geostrophic balance is poor

/** hPa per 100 km -> Pa/m. */
const toPaPerMetre = (hPaPer100km: number): number => (hPaPer100km * 100) / 100000;

/** A 1, 2 or 5 times a power of ten close to `target` (for the scale bar). */
function niceLength(target: number): number {
  const p = 10 ** Math.floor(Math.log10(target));
  const m = target / p;
  return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
}

/** Small rotating Earth: graticule, equator, the chosen latitude and the place itself, `hours` after the start. */
function drawGlobe(view: View3d, latitude: number, hours: number): void {
  const turn = (hours * 3600 * 2 * Math.PI) / SIDEREAL_DAY;
  const r = GLOBE.radius;
  const on = (lat: number, lon: number): Vec3 => [r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon)];
  // only the near side is drawn
  const curve = (at: (i: number) => Vec3, color: string, width: number) => {
    let run: Vec3[] = [];
    for (let i = 0; i <= 49; i += 1) {
      const p = i <= 48 ? at(i) : null;
      if (p && view.at(p).depth > 0) {
        run.push(p);
        continue;
      }
      view.line(run, color, width, { bias: 100 });
      run = [];
    }
  };
  for (let k = 0; k < 12; k += 1) curve((i) => on((i / 48 - 0.5) * Math.PI, turn + k * 30 * DEG), '#5b9bd0', 0.6);
  curve((i) => on(0, (i / 24) * Math.PI), '#7dd3fc', 1);
  if (latitude !== 0) curve((i) => on(latitude * DEG, (i / 24) * Math.PI), COLORS.ball, 1);
  // axis with the sense of rotation: to the east, counter-clockwise seen from above the north pole
  view.line([[0, r, 0], [0, r * 1.45, 0]], COLORS.rotation, 2, { bias: 150 });
  const ring = arc([0, r * 1.25, 0], 11, -2.6, 0.4, 'level');
  view.line(ring, COLORS.rotation, 1.6, { bias: 160 });
  view.arrow(ring[ring.length - 3], ring[ring.length - 1], COLORS.rotation, 1.5, { bias: 161 });
  const place = on(latitude * DEG, turn - 40 * DEG);
  const near = view.at(place).depth > 0;
  view.ball(place, near ? 4 : 2.5, COLORS.ball, { opacity: near ? 1 : 0.35, bias: 200 });
  view.label([0, 0, 0], 'co-small', near ? 'tempat ini' : 'di sisi jauh', { dx: r + 6, dy: 2, anchor: 'start', fill: COLORS.ball });
}

export function createScene(host: HTMLElement): Scene<EarthValues> {
  const { root, svg } = mountSvg(
    host,
    'Peta datar di sekitar titik terpilih di Bumi dengan lintasan benda yang bergerak bebas: melengkung ke kanan di belahan utara, ke kiri di belahan selatan, lurus di ekuator, serta angka parameter Coriolis, lingkaran inersia, periode pendulum Foucault, dan angin geostrofik',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: (MAP.x0 + MAP.x1) / 2, cy: (MAP.y0 + MAP.y1) / 2, scale: 1, yaw: FIRST.yaw, pitch: FIRST.pitch };
  const globeCamera: Camera = { cx: GLOBE.cx, cy: GLOBE.cy, scale: 1, yaw: 0, pitch: GLOBE.pitch };
  const view = createView3d(camera, rich);
  const globe = createView3d(globeCamera, rich);
  const orbit = attachOrbit(svg, camera, () => render(), { yaw: 0.4, pitch: [0.08, 0.4] });
  let readout: Readout;

  let current: EarthValues;
  /** Hours since the start while playing; null shows the whole motion. */
  let played: number | null = null;

  function render(): Readout {
    const values = current;
    const lat = values.latitude;
    const v = values.speed;
    const hours = played ?? values.duration;
    const t = hours * 3600;
    const f = coriolisParameter(lat);
    const period = inertialPeriod(lat);
    const radius = inertialRadius(v, lat);
    const foucault = foucaultPeriod(lat);
    const gradPa = toPaPerMetre(values.gradient);
    const vg = geostrophicWind(gradPa, lat);
    const end = inertialCirclePosition(v, lat, t);
    const travelKm = (v * t) / 1000;
    const full = values.duration * 3600;
    const hoursText = Number.isInteger(hours) ? String(hours) : fixed(hours, 1);
    const finite = f !== 0;
    const ex = clean(end.x / 1000, travelKm);
    const ey = clean(end.y / 1000, travelKm);
    const north = lat > 0;
    const turn = !finite ? 'tidak membelok (lurus)' : north ? 'ke kanan' : 'ke kiri';
    const hemisphere = lat > 0 ? 'utara' : lat < 0 ? 'selatan' : 'ekuator';
    const latText = lat === 0 ? '0° (ekuator)' : `${Math.abs(lat)}° ${lat > 0 ? 'LU' : 'LS'}`;
    layer.replaceChildren();

    // ---- path in km, then fitted into the map box
    const path: { x: number; y: number }[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const p = inertialCirclePosition(v, lat, (full * i) / SAMPLES);
      path.push({ x: p.x / 1000, y: p.y / 1000 });
    }
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    for (const p of path) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    // keep a minimum height so a straight or nearly straight path is not stretched
    const spanX = Math.max(maxX - minX, 1e-6);
    const minSpanY = spanX * 0.35;
    if (maxY - minY < minSpanY) {
      const mid = (maxY + minY) / 2;
      minY = mid - minSpanY / 2;
      maxY = mid + minSpanY / 2;
    }
    const pad = 22;
    const boxW = MAP.x1 - MAP.x0 - 2 * pad;
    const boxH = MAP.y1 - MAP.y0 - 2 * pad - 14;
    const s = Math.min(boxW / spanX, boxH / (maxY - minY)); // px per km
    const cx = MAP.x0 + pad + (boxW - spanX * s) / 2 - minX * s;
    const cy = MAP.y0 + pad + (boxH - (maxY - minY) * s) / 2 + maxY * s;
    const sx = (x: number) => cx + x * s;
    const sy = (y: number) => cy - y * s;
    const inBox = (x: number, y: number) => x >= MAP.x0 + 2 && x <= MAP.x1 - 2 && y >= MAP.y0 + 2 && y <= MAP.y1 - 2;

    rich(layer, 'co-muted', 8, 14, lat === 0 ? 'Peta datar, ekuator (0°)' : `Peta datar, ${latText}`);
    /** Point of the map (stage px of the first view) in the world, `z` px in front of the board. */
    const at = (x: number, y: number, z = RAISED): Vec3 => [x - camera.cx, camera.cy - y, z];
    view.box([0, 0, -4], [MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 8], '#1e293b', { bias: BEHIND });
    // compass on the top edge of the map
    view.arrow(at(MAP.x1 - 8, MAP.y0, 0), at(MAP.x1 - 8, MAP.y0 - 20, 0), COLORS.ghost, 2);
    view.label(at(MAP.x1 - 16, MAP.y0 - 10, 0), 'co-small', 'utara', { dy: 3, anchor: 'end' });
    // rest of the inertial circle, dashed, only inside the map box
    if (finite && t < period) {
      let run: Vec3[] = [];
      for (let i = 0; i <= 181; i++) {
        const p = inertialCirclePosition(v, lat, t + ((period - t) * Math.min(i, 180)) / 180);
        const X = sx(p.x / 1000);
        const Y = sy(p.y / 1000);
        if (i <= 180 && inBox(X, Y)) {
          run.push(at(X, Y, 0));
          continue;
        }
        view.line(run, COLORS.ghost, 1.2, { dash: '3 3', opacity: 0.7, bias: BEHIND / 2 });
        run = [];
      }
    }
    // straight line the object would follow without the Coriolis force
    const straightEnd = Math.min(travelKm, (MAP.x1 - 2 - cx) / s);
    if (finite && straightEnd > 0) view.line([at(cx, cy, 0), at(sx(straightEnd), cy, 0)], COLORS.straight, 1, { dash: '3 3', bias: BEHIND / 2 });
    // the path stands out of the map like a rail
    const done = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const p = inertialCirclePosition(v, lat, (t * i) / SAMPLES);
      return [sx(p.x / 1000), sy(p.y / 1000)] as const;
    });
    const every = SAMPLES / WALLS;
    for (let i = 0; i < SAMPLES; i += every) {
      const [p, q] = [done[i], done[i + every]];
      view.face([at(...p, 0), at(...q, 0), at(...q), at(...p)], COLORS.path, { opacity: 0.4 });
    }
    view.line(done.map((p) => at(...p)), COLORS.path, 2.5, { bias: 50 });
    // start point and launch direction (east), then the end point
    view.ball(at(cx, cy), 4, COLORS.straight, { bias: 100 });
    view.arrow(at(cx, cy), at(cx + 20, cy), COLORS.straight, 2, { bias: 101 });
    const endX = sx(ex);
    const endY = sy(ey);
    view.ball(at(endX, endY), 5, COLORS.ball, { bias: 110 });
    // labels: start below the start point, end above the end point, pushed away from each other sideways
    const endLeft = endX < cx;
    const clampX = (x: number, w: number, anchor: 'start' | 'end') =>
      anchor === 'start' ? Math.min(x, MAP.x1 - 4 - w) : Math.max(x, MAP.x0 + 4 + w);
    const startAnchor: 'start' | 'end' = endLeft ? 'start' : 'end';
    view.label(at(clampX(startAnchor === 'start' ? cx + 2 : cx - 2, 70, startAnchor), cy + 15), 'co-small', 'mulai, ke timur', { anchor: startAnchor, fill: COLORS.straight });
    const endAnchor: 'start' | 'end' = endLeft ? 'end' : 'start';
    view.label(at(clampX(endAnchor === 'start' ? endX + 4 : endX - 4, 62, endAnchor), Math.max(MAP.y0 + 12, endY - 8)), 'co-small', `setelah ${hoursText} jam`, { anchor: endAnchor, fill: COLORS.ball });
    // scale bar
    const bar = niceLength((MAP.x1 - MAP.x0) / 4 / s);
    const barPx = bar * s;
    const barY = MAP.y1 - 8;
    view.line([at(MAP.x0 + 8, barY, 1), at(MAP.x0 + 8 + barPx, barY, 1)], '#e2e8f0', 2, { bias: 20 });
    view.label(at(MAP.x0 + 12 + barPx, barY, 1), 'co-small', `${num(bar, 3)} km`, { dy: 3, anchor: 'start' });
    view.paint(layer);

    // ---- numbers
    const nx = 236;
    const rows: [string, string?][] = [
      [`f = ${finite ? sci(f) : '0'} s⁻¹`],
      [`T_{inersia} = ${finite ? `${sig(period / 3600)} jam` : INFINITE}`],
      [`R = v/|f| = ${finite ? `${sig(radius / 1000)} km` : INFINITE}`],
      [`x = ${sig(ex)} km (timur)`],
      [`y = ${sig(ey)} km (utara)`],
      [finite ? `belok ${turn}` : 'lurus, tidak membelok', finite ? COLORS.coriolis : undefined],
      [`T_{Foucault} = ${finite ? `${sig(foucault / 3600)} jam` : INFINITE}`],
      [`v_{g} = ${finite ? `${sig(vg)} m/s` : 'tidak berlaku'}`],
    ];
    rows.forEach(([text, color], i) => rich(layer, 'co-text', nx, 44 + i * 17, text, 'start', color));
    rich(layer, 'co-small', nx, 44 + rows.length * 17 - 3, `(${values.gradient} hPa per 100 km)`);
    rich(layer, 'co-small', nx, 44 + rows.length * 17 + 12, `v t = ${sig(travelKm)} km`);

    // the globe turns with the map when the learner drags the picture
    Object.assign(globeCamera, { yaw: camera.yaw - FIRST.yaw, pitch: GLOBE.pitch + camera.pitch - FIRST.pitch });
    for (const [shift, share, fill] of [[0, 1, '#173f63'], [-0.1, 0.86, '#1e5080'], [-0.24, 0.55, '#2a689f']] as const) {
      const move = shift * GLOBE.radius; // lighter discs toward the upper left make the ball look round
      layer.append(svgEl('circle', { cx: GLOBE.cx + move, cy: GLOBE.cy + move, r: share * GLOBE.radius, fill }));
    }
    drawGlobe(globe, lat, hours);
    globe.paint(layer);

    const warnings: string[] = [];
    if (travelKm > FAR_KM) warnings.push(`v t = ${sig(travelKm)} km > 1000 km: model bidang-f hanya gambaran kasar`);
    if (Math.abs(lat) < WEAK_LATITUDE) warnings.push(finite ? '|φ| < 15°: keseimbangan geostrofik kurang baik' : 'Ekuator: f = 0, tidak ada belokan Coriolis mendatar');
    warnings.forEach((w, i) => rich(layer, 'co-small', 200, 280 + i * 13, w, 'middle', COLORS.warn));

    const items: Readout['items'] = [
      { label: 'Lintang (φ)', value: latText },
      { label: 'Parameter Coriolis (f = 2Ω sin φ)', value: finite ? sci(f) : '0', unit: 's⁻¹' },
      finite
        ? { label: 'Periode lingkaran inersia (2π/|f|)', value: sig(period / 3600), unit: 'jam' }
        : { label: 'Periode lingkaran inersia (2π/|f|)', value: INFINITE },
      finite
        ? { label: 'Jari-jari lingkaran inersia (v/|f|)', value: sig(radius / 1000), unit: 'km' }
        : { label: 'Jari-jari lingkaran inersia (v/|f|)', value: INFINITE },
      { label: 'Jarak tempuh sepanjang lintasan (v t)', value: sig(travelKm), unit: 'km' },
      { label: 'Waktu dalam periode inersia (t / T)', value: finite ? fixed(t / period, 2) : '0 (T tak terhingga)' },
      { label: 'Posisi ke timur setelah t (x)', value: sig(ex), unit: 'km' },
      { label: 'Posisi ke utara setelah t (y)', value: sig(ey), unit: 'km' },
      { label: 'Arah belokan', value: turn },
      finite
        ? { label: 'Periode pendulum Foucault (hari sideris / |sin φ|)', value: sig(foucault / 3600), unit: 'jam' }
        : { label: 'Periode pendulum Foucault (hari sideris / |sin φ|)', value: INFINITE },
      { label: 'Gradien tekanan', value: `${values.gradient} hPa per 100 km = ${num(gradPa, 3)}`, unit: 'Pa/m' },
      finite
        ? { label: 'Laju angin geostrofik (|∇p| / (ρ|f|))', value: sig(vg), unit: 'm/s' }
        : { label: 'Laju angin geostrofik (|∇p| / (ρ|f|))', value: 'tidak berlaku (f = 0)' },
    ];

    const notes: string[] = [];
    if (!finite)
      notes.push('Di ekuator f = 0: benda bergerak lurus, lingkaran inersia dan periode Foucault tak terhingga, dan rumus angin geostrofik tidak berlaku.');
    else
      notes.push(
        `Benda yang bergerak bebas berbelok ${turn} di belahan ${hemisphere} dan menempuh lingkaran inersia berjari-jari ${sig(radius / 1000)} km dalam ${sig(period / 3600)} jam. Garis putus-putus lurus: arah tanpa gaya Coriolis; lingkaran putus-putus: sisa lingkaran inersia di dalam peta.`,
      );
    if (travelKm > FAR_KM) notes.push(`Jarak tempuh ${sig(travelKm)} km lebih dari 1000 km: pada jarak sejauh itu f berubah dengan lintang, jadi lintasan di layar hanya ilustrasi.`);
    if (finite && Math.abs(lat) < WEAK_LATITUDE) notes.push('Dekat ekuator (|φ| < 15°) f kecil dan keseimbangan geostrofik kurang baik, jadi laju angin geostrofik di sini hanya angka rumus.');
    notes.push(
      `Model bidang-f: f tetap, tanpa gesekan dan tanpa gaya tekanan pada benda yang bergerak bebas. Ω = 7,2921159 × 10⁻⁵ rad/s, hari sideris ${num(SIDEREAL_DAY, 4)} s, ρ udara = ${num(AIR_DENSITY, 3)} kg/m³ (nilai buku teks yang dibulatkan). Angka angin geostrofik bergantung pada gradien tekanan yang dipilih dan bukan prakiraan cuaca.`,
    );

    readout = {
      formulaHtml:
        `f = 2Ω sin φ = 2 × ${sci(EARTH_ROTATION_RATE, 8)} × sin(${num(lat, 0)}°) = <b>${finite ? sci(f) : '0'} s<sup>−1</sup></b>` +
        (finite
          ? `<br>R = v/|f| = <b>${sig(radius / 1000)} km</b>,  T = 2π/|f| = <b>${sig(period / 3600)} jam</b>,  T<sub>Foucault</sub> = <b>${sig(foucault / 3600)} jam</b>` +
            `<br>x = (v/f) sin(ft) = <b>${sig(ex)} km</b>,  y = −(v/f)(1 − cos(ft)) = <b>${sig(ey)} km</b>` +
            `<br>v<sub>g</sub> = |∇p| / (ρ |f|) = ${num(gradPa, 3)} / (${num(AIR_DENSITY, 3)} × ${sci(Math.abs(f))}) = <b>${sig(vg)} m/s</b>`
          : `<br>f = 0: lintasan lurus, x = v t = <b>${sig(ex)} km</b>; R, T, dan T<sub>Foucault</sub> tak terhingga`),
      items,
      note: notes.join(' '),
    };
    return readout;
  }

  return {
    update(values: EarthValues) {
      current = values;
      played = null;
      return render();
    },
    tick(dt) {
      played = Math.min(current.duration, (played ?? 0) + (dt * current.duration) / PLAY_SECONDS);
      return { ...render(), done: played >= current.duration };
    },
    reset() {
      played = null;
      orbit.reset();
      if (current) render();
    },
    destroy() {
      root.remove();
    },
  };
}
