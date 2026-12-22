// Dasar level: Earth on its orbit seen from above the north pole (the axis keeps its direction all year), next to a cross-section of
// Earth through the poles and the noon point of the chosen latitude, with parallel sunrays and the noon altitude angle. In that
// section the axis leans by the declination, not by the full tilt. Numbers come from core/physics/solar-system.ts. Static scene.
import { AXIAL_TILT, dateOfDay, dayLength, noonAltitude, solarDeclination } from '../../../core/physics/solar-system';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, arrow, disk, fixed, halfLitDisk, hoursMinutes, label, mountSvg, px, signed, stroke } from './view';

export interface SeasonsValues {
  /** Day of the year, 1..365. */
  day: number;
  /** Latitude, degrees, north positive. */
  latitude: number;
}

const DEG = Math.PI / 180;
const ORBIT = { x: 88, y: 158, r: 56 };
const EARTH_R = 9;
const GLOBE = { x: 312, y: 158, r: 58 };
const RAY_X = 224;
/** Marked dates: June solstice, September equinox, December solstice, March equinox. */
const JUNE = 172;
const MARKS = [
  { day: JUNE, text: ['21', 'Juni'], dx: -20, dy: -2 },
  { day: 266, text: ['23 September'], dx: 0, dy: 24 },
  { day: 355, text: ['21', 'Desember'], dx: 50, dy: -2 },
  { day: 80, text: ['21 Maret'], dx: 0, dy: -17 },
];

/** Earth's place on the orbit (counterclockwise, June solstice on the left, where the axis leans toward the Sun). */
function orbitPoint(day: number): { x: number; y: number } {
  const angle = Math.PI + (2 * Math.PI * (day - JUNE)) / 365;
  return { x: ORBIT.x + ORBIT.r * Math.cos(angle), y: ORBIT.y - ORBIT.r * Math.sin(angle) };
}

function latitudeName(latitude: number): string {
  if (latitude === 0) return '0° (ekuator)';
  return `${fixed(Math.abs(latitude), 0)}° ${latitude > 0 ? 'LU' : 'LS'}`;
}

function seasonText(declination: number): string {
  if (Math.abs(declination) < 1) return 'Kedua belahan Bumi disinari hampir sama.';
  return declination > 0
    ? 'Belahan utara condong ke arah Matahari, belahan selatan menjauh.'
    : 'Belahan selatan condong ke arah Matahari, belahan utara menjauh.';
}

