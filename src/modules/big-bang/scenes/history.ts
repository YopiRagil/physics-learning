// Dasar level: a window of fixed size in the growing universe, from the first nuclei to the galaxies, with the stretching light.
import { ageAt, CLEAR, peakWavelength, scaleAt, temperatureAt, T0, YEAR } from '../../../core/physics/big-bang';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { band, clamp, COLORS, frame, glow, logAxes, noise, stage } from './view';

interface Values {
  stage: string;
  watch: string;
}

const NOW = ageAt(T0);
const AGES: Record<string, number> = { nuclei: 180, fog: 1e5 * YEAR, atoms: 3.7e5 * YEAR, stars: 3e8 * YEAR, now: NOW };
const START = 60; // s after the beginning
/** Play time (s) and age (s): slow while something happens, fast in between. */
const PACE: [number, number][] = [[0, START], [2.5, 400], [5, 5e4 * YEAR], [8, 1e6 * YEAR], [9, 1.5e8 * YEAR], [12, NOW]];
/** Reads the table forwards (play time to age) or backwards; ages are interpolated on a log scale. */
function ageAfter(time: number): number {
  const k = Math.max(1, PACE.findIndex(([t]) => t >= time));
  const [[t0, a0], [t1, a1]] = [PACE[k - 1], PACE[k]];
  return a0 * (a1 / a0) ** ((time - t0) / (t1 - t0));
}
function timeOf(age: number): number {
  const k = Math.max(1, PACE.findIndex(([, a]) => a >= age));
  const [[t0, a0], [t1, a1]] = [PACE[k - 1], PACE[k]];
  return t0 + ((t1 - t0) * Math.log(age / a0)) / Math.log(a1 / a0);
}
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HALF = 56;
const FIRST = Math.log(scaleAt(START));

