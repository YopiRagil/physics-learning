// Lanjut level: the Sun's and the Moon's disks on the sky at new moon, both on one arcminute scale, for the most favourable place on
// Earth; next to a 3D view of the plane of the Moon's orbit crossing the plane of the ecliptic at the node, drawn with equal scales so
// the 5.1 degree tilt is true. The sky view always faces the learner, because it shows what is seen from Earth; only the planes turn. Numbers come from core/physics/solar-system.ts. Static scene.
import { MOON_DISTANCE, newMoonOffset, solarEclipse, type EclipseKind, type MoonDistanceKey } from '../../../core/physics/solar-system';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { litBall } from '../../../core/globe3d';
import { COLORS, ROUNDING_NOTE, disk, fixed, label, line, mountSvg } from './view';

export interface EclipseValues {
  /** "perigee", "mean" or "apogee". */
  moon: string;
  /** Angle of the Moon from the node of its orbit, degrees. */
  node: number;
}

/** Sky view: px per arcminute and the Sun's centre. */
const SCALE = 2.2;
const SUN = { x: 92, y: 206 };
/** Side view: px per degree and the node. */
const SIDE = { scale: 8, x: 212, y: 216 };
/** Middle of the drawn planes, degrees along the ecliptic, and half of their width, px. */
const SIDE_MIDDLE = 11;
const SIDE_HALF = 34;

const KIND_NAMES: Record<EclipseKind, string> = {
  none: 'Tidak ada gerhana',
  partial: 'Gerhana sebagian',
  annular: 'Gerhana cincin',
  total: 'Gerhana total',
};
const KIND_REASONS: Record<EclipseKind, string> = {
  none: 'Dari tempat terbaik pun, piringan Bulan tidak menyentuh piringan Matahari. ',
  partial: 'Kedua piringan bertumpang tindih, tetapi Bulan hanya menutup sebagian Matahari. ',
  annular: 'Piringan Bulan lebih kecil dan seluruhnya berada di dalam piringan Matahari, jadi tersisa cincin terang. ',
  total: 'Piringan Bulan lebih besar dan menutup seluruh piringan Matahari. ',
};

function moonKeyOf(value: string | number): MoonDistanceKey {
  return value === 'perigee' || value === 'apogee' ? value : 'mean';
}

/** Covered percentage with one decimal; a tiny overlap is not shown as zero. */
function coveredText(fraction: number): string {
  const percent = fraction * 100;
  return percent > 0 && percent < 0.05 ? 'kurang dari 0,1' : fixed(percent, 1);
}