export function createScene(host: HTMLElement): Scene<SeasonsValues> {
  const { root, svg } = mountSvg(
    host,
    'Orbit Bumi mengelilingi Matahari dengan arah sumbu yang tetap, dan penampang Bumi dengan sinar Matahari sejajar serta sudut tinggi Matahari saat tengah hari',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function drawOrbit(day: number): void {
    disk(layer, ORBIT.x, ORBIT.y, ORBIT.r, 'none', { class: 'ss-guide' });
    // direction of motion, between the September and December marks
    const a = orbitPoint(306);
    const b = orbitPoint(314);
    arrow(layer, a.x, a.y, b.x, b.y, '#94a3b8', 1);
    disk(layer, ORBIT.x, ORBIT.y, 11, COLORS.sun);
    label(layer, 'ss-muted', ORBIT.x, ORBIT.y + 24, 'Matahari', 'middle');
    for (const mark of MARKS) {
      const p = orbitPoint(mark.day);
      disk(layer, p.x, p.y, 3, '#94a3b8');
      mark.text.forEach((t, i) => label(layer, 'ss-muted', p.x + mark.dx, p.y + mark.dy + i * 12, t, 'middle'));
    }
    const e = orbitPoint(day);
    halfLitDisk(layer, e.x, e.y, EARTH_R, (ORBIT.x - e.x) / ORBIT.r, (ORBIT.y - e.y) / ORBIT.r, COLORS.day, COLORS.night);
    arrow(layer, e.x, e.y, e.x + 23, e.y, COLORS.axis, 2);
  }

  function drawGlobe(latitude: number, declination: number, altitude: number): void {
    const { x: cx, y: cy, r } = GLOBE;
    /** Point at `radius` in the direction `angle` (degrees) from the Sun direction (left), positive toward north. */
    const at = (angle: number, radius = r) => ({ x: cx - radius * Math.cos(angle * DEG), y: cy - radius * Math.sin(angle * DEG) });
    const noon = at(latitude - declination);
    const midnight = at(180 - latitude - declination);

    for (const dy of [-46, -23, 0, 23, 46]) {
      // the ray that reaches the chosen place is drawn separately
      if (altitude > 0 && Math.abs(cy + dy - noon.y) < 10) continue;
      arrow(layer, RAY_X, cy + dy, cx - Math.sqrt(r * r - dy * dy) - 2, cy + dy, COLORS.sun, 1);
    }
    halfLitDisk(layer, cx, cy, r, -1, 0, COLORS.day, COLORS.night);

    // axis, equator and the circle of latitude seen edge-on (its lit part is yellow)
    const north = at(90 - declination, r + 12);
    const south = at(-90 - declination, r + 12);
    stroke(layer, south.x, south.y, north.x, north.y, COLORS.axis, 2);
    const n = at(90 - declination, r + 20);
    const s = at(-90 - declination, r + 20);
    label(layer, 'ss-text', n.x, n.y + 4, 'U', 'middle', COLORS.axis);
    label(layer, 'ss-text', s.x, s.y + 4, 'S', 'middle', COLORS.axis);
    const eq0 = at(-declination);
    const eq1 = at(180 - declination);
    layer.append(
      svgEl('line', { x1: px(eq0.x), y1: px(eq0.y), x2: px(eq1.x), y2: px(eq1.y), stroke: '#0f172a', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }),
    );
    stroke(layer, noon.x, noon.y, midnight.x, midnight.y, '#64748b', 2.5);
    if (noon.x < cx) {
      const t = midnight.x > cx ? (cx - noon.x) / (midnight.x - noon.x) : 1;
      stroke(layer, noon.x, noon.y, noon.x + t * (midnight.x - noon.x), noon.y + t * (midnight.y - noon.y), COLORS.sun, 2.5);
    }

    // horizon at the noon point, and the angle between it and the incoming ray
    const up = latitude >= declination ? -1 : 1;
    const h = altitude * DEG;
    // unit vector along the horizon on the side of the Sun
    const hx = -Math.cos(h);
    const hy = -up * Math.sin(h);
    stroke(layer, noon.x - 24 * hx, noon.y - 24 * hy, noon.x + 30 * hx, noon.y + 30 * hy, COLORS.place, 1.5);
    if (altitude > 0) {
      arrow(layer, RAY_X, noon.y, noon.x - 3, noon.y, COLORS.sun, 2);
      const arc = 17;
      layer.append(
        svgEl('path', {
          d: `M${px(noon.x - arc)},${px(noon.y)} A${arc},${arc} 0 0 ${up < 0 ? 0 : 1} ${px(noon.x + arc * hx)},${px(noon.y + arc * hy)}`,
          fill: 'none',
          stroke: COLORS.place,
          'stroke-width': 1.5,
        }),
      );
    }
    disk(layer, noon.x, noon.y, 4, COLORS.place, { stroke: '#0f172a' });
  }

  return {
    update(values: SeasonsValues) {
      const { day, latitude } = values;
      const date = dateOfDay(day);
      const declination = solarDeclination(day);
      const altitude = noonAltitude(latitude, declination);
      const length = dayLength(latitude, declination);
      const { h, m } = hoursMinutes(length);
      const polar = length >= 24 ? 'siang polar' : length <= 0 ? 'malam polar' : '';
      const dateText = `${date.day} ${date.month}`;
      const phi = `${fixed(latitude, 0)}°`;
      const delta = `${signed(declination, 2)}°`;
      const alt = fixed(altitude, 2);

      layer.replaceChildren();
      label(layer, 'ss-strong', 8, 17, `${dateText} (hari ke-${day})`);
      label(layer, 'ss-muted', 8, 33, 'Orbit dilihat dari atas kutub utara');
      label(layer, 'ss-strong', 218, 17, polar ? `Siang: ${h} jam (${polar})` : `Siang: ${h} jam ${m} menit`);
      label(layer, 'ss-text', 218, 33, `Matahari tengah hari: ${alt}°`, 'start', COLORS.place);
      label(layer, 'ss-muted', 218, 48, `Penampang Bumi, lintang ${latitudeName(latitude)}`);
      drawOrbit(day);
      drawGlobe(latitude, declination, altitude);
      label(layer, 'ss-text', 8, 261, seasonText(declination));
      label(layer, 'ss-muted', 8, 277, 'Merah: sumbu Bumi (panah ke kutub utara). Hijau: tempatmu dan garis ufuknya.');
      label(layer, 'ss-muted', 8, 292, 'Kuning: sinar Matahari dan bagian siang di lintangmu. Tidak menurut skala.');

      readout = {
        formulaHtml:
          `Tinggi Matahari = 90° − |φ − δ| = 90° − |${phi} − (${delta})| = <b>${alt}°</b>` +
          (polar
            ? `<br>Panjang siang = <b>${h} jam</b> (${polar}, Matahari ${length > 0 ? 'tidak terbenam' : 'tidak terbit'})`
            : `<br>Panjang siang = <b>${h} jam ${m} menit</b> (${fixed(length, 2)} jam)`),
        items: [
          { label: 'Tanggal', value: dateText },
          { label: 'Lintang tempat (φ)', value: fixed(latitude, 0), unit: '°' },
          { label: 'Deklinasi Matahari (δ)', value: signed(declination, 2), unit: '°' },
          { label: 'Tinggi Matahari saat tengah hari', value: alt, unit: '°' },
          { label: 'Panjang siang', value: fixed(length, 2), unit: 'jam' },
        ],
        note:
          (polar === 'siang polar' ? 'Siang polar: Matahari tidak terbenam sepanjang hari itu. ' : '') +
          (polar === 'malam polar'
            ? 'Malam polar: Matahari tidak terbit sepanjang hari itu. Bila tingginya negatif, Matahari berada di bawah ufuk. '
            : '') +
          'Penampang melalui kedua kutub dan arah Matahari, jadi sumbu di sana tampak miring sebesar δ. Kemiringan sumbu yang sebenarnya tetap 23,44°. ' +
          // the series peaks slightly above the tilt; explain it on the days when the screen shows more than 23.44
          (declination >= AXIAL_TILT + 0.005
            ? 'Karena rumusnya pendekatan, δ pada 21 sampai 23 Juni terbaca 23,45° sampai 23,46°, sedikit di atas kemiringan sumbu 23,44°. '
            : '') +
          'Panjang siang dihitung untuk pusat Matahari tanpa pembelokan cahaya oleh udara. ' +
          ROUNDING_NOTE,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