function ageText(age: number): string {
  if (age < 3600) return age < 120 ? `${formatNumber(age, 0)} detik` : `${formatNumber(age / 60, 0)} menit`;
  const years = age / YEAR;
  if (years < 1) return `${formatNumber(age / 86400, age < 864000 ? 1 : 0)} hari`;
  if (years < 1e3) return `${formatNumber(years, 0)} tahun`;
  if (years < 1e6) return `${formatNumber(years / 1e3, 0)} ribu tahun`;
  if (years < 1e9) return `${formatNumber(years / 1e6, 0)} juta tahun`;
  return `${formatNumber(years / 1e9, 1)} miliar tahun`;
}
export function heat(kelvin: number): string {
  if (kelvin >= 1e9) return `${formatNumber(kelvin / 1e9, 1)} miliar K`;
  if (kelvin >= 1e6) return `${formatNumber(kelvin / 1e6, 0)} juta K`;
  return `${formatNumber(kelvin >= 1000 ? Number(kelvin.toPrecision(3)) : kelvin, kelvin < 10 ? 2 : 0)} K`;
}
export function waveText(metres: number): string {
  if (metres < 1e-9) return `${formatNumber(metres * 1e12, 1)} pm`;
  if (metres < 1e-6) return `${formatNumber(metres * 1e9, 0)} nm`;
  if (metres < 1e-3) return `${formatNumber(metres * 1e6, metres < 1e-5 ? 2 : 0)} µm`;
  return `${formatNumber(metres * 1e3, 2)} mm`;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 132, scale: 1, yaw: 0.42, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Sepotong ruang yang makin renggang, berisi inti, atom, bintang, lalu galaksi, serta grafik suhu terhadap usia', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { stage: 'now', watch: 'a' };
  let played: number | null = null;
  const length = () => timeOf(AGES[v.stage]);

  const galaxy = (p: Vec3, seed: number, color: string, opacity: number) => {
    const tilt = noise(seed) * 3;
    const lean = noise(seed + 5) * 1.2 - 0.6;
    for (const turn of [0, Math.PI]) {
      const arm = Array.from({ length: 9 }, (_, i): Vec3 => {
        const r = 1.5 + i * 1.1;
        const a = turn + tilt + i * 0.42;
        return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a) * lean, p[2] + r * Math.sin(a)];
      });
      view.line(arm, color, 2.2, { opacity });
    }
    view.ball(p, 2.8, '#fef3c7', { opacity });
  };

  const draw = (): Readout => {
    const full = length();
    const time = played ?? 0;
    const age = played === null || played >= full ? AGES[v.stage] : ageAfter(time);
    const a = scaleAt(age);
    const kelvin = temperatureAt(age);
    const lambda = peakWavelength(kelvin);
    const colour = band(lambda);
    const years = age / YEAR;

    kit.clear();
    // spacing on a compressed scale: the true growth is hundreds of millions of times
    const gap = 27 + 19 * clamp((Math.log(a) - FIRST) / -FIRST);
    const fused = clamp((Math.log10(age) - 2) / 0.25); // nuclei come together in the first minutes
    const bound = kelvin <= CLEAR ? 1 : 0;
    const small = 1 - clamp((Math.log10(Math.max(1, years)) - 7) / 1); // the atoms fade before the first stars
    const stars = clamp((Math.log10(Math.max(1, years)) - 8.3) / 0.15);
    const galaxies = clamp((Math.log10(Math.max(1, years)) - 9) / 0.4);
    const place = (i: number, j: number, k: number): Vec3 => {
      const seed = i * 49 + j * 7 + k + 200;
      return [(i + 0.5 * (noise(seed) - 0.5)) * gap, (j + 0.5 * (noise(seed + 300) - 0.5)) * gap, (k + 0.5 * (noise(seed + 600) - 0.5)) * gap];
    };
    const home = v.watch === 'a' ? place(0, 0, 0) : place(1, 0, 0);
    frame(view, HALF);
    for (let i = -2; i <= 3; i += 1) {
      for (let j = -2; j <= 2; j += 1) {
        for (let k = -2; k <= 2; k += 1) {
          const q = place(i, j, k);
          const p: Vec3 = [q[0] - home[0], q[1] - home[1], q[2] - home[2]];
          const far = Math.max(...p.map(Math.abs));
          if (far > HALF) continue;
          const seed = i * 49 + j * 7 + k + 200;
          const edge = clamp((HALF - far) / 5);
          const marked = i === 0 && j === 0 && k === 0 ? 'A' : i === 1 && j === 0 && k === 0 ? 'B' : '';
          const helium = !marked && seed % 6 === 0;
          if (small > 0) {
            const show = small * edge;
            if (helium) {
              const apart = 2.2 + 8 * (1 - fused);
              [[1, 1, 1], [-1, -1, 1], [1, -1, -1], [-1, 1, -1]].forEach(([x, y, z], n) => view.ball([p[0] + x * apart, p[1] + y * apart, p[2] + z * apart], 2.6, n < 2 ? COLORS.neutron : COLORS.proton, { opacity: show }));
            } else view.ball(p, 3, COLORS.proton, { opacity: show });
            for (let e = 0; e < (helium ? 2 : 1); e += 1) {
              const angle = time * (bound ? 5 : 2.2) * (noise(seed + e) > 0.5 ? 1 : -1) + seed + e * Math.PI;
              const r = bound ? 7.5 : 11 + 5 * Math.sin(time * 1.7 + seed);
              const at: Vec3 = [p[0] + r * Math.cos(angle), p[1] + r * Math.sin(angle * (bound ? 1 : 1.3)) * 0.8, p[2] + r * Math.sin(angle)];
              if (Math.max(...at.map(Math.abs)) < HALF) view.ball(at, 1.7, COLORS.electron, { opacity: show });
            }
          }
          if (stars > 0 && galaxies < 1 && seed % 3 !== 1) {
            const glowing = stars * (1 - galaxies) * edge;
            view.ball(p, 6.5, '#facc15', { opacity: 0.3 * glowing, bias: -1 });
            view.ball(p, 3.6, COLORS.star, { opacity: glowing });
          }
          if (galaxies > 0) galaxy(p, seed, marked === 'A' ? '#4ade80' : marked === 'B' ? '#38bdf8' : '#c4b5fd', galaxies * edge);
          if (marked) view.label(p, 'k-strong', marked, { dx: 11, dy: -7, fill: marked === 'A' ? '#4ade80' : '#38bdf8' });
        }
      }
    }
    const fog = 0.42 * clamp((kelvin - CLEAR) / 400);
    if (fog > 0) view.box([0, 0, 0], [2 * HALF, 2 * HALF, 2 * HALF], glow(kelvin), { opacity: fog, bias: 400 });
    view.paint(kit.layer);

    // the same light at every age, drawn on a compressed scale
    const wave = 4 + 56 * clamp((Math.log(a) - FIRST) / -FIRST);
    const drift = time * 30;
    const points = Array.from({ length: 237 }, (_, i) => `${14 + i} ${(240 - 6 * Math.sin((2 * Math.PI * (i - drift)) / wave)).toFixed(1)}`);
    kit.path(`M ${points.join(' L ')}`, colour.color, 1.8);
    kit.text(14, 226, `${colour.name}, ${waveText(lambda)}`, 'k-text', 'start', colour.color);

    const { X, Y } = logAxes(kit, GRAPH, [Math.log10(START), 18], [0, 10], true, [[180, '3 menit'], [NOW, 'kini']], [[1e9, '10⁹'], [CLEAR, '3.000'], [1, '1']], 'usia (skala log)', 'suhu (K)');
    const curve = Array.from({ length: 81 }, (_, i) => {
      const t = START * (NOW / START) ** (i / 80);
      return `${X(t).toFixed(1)} ${Y(temperatureAt(t)).toFixed(1)}`;
    });
    kit.line(GRAPH.x, Y(CLEAR), X(ageAt(CLEAR)), Y(CLEAR), COLORS.muted, 1, '3 3');
    kit.line(X(ageAt(CLEAR)), Y(CLEAR), X(ageAt(CLEAR)), Y(1), COLORS.muted, 1, '3 3');
    kit.path(`M ${curve.join(' L ')}`, COLORS.curve, 2);
    kit.text(X(ageAt(CLEAR)) + 2, Y(CLEAR) - 16, 'jernih', 'k-text', 'middle', COLORS.good);
    kit.circle(X(age), Y(kelvin), 4.5, '#ffffff', '#0f172a');

    const status: [string, string] =
      age < 100 ? ['Proton dan neutron masih terpisah', COLORS.warn]
      : age < 178 ? ['Proton dan neutron mulai menyatu', COLORS.warn]
      : years < 1 ? ['Inti helium sudah ada, atom belum bisa bertahan', COLORS.warn]
      : kelvin > CLEAR ? ['Elektron bebas membelokkan cahaya: langit berkabut', COLORS.warn]
      : years < 1e6 ? ['Atom terbentuk, cahaya bebas lewat: langit jernih', COLORS.good]
      : years < 2e8 ? ['Zaman gelap: belum ada bintang', COLORS.warn]
      : years < 1.2e9 ? ['Bintang dan galaksi pertama menyala', COLORS.good]
      : ['Cahaya purba itu terus meregang di antara galaksi', COLORS.good];
    kit.text(12, 18, `Usia ${ageText(age)}`, 'k-strong');
    kit.text(388, 18, heat(kelvin), 'k-strong', 'end', COLORS.curve);
    kit.text(12, 34, `wilayah ${v.watch.toUpperCase()} ditahan di tengah`, 'k-text');
    kit.text(200, 272, status[0], 'k-strong', 'middle', status[1]);
    kit.text(200, 288, 'Kotak: jendela tetap. Ukuran isi dan jarak sangat diringkas.', 'k-muted', 'middle');
    const grown = 1 / a;
    return {
      formulaHtml: `Usia <b>${ageText(age)}</b>, suhu cahaya latar <b>${heat(kelvin)}</b>`,
      items: [
        { label: 'Jarak sekarang dibanding saat itu', value: grown >= 1e6 ? `${formatNumber(grown / 1e6, 0)} juta` : formatNumber(Number(grown.toPrecision(3)), 1), unit: 'kali' },
        { label: 'Panjang gelombang terkuat', value: waveText(lambda) },
        { label: 'Jenis cahaya latar', value: colour.name },
      ],
      note: 'Usia bintang pertama hanya perkiraan. Suhu dihitung dengan model kosmologi baku; pada menit-menit awal hasilnya sedikit kasar.',
      done: played !== null && played >= full,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const full = length();
      if (played === null || played >= full) played = 0;
      played = Math.min(full, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
