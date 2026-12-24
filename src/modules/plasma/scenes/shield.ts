// Lanjut level: a charge that the electrons cover up (Debye screening), and charges winding around field lines, with the
// pressure of the plasma set against that of the magnetic field.
import { beta, covered, debyeLength, debyeNumber, EV_KELVIN, gyroRadius, magneticPressure, plasmaPressure, protonRadius, screening } from '../../../core/physics/plasma';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, bounce, COLORS, compact, fraction, lengthText, scattered, stage, tenTo } from './view';

interface Values {
  mode: 'debye' | 'magnet';
  density: number; // power of ten, 1/m3
  heat: number; // power of ten, eV
  field: number; // power of ten, T
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const UNIT = 26; // drawn Debye length
const REACH = 3; // Debye lengths from the centre to the edge of the drawn ball

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 130, cy: 146, scale: 1, yaw: 0.4, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Muatan yang diselubungi elektron, atau partikel yang melilit garis medan magnet, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.08, 0.9] });
  let v: Values = { mode: 'debye', density: 16, heat: 0, field: 0 };
  let time: number | null = null;

  const debye = (n: number, ev: number) => {
    const inside = debyeNumber(n, ev);
    const t = time ?? 99;
    // the cover forms within about one plasma oscillation
    const grown = 1 - Math.exp(-t * 0.9) * Math.cos(3 * t);
    const count = Math.round(Math.max(3, Math.min(130, 45 * Math.log10(Math.max(1, inside)) + 4)));
    for (let k = 0; k < count; k += 1) {
      const [a, b, c] = scattered(k + 1);
      const r = REACH * Math.cbrt(a);
      const shift = Math.min(r * 0.75, (3 * grown * covered(r)) / r ** 2);
      const [cos, turn] = [2 * b - 1, 2 * Math.PI * c];
      const sin = Math.sqrt(1 - cos ** 2);
      const d = (r - shift) * UNIT;
      const jog = (i: number) => (time === null ? 0 : 3 * Math.sin(time * (2 + (k % 5) * 0.4) + k * (i + 1.7)));
      view.ball([d * sin * Math.cos(turn) + jog(0), d * cos + jog(1), d * sin * Math.sin(turn) + jog(2)], 2.4, COLORS.electron);
    }
    view.ball([0, 0, 0], 8, COLORS.ion, { bias: 8 });
    const ring = (f: (a: number) => Vec3) => view.line(Array.from({ length: 41 }, (_, i) => f((i * Math.PI) / 20)), COLORS.field, 1.2, { dash: '4 3', bias: 5 });
    ring((a) => [UNIT * Math.cos(a), 0, UNIT * Math.sin(a)]);
    ring((a) => [UNIT * Math.cos(a), UNIT * Math.sin(a), 0]);
    ring((a) => [0, UNIT * Math.cos(a), UNIT * Math.sin(a)]);
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 4, 4, 'jarak (panjang Debye)', 'potensial');
    const curve = (f: (r: number) => number) => `M ${Array.from({ length: 76 }, (_, i) => 0.25 + (i * 3.75) / 75).filter((r) => f(r) <= 4).map((r) => `${X(r).toFixed(1)} ${Y(f(r)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve((r) => 1 / r), '#64748b', 1.6);
    kit.path(curve((r) => screening(r) / r), COLORS.plasma, 2.4);
    kit.text(326, 240, 'abu-abu: tanpa plasma', 'k-muted', 'middle');
    kit.text(326, 254, 'ungu: di dalam plasma', 'k-muted', 'middle', COLORS.plasma);
    kit.text(12, 18, `Panjang Debye ${lengthText(debyeLength(n, ev))}`, 'k-strong');
    kit.text(388, 18, `${compact(inside)} elektron dalam bola`, 'k-strong', 'end', inside >= 10 ? COLORS.good : COLORS.warn);
    const status = inside < 1 ? 'Kurang dari satu elektron di dalam bola: rumusnya gagal'
      : inside < 10 ? 'Terlalu sedikit elektron: selubungnya tidak rapi'
      : time !== null && time < 1.5 ? 'Elektron tertarik dan mulai menyelubungi muatan'
      : 'Muatan terselubung: dari jauh hampir tidak terasa';
    kit.text(200, 272, status, 'k-strong', 'middle', inside < 10 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Lingkaran kuning: satu panjang Debye. Penumpukan elektron dilebihkan.', 'k-muted', 'middle');
    return inside;
  };

  const magnet = (n: number, ev: number, b: number) => {
    const ratio = beta(n, ev, b);
    const t = time ?? 0;
    const push = (ratio / (1 + ratio)) * 26 * (time === null ? 1 : 1 - Math.exp(-t * 1.2));
    const homes: [number, number][] = [[-26, -14], [-26, 14], [0, -14], [0, 14], [26, -14], [26, 14]];
    // field lines bulge outward where the plasma presses on them
    const along = (x: number, [y, z]: [number, number]): Vec3 => {
      const bulge = push * Math.exp(-((x / 45) ** 2));
      const r = Math.hypot(y, z);
      return [x, y + (bulge * y) / r, z + (bulge * z) / r];
    };
    view.ball([0, 0, 0], 24, COLORS.plasma, { opacity: 0.1 + 0.22 * (ratio / (1 + ratio)), bias: -200 });
    homes.forEach((home, i) => {
      view.line(Array.from({ length: 31 }, (_, k) => along(-105 + 7 * k, home)), COLORS.field, 1.4, { opacity: 0.8 });
      const run = (sign: 1 | -1, start: number) => {
        const [r, turns, speed] = sign < 0 ? [3.5, 15, 0.1] : [9, 5, 0.03];
        const x = 98 * bounce(start + t * speed);
        const trail: Vec3[] = [];
        // the turning angle follows time, the place follows the line
        for (let k = 0; k <= 26; k += 1) {
          const back = t - (k * (sign < 0 ? 0.045 : 0.13));
          const px = 98 * bounce(start + back * speed);
          const [, py, pz] = along(px, home);
          const angle = back * turns * 0.9 + i;
          trail.push([px, py + r * Math.cos(angle), pz - sign * r * Math.sin(angle)]);
        }
        const color = sign < 0 ? COLORS.electron : COLORS.ion;
        view.line(trail, color, 1, { opacity: 0.6, bias: 10 });
        view.ball([x, trail[0][1], trail[0][2]], sign < 0 ? 2.6 : 4, color, { bias: 15 });
      };
      run(-1, fraction(0.13 + i * 0.37));
      if (i % 2 === 0) run(1, fraction(0.3 + i * 0.21));
    });
    view.arrow([84, 0, 0], [112, 0, 0], COLORS.field, 3, { bias: 30 });
    view.label([112, 0, 0], 'k-strong', 'B', { dx: 8, dy: 4, fill: COLORS.field });
    view.paint(kit.layer);

    // logarithmic pressures against the logarithm of the field
    const { x, y, width, height } = GRAPH;
    const X = (p: number) => x + ((p + 8) / 9) * width;
    const Y = (p: number) => y + height * (1 - (p + 14) / 22);
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'tekanan (Pa)', 'k-muted');
    for (const p of [-10, 0, 8]) kit.text(x - 4, Y(p) + 3.5, tenTo(p), 'k-muted', 'end');
    for (const p of [-7, -4, -1]) kit.text(X(p), y + height + 14, tenTo(p), 'k-muted', 'middle');
    kit.text(x + width / 2, y + height + 28, 'medan B (T)', 'k-muted', 'middle');
    const [gas, wall] = [Math.log10(plasmaPressure(n, ev)), Math.log10(magneticPressure(b))];
    kit.line(X(-8), Y(Math.log10(magneticPressure(1e-8))), X(1), Y(Math.log10(magneticPressure(10))), COLORS.field, 2);
    kit.line(X(-8), Y(gas), X(1), Y(gas), COLORS.plasma, 2);
    kit.circle(X(v.field), Y(wall), 4, COLORS.field, '#0f172a');
    kit.circle(X(v.field), Y(gas), 4, COLORS.plasma, '#0f172a');
    kit.text(326, 240, 'kuning: medan magnet', 'k-muted', 'middle', COLORS.field);
    kit.text(326, 254, 'ungu: plasma', 'k-muted', 'middle', COLORS.plasma);
    kit.text(12, 18, `β = ${compact(ratio)}`, 'k-strong');
    kit.text(388, 18, `jari-jari elektron ${lengthText(gyroRadius(ev, b))}`, 'k-strong', 'end', COLORS.electron);
    const status = ratio < 0.1 ? 'Medan jauh lebih kuat: plasma mengikuti garis medan' : ratio <= 10 ? 'Kedua tekanan sebanding: garis medan ikut terdorong' : 'Plasma jauh lebih kuat: garis medan ikut terseret';
    kit.text(200, 272, status, 'k-strong', 'middle', ratio < 0.1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: elektron. Merah: proton. Putaran dan lengkungan garis tidak sesuai skala.', 'k-muted', 'middle');
    return ratio;
  };

  const draw = (): Readout => {
    const [n, ev, b] = [10 ** v.density, 10 ** v.heat, 10 ** v.field];
    kit.clear();
    const screened = v.mode === 'debye';
    const value = screened ? debye(n, ev) : magnet(n, ev, b);
    kit.text(12, 34, `n = ${tenTo(v.density)} per m³, kT = ${formatNumber(ev, 1)} eV${screened ? '' : `, B = ${compact(b)} T`}`, 'k-text');
    return {
      formulaHtml: screened
        ? `λ<sub>D</sub> = √(ε<sub>0</sub> kT / n e²) = <b>${lengthText(debyeLength(n, ev))}</b>, N<sub>D</sub> = 4/3 π n λ<sub>D</sub>³ = <b>${compact(value)}</b>`
        : `β = 2 n kT / (B² / 2μ<sub>0</sub>) = <b>${compact(value)}</b>`,
      items: [
        { label: 'Suhu', value: ev * EV_KELVIN >= 1e5 ? formatSci(ev * EV_KELVIN, 2) : formatNumber(ev * EV_KELVIN, 0), unit: 'K' },
        ...(screened ? [] : [
          { label: 'Jari-jari putar proton', value: lengthText(protonRadius(ev, b)) },
          { label: 'Tekanan plasma', value: compact(plasmaPressure(n, ev)), unit: 'Pa' },
          { label: 'Tekanan magnet', value: compact(magneticPressure(b)), unit: 'Pa' },
        ]),
      ],
      note: screened
        ? 'Hanya elektron yang dianggap bergerak, dan gangguannya kecil. Bila ion ikut menyelubungi, jaraknya lebih pendek.'
        : 'Elektron dan proton dianggap bersuhu sama, dan laju melintang medannya √(2kT/m). Tumbukan tidak dihitung. Gambar garis medannya hanya gambaran.',
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
