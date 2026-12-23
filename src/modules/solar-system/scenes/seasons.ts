// Dasar level, drawn in 3D: Earth on its orbit seen from the north side (the axis keeps its direction all year), next to a globe seen
// at right angles to the plane through the poles and the noon point of the chosen latitude, with parallel sunrays and the noon altitude
// angle. In that plane the axis leans by the declination, not by the full tilt. Both pictures turn together. Numbers come from core/physics/solar-system.ts. Static scene.
import { AXIAL_TILT, dateOfDay, dayLength, noonAltitude, solarDeclination } from '../../../core/physics/solar-system';
import { arc, around, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { createView3d, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { lineAround, litBall, parallel, surfaceLine } from '../../../core/globe3d';
import { COLORS, ROUNDING_NOTE, fixed, hoursMinutes, label, mountSvg, signed } from './view';

export interface SeasonsValues {
  /** Day of the year, 1..365. */
  day: number;
  /** Latitude, degrees, north positive. */
  latitude: number;
}

const DEG = Math.PI / 180;
const ORIGIN: Vec3 = [0, 0, 0];
const ORBIT_R = 60;
const EARTH_R = 10;
const GLOBE_R = 58;
const TO_SUN: Vec3 = [-1, 0, 0]; // from the globe
const RAY_START = -92;
/** The axis on the orbit: it leans by the full tilt toward +x, where the Sun is on the June solstice. */
const AXIS: Vec3 = [Math.sin(AXIAL_TILT * DEG), Math.cos(AXIAL_TILT * DEG), 0];
/** Marked dates: June solstice, September equinox, December solstice, March equinox. */
const JUNE = 172;
const MARKS = [
  { day: JUNE, text: ['21', 'Juni'], dx: -24, dy: -2 },
  { day: 266, text: ['23 September'], dx: 0, dy: 26 },
  { day: 355, text: ['21', 'Desember'], dx: 36, dy: -2 },
  { day: 80, text: ['21 Maret'], dx: 0, dy: -18 },
];

/** Earth's place on the orbit (counterclockwise, June solstice on the left, where the axis leans toward the Sun). */
const orbitPoint = (day: number): Vec3 => around(ORIGIN, ORBIT_R, Math.PI + (2 * Math.PI * (day - JUNE)) / 365, 'level');

/** Point `along` a direction from `p`. */
const move = (p: Vec3, d: Vec3, along: number): Vec3 => [p[0] + d[0] * along, p[1] + d[1] * along, p[2] + d[2] * along];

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
    'Orbit Bumi mengelilingi Matahari dengan arah sumbu yang tetap, dan bola Bumi dari samping dengan sinar Matahari sejajar serta sudut tinggi Matahari saat tengah hari',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown = { day: JUNE, latitude: 0, declination: 0, altitude: 0 };

  const camera: Camera = { cx: 96, cy: 146, scale: 1, yaw: 0, pitch: 0.8 };
  const globeCamera: Camera = { cx: 312, cy: 154, scale: 1, yaw: 0, pitch: 0 };
  const globeView = createView3d(globeCamera, (target, cls, x, y, content, anchor, fill) => label(target, cls, x, y, content, anchor, fill));
  const picture = createPicture3d(svg, camera, (view) => {
    drawOrbit(view, shown.day);
    // the globe turns with the orbit but is seen almost from the side
    globeCamera.yaw = camera.yaw + 0.2;
    globeCamera.pitch = camera.pitch - 0.62;
    drawGlobe(globeView, shown.latitude, shown.declination, shown.altitude);
    globeView.paint(picture.layer);
  }, 'ss-halo', { yaw: 0.4, pitch: [0.65, 1.15] });

  function drawOrbit(view: View3d, day: number): void {
    lineAround(view, ORIGIN, arc(ORIGIN, ORBIT_R, 0, 2 * Math.PI, 'level'), '#94a3b8', 1, { dash: '3 3' });
    // direction of motion, between the September and December marks
    view.arrow(orbitPoint(306), orbitPoint(314), '#94a3b8', 1);
    litBall(view, camera, ORIGIN, 12, 'glow', COLORS.sun);
    view.label(ORIGIN, 'ss-muted', 'Matahari', { dy: 25 });
    for (const mark of MARKS) {
      const p = orbitPoint(mark.day);
      view.ball(p, 2.5, '#94a3b8', { bias: -EARTH_R });
      mark.text.forEach((line, i) => view.label(p, 'ss-muted', line, { dx: mark.dx, dy: mark.dy + i * 12 }));
    }
    const e = orbitPoint(day);
    litBall(view, camera, e, EARTH_R, [-e[0] / ORBIT_R, 0, -e[2] / ORBIT_R], COLORS.day, COLORS.night);
    surfaceLine(view, camera, e, EARTH_R, parallel(AXIS, 0), '#0f172a', 0.8);
    view.line([move(e, AXIS, -EARTH_R - 7), move(e, AXIS, -EARTH_R)], COLORS.axis, 2);
    view.arrow(move(e, AXIS, EARTH_R), move(e, AXIS, EARTH_R + 17), COLORS.axis, 2);
  }

  function drawGlobe(view: View3d, latitude: number, declination: number, altitude: number): void {
    /** Point in the plane of the poles and the Sun, at `angle` (degrees) from the Sun direction, positive toward north. */
    const at = (angle: number, radius = GLOBE_R): Vec3 => [-radius * Math.cos(angle * DEG), radius * Math.sin(angle * DEG), 0];
    const axis = at(90 - declination, 1);
    const noon = at(latitude - declination);

    for (const height of [-46, -23, 0, 23, 46]) {
      // the ray that reaches the chosen place is drawn separately
      if (altitude > 0 && Math.abs(height - noon[1]) < 10) continue;
      view.arrow([RAY_START, height, 0], [-Math.sqrt(GLOBE_R ** 2 - height ** 2) - 2, height, 0], COLORS.sun, 1);
    }
    litBall(view, globeCamera, ORIGIN, GLOBE_R, TO_SUN, COLORS.day, COLORS.night);
    // meridians, equator and the circle of latitude (its lit part is yellow)
    for (let i = 0; i < 6; i += 1) surfaceLine(view, globeCamera, ORIGIN, GLOBE_R, parallel(parallel(axis, 0)[i * 4], 0, axis), '#0f172a', 0.5, { opacity: 0.35 });
    surfaceLine(view, globeCamera, ORIGIN, GLOBE_R, parallel(axis, 0), '#0f172a', 1.3, { far: true });
    const half = Math.acos(Math.min(1, Math.max(-1, -Math.tan(latitude * DEG) * Math.tan(declination * DEG)))); // half of the daylight arc
    const circle = (from: number, to: number, color: string) =>
      to - from > 1e-3 && surfaceLine(view, globeCamera, ORIGIN, GLOBE_R + 0.5, parallel(axis, latitude * DEG, TO_SUN, from, to), color, 2.5, { far: true, bias: 1 });
    circle(half, 2 * Math.PI - half, '#94a3b8');
    circle(-half, half, COLORS.sun);

    for (const [end, name] of [[1, 'U'], [-1, 'S']] as const) {
      view.line([move(ORIGIN, axis, end * GLOBE_R), move(ORIGIN, axis, end * (GLOBE_R + 12))], COLORS.axis, 2.5);
      view.label(move(ORIGIN, axis, end * (GLOBE_R + 19)), 'ss-text', name, { dy: 4, fill: COLORS.axis });
    }

    // horizon plane at the noon point, and the angle between it and the incoming ray
    const up = latitude >= declination ? 1 : -1;
    const h = altitude * DEG;
    // unit vector along the horizon on the side of the Sun
    const horizon: Vec3 = [-Math.cos(h), up * Math.sin(h), 0];
    const [front, back] = [move(noon, horizon, 30), move(noon, horizon, -24)];
    const shift = (p: Vec3, z: number): Vec3 => [p[0], p[1], z];
    view.face([shift(front, -16), shift(back, -16), shift(back, 16), shift(front, 16)], COLORS.place, { opacity: 0.35, bias: 60 });
    view.line([front, back], COLORS.place, 1.5, { bias: 62 });
    if (altitude > 0) {
      view.arrow([RAY_START, noon[1], 0], [noon[0] - 3, noon[1], 0], COLORS.sun, 2, { bias: 62 });
      const angle = Array.from({ length: 17 }, (_, i): Vec3 => [noon[0] - 17 * Math.cos((h * i) / 16), noon[1] + up * 17 * Math.sin((h * i) / 16), 0]);
      view.line(angle, COLORS.place, 1.5, { bias: 63 });
    }
    view.ball(noon, 4, COLORS.place, { bias: 64 });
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
      label(layer, 'ss-muted', 8, 33, 'Orbit dilihat miring dari sisi utara');
      label(layer, 'ss-strong', 218, 17, polar ? `Siang: ${h} jam (${polar})` : `Siang: ${h} jam ${m} menit`);
      label(layer, 'ss-text', 218, 33, `Matahari tengah hari: ${alt}°`, 'start', COLORS.place);
      label(layer, 'ss-muted', 218, 48, `Bumi, lintang ${latitudeName(latitude)}`);
      shown = { day, latitude, declination, altitude };
      picture.redraw();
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
          'Gambar Bumi memperlihatkan kedua kutub dan arah Matahari sekaligus, jadi sumbu di sana tampak miring sebesar δ. Kemiringan sumbu yang sebenarnya tetap 23,44°. ' +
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
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
