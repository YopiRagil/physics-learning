// Lanjut level: the Sun's and the Moon's disks on the sky at new moon, both on one arcminute scale, for the most favourable place on
// Earth; next to a side view of the Moon's orbit crossing the ecliptic at the node, drawn with equal scales so the 5.1 degree tilt is
// true. Numbers come from core/physics/solar-system.ts. Static scene.
import { MOON_DISTANCE, newMoonOffset, solarEclipse, type EclipseKind, type MoonDistanceKey } from '../../../core/physics/solar-system';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, disk, fixed, label, line, mountSvg, px } from './view';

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
const SIDE = { scale: 8, x: 212, y: 222 };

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
    'Piringan Matahari dan piringan Bulan di langit dengan skala sudut yang sama, dan gambar samping orbit Bulan yang miring terhadap ekliptika',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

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
      disk(layer, SUN.x, SUN.y, r.sunRadius * SCALE, COLORS.sun);
      disk(layer, SUN.x, moonY, r.moonRadius * SCALE, COLORS.moonDark, r.kind === 'annular' ? {} : { stroke: '#94a3b8', 'stroke-width': 1 });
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

      // ---- side view of the tilted orbit (equal scales, so the tilt is true)
      label(layer, 'ss-muted', 204, 150, 'Orbit Bulan dari samping');
      const sideX = (deg: number) => SIDE.x + deg * SIDE.scale;
      const sideY = (deg: number) => SIDE.y - (newMoonOffset(deg) / 60) * SIDE.scale;
      line(layer, sideX(-1), SIDE.y, sideX(22), SIDE.y, 'ss-dim');
      const points = Array.from({ length: 24 }, (_, i) => `${px(sideX(i - 1))},${px(sideY(i - 1))}`).join(' ');
      layer.append(svgEl('polyline', { points, fill: 'none', stroke: COLORS.orbit, 'stroke-width': 1.5 }));
      disk(layer, sideX(0), SIDE.y, 3, COLORS.axis);
      label(layer, 'ss-muted', sideX(0) - 8, SIDE.y - 10, 'simpul', 'start', COLORS.axis);
      label(layer, 'ss-muted', sideX(22), SIDE.y + 16, 'ekliptika', 'end');
      label(layer, 'ss-muted', sideX(22), sideY(22) - 8, 'orbit Bulan, miring 5,1°', 'end', COLORS.orbit);
      disk(layer, sideX(u), SIDE.y, (r.sunRadius / 60) * SIDE.scale, COLORS.sun);
      disk(layer, sideX(u), sideY(u), (r.moonRadius / 60) * SIDE.scale, COLORS.moonLit);
      // u as a dimension line below the ecliptic, from the node to the Moon
      const uy = SIDE.y + 23;
      line(layer, sideX(0), uy, sideX(u), uy, 'ss-dim');
      for (const x of [sideX(0), sideX(u)]) line(layer, x, uy - 3, x, uy + 3, 'ss-dim');
      label(layer, 'ss-text', Math.max((sideX(0) + sideX(u)) / 2, sideX(0) + 20), uy + 15, `u = ${uText}°`, 'middle');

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