export function createScene(host: HTMLElement): Scene<EclipseValues> {
  const { root, svg } = mountSvg(
    host,
    'Piringan Matahari dan piringan Bulan di langit dengan skala sudut yang sama, dan bidang orbit Bulan yang miring terhadap ekliptika',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  // the sky, seen from Earth: 1 px is 1 / SCALE arcminute, the Moon is nearer than the Sun
  const skyCamera: Camera = { cx: SUN.x, cy: SUN.y, scale: 1, yaw: 0, pitch: 0 };
  const skyView = createView3d(skyCamera, (target, cls, x, y, content, anchor, fill) => label(target, cls, x, y, content, anchor, fill));

  // the two planes: x along the ecliptic, y the distance from it, both SIDE.scale px per degree
  let shown = { node: 0, sunRadius: 0, moonRadius: 0 };
  const camera: Camera = { cx: SIDE.x + SIDE_MIDDLE * SIDE.scale, cy: SIDE.y, scale: 1, yaw: 0, pitch: 0.16 };
  const picture = createPicture3d(svg, camera, (view) => {
    const x = (deg: number) => (deg - SIDE_MIDDLE) * SIDE.scale;
    const y = (deg: number) => (newMoonOffset(deg) / 60) * SIDE.scale;
    const { node, sunRadius, moonRadius } = shown;
    // each plane is cut at the node line, so the parts are painted in the right order from every side
    for (const [from, to] of [[-1, 0], [0, 22]]) {
      for (const [z0, z1] of [[-SIDE_HALF, 0], [0, SIDE_HALF]]) {
        view.face([[x(from), 0, z0], [x(to), 0, z0], [x(to), 0, z1], [x(from), 0, z1]], '#64748b', { opacity: 0.4, bias: BEHIND });
        view.face([[x(from), y(from), z0], [x(to), y(to), z0], [x(to), y(to), z1], [x(from), y(from), z1]], COLORS.orbit, { opacity: 0.4, bias: BEHIND / 2 });
      }
    }
    view.line([[x(0), 0, -SIDE_HALF], [x(0), 0, SIDE_HALF]], COLORS.axis, 1.5, { dash: '3 3', bias: -100 });
    view.line([[x(-1), 0, 0], [x(22), 0, 0]], '#cbd5e1', 1.2, { bias: -100 });
    view.line(Array.from({ length: 24 }, (_, i): Vec3 => [x(i - 1), y(i - 1), 0]), COLORS.orbit, 1.5, { bias: -99 });
    view.ball([x(0), 0, 0], 3, COLORS.axis, { bias: -50 });
    view.label([x(0), 0, -SIDE_HALF], 'ss-muted', 'simpul', { dx: -8, dy: -10, anchor: 'start', fill: COLORS.axis });
    view.label([x(22), 0, SIDE_HALF], 'ss-muted', 'bidang ekliptika', { dy: 12, anchor: 'end' });
    view.label([x(22), y(22), -SIDE_HALF], 'ss-muted', 'orbit Bulan, miring 5,1°', { dy: -7, anchor: 'end', fill: COLORS.orbit });
    litBall(view, camera, [x(node), 0, 0], (sunRadius / 60) * SIDE.scale, 'glow', COLORS.sun);
    litBall(view, camera, [x(node), y(node), 0], (moonRadius / 60) * SIDE.scale, 'lamp', COLORS.moonLit, undefined, 5);
    // u as a dimension line below the ecliptic, from the node to the Moon
    const low = -22;
    view.line([[x(0), low, 0], [x(node), low, 0]], '#94a3b8', 1.2);
    for (const deg of [0, node]) view.line([[x(deg), low - 3, 0], [x(deg), low + 3, 0]], '#94a3b8', 1.2);
    view.label([x(node / 2), low, 0], 'ss-text', `u = ${fixed(node, 1)}°`, { dy: 15 });
  }, 'ss-halo', { yaw: 0.5, pitch: [0.1, 0.55] });

  return {
    update(values: EclipseValues) {
      const distance = MOON_DISTANCE[moonKeyOf(values.moon)];
      const u = values.node;
      const r = solarEclipse(distance, u);
      const name = KIND_NAMES[r.kind];
      const covered = coveredText(r.covered);
      const uText = fixed(u, 1);
      const offset = fixed(r.offset, 2);
      const parallax = fixed(r.parallax, 2);
      const separation = fixed(r.bestSeparation, 2);

      layer.replaceChildren();

      // ---- sky view
      label(layer, 'ss-strong', 8, 17, name, 'start', COLORS.sun);
      label(layer, 'ss-text', 8, 33, `Matahari tertutup: ${covered} %`);
      label(layer, 'ss-muted', 8, 48, '1′ (menit busur) = 1/60 derajat');
      const moonY = SUN.y - r.bestSeparation * SCALE;
      litBall(skyView, skyCamera, [0, 0, -100], r.sunRadius * SCALE, 'glow', COLORS.sun);
      litBall(skyView, skyCamera, [0, r.bestSeparation * SCALE, 0], r.moonRadius * SCALE, 'lamp', '#475569', '#1e293b');
      skyView.paint(layer);
      if (r.kind !== 'annular') disk(layer, SUN.x, moonY, r.moonRadius * SCALE, 'none', { stroke: '#94a3b8', 'stroke-width': 1 });
      // the hidden edge of the Sun; left out for an annular eclipse, where it would break up the thin bright ring
      if (r.kind === 'partial' || r.kind === 'total') {
        disk(layer, SUN.x, SUN.y, r.sunRadius * SCALE - 0.5, 'none', { stroke: COLORS.sun, 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      }
      disk(layer, SUN.x, SUN.y, 2, COLORS.sun, { stroke: '#0f172a' });
      disk(layer, SUN.x, moonY, 2, COLORS.moonLit, { stroke: '#0f172a' });
      label(layer, 'ss-text', SUN.x + 40, SUN.y + 22, 'Matahari', 'start', COLORS.sun);
      label(layer, 'ss-text', SUN.x - 38, moonY - 14, 'Bulan', 'end');
      line(layer, 10, 236, 10 + 10 * SCALE, 236, 'ss-dim');
      line(layer, 10, 233, 10, 239, 'ss-dim');
      line(layer, 10 + 10 * SCALE, 233, 10 + 10 * SCALE, 239, 'ss-dim');
      label(layer, 'ss-muted', 10, 229, '10′');

      // ---- numbers
      label(layer, 'ss-muted', 204, 17, 'Jari-jari sudut');
      label(layer, 'ss-text', 204, 32, `Matahari ${fixed(r.sunRadius, 2)}′`, 'start', COLORS.sun);
      label(layer, 'ss-text', 298, 32, `Bulan ${fixed(r.moonRadius, 2)}′`);
      label(layer, 'ss-muted', 204, 54, 'Jarak pusat Bulan ke pusat Matahari');
      label(layer, 'ss-text', 204, 69, `dari pusat Bumi: ${offset}′`);
      label(layer, 'ss-text', 204, 84, `dari tempat terbaik: ${separation}′`);
      label(layer, 'ss-muted', 204, 106, 'Pergeseran terbesar (paralaks)');
      label(layer, 'ss-text', 204, 121, `${parallax}′`);

      // ---- the tilted orbit (equal scales, so the tilt is true)
      label(layer, 'ss-muted', 204, 146, 'Bidang orbit Bulan dari samping');
      shown = { node: u, sunRadius: r.sunRadius, moonRadius: r.moonRadius };
      picture.redraw();

      label(layer, 'ss-muted', 8, 277, 'Kiri: Matahari kuning, Bulan abu-abu gelap, dengan skala sudut yang sama.');
      label(layer, 'ss-muted', 8, 292, 'Kanan: Matahari kuning, Bulan putih. Semua sudut digambar dengan satu skala.');

      readout = {
        formulaHtml:
          `Jarak dari pusat Bumi = asin(sin 5,145° × sin ${uText}°) = ${fixed(r.offset / 60, 4)}° = <b>${offset}′</b>` +
          (r.offset > r.parallax
            ? `<br>Jarak dari tempat terbaik = ${offset}′ − ${parallax}′ = <b>${separation}′</b>`
            : `<br>${offset}′ tidak lebih dari paralaks ${parallax}′, jadi jarak dari tempat terbaik = <b>${separation}′</b>`),
        items: [
          { label: 'Jenis gerhana', value: name },
          { label: 'Bagian Matahari yang tertutup', value: covered, unit: '%' },
          { label: 'Jari-jari sudut Matahari', value: fixed(r.sunRadius, 2), unit: '′' },
          { label: 'Jari-jari sudut Bulan', value: fixed(r.moonRadius, 2), unit: '′' },
          { label: 'Jarak Bumi–Bulan', value: fixed(distance, 0), unit: 'km' },
          { label: 'Jarak pusat dilihat dari pusat Bumi', value: offset, unit: '′' },
          { label: 'Paralaks horizontal Bulan', value: parallax, unit: '′' },
          { label: 'Jarak pusat dari tempat terbaik', value: separation, unit: '′' },
        ],
        note:
          KIND_REASONS[r.kind] +
          'Tempat terbaik adalah tempat di Bumi yang melihat pusat kedua piringan paling berdekatan. ' +
          'Ini model sederhana untuk memahami syarat gerhana, bukan untuk meramalkan gerhana. ' +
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
