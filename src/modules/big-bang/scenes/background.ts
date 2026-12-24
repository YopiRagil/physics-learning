// Menengah level: the same photons in a growing piece of space with their spectrum, or a black body fitted to the COBE data.
import { ageAt, brightness, COBE, energyDensity, mismatch, peakWavelength, photonDensity, shape, T0, temperature, YEAR } from '../../../core/physics/big-bang';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { heat, waveText } from './history';
import { axes, band, clamp, COLORS, frame, glow, logAxes, noise, photon, spread, stage, wrap } from './view';

interface Values {
  mode: string;
  z: number;
  guess: number; // K
}

const PLAY = 7;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const CLEAR_Z = 1100;
const SPAN = Math.log(1401);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.42, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Kotak ruang berisi foton yang meregang, atau bola langit yang mengirim cahaya latar ke satelit, serta spektrumnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'past', z: CLEAR_Z, guess: 2.5 };
  let played: number | null = null;

  function past(time: number): Readout {
    // ln(1 + z) falls evenly to today, with a short stay at the end
    const z = (1 + v.z) ** (1 - (played === null ? 0 : clamp(time / (PLAY - 0.8)))) - 1;
    const kelvin = temperature(z);
    const lambda = peakWavelength(kelvin);
    const opaque = z > CLEAR_Z + 1e-6;
    const half = 60 - 38 * (Math.log(1 + z) / SPAN);
    const wave = 24 - 18 * (Math.log(1 + z) / SPAN);
    const colour = band(lambda);

    frame(view, half, '#94a3b8');
    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const dir = spread((i * 5) % count, count);
      const long = Math.min(half * 0.9, wave * 1.6);
      // the middle of the photon wraps around, so that it always lies inside the box
      const head = [0.8192, 0.671, 0.5497].map((part, n) => {
        const room = half - (Math.abs(dir[n]) * long) / 2 - 2;
        return wrap((((i + 0.5) * part) % 1) * 2 * room - room + dir[n] * 34 * time, room) + (dir[n] * long) / 2;
      }) as unknown as Vec3;
      photon(view, head, dir, wave, long, colour.color);
    }
    if (opaque) {
      for (let i = 0; i < 16; i += 1) {
        const p = [0, 1, 2].map((n) => wrap((noise(i * 3 + n + 90) * 2 - 1) * half + 14 * Math.sin(time * 3 + i + n), half)) as unknown as Vec3;
        view.ball(p, 2, COLORS.electron);
      }
      view.box([0, 0, 0], [2 * half, 2 * half, 2 * half], glow(kelvin), { opacity: 0.4, bias: 300 });
    }
    view.paint(kit.layer);

    const { X, Y } = logAxes(kit, GRAPH, [-7, -2], [0, 1.1], false, [[1e-6, '1 µm'], [1e-3, '1 mm']], [], 'panjang gelombang (log)', 'bentuk spektrum');
    kit.rect(X(380e-9), GRAPH.y, X(780e-9) - X(380e-9), GRAPH.height, '#fef3c722');
    const curve = (t: number) => Array.from({ length: 101 }, (_, i) => {
      const l = 10 ** (-7 + (5 * i) / 100);
      return `${X(l).toFixed(1)} ${Y(shape(l, t)).toFixed(1)}`;
    }).join(' L ');
    kit.path(`M ${curve(T0)}`, COLORS.muted, 1.5);
    kit.path(`M ${curve(kelvin)}`, COLORS.curve, 2);
    kit.circle(X(lambda), Y(1), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: sekarang', 'k-muted', 'middle');

    const perCube = photonDensity(kelvin) / 1e6;
    kit.text(12, 18, `z = ${formatNumber(z, z < 10 ? 1 : 0)}, suhu ${heat(kelvin)}`, 'k-strong');
    kit.text(388, 18, `puncak ${waveText(lambda)}`, 'k-strong', 'end', colour.color);
    kit.text(12, 34, z < 0.05 ? `${colour.name}, jarak seperti sekarang` : `${colour.name}, jarak 1/${formatNumber(1 + z, z < 10 ? 1 : 0)} dari sekarang`, 'k-text');
    kit.text(200, 272, opaque ? 'Di atas 3.000 K: elektron bebas membuat ruang buram' : z > 1050 ? 'Sekitar 3.000 K: cahaya mulai bebas lewat' : z < 0.05 ? 'Foton yang sama kini tersebar dan bergelombang panjang' : 'Ruang jernih, cahayanya meregang bersama ruang', 'k-strong', 'middle', opaque ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jumlah foton di kotak tetap. Ukuran kotak diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: `T = T<sub>0</sub> (1 + z) = 2,7255 × ${formatNumber(1 + z, z < 10 ? 1 : 0)} = <b>${heat(kelvin)}</b>`,
      items: [
        { label: 'Foton tiap cm³', value: perCube < 1e5 ? formatNumber(perCube, 0) : formatSci(perCube, 2) },
        { label: 'Energi cahaya latar', value: formatSci(energyDensity(kelvin), 2), unit: 'J/m³' },
        { label: 'Usia alam semesta', value: formatNumber(ageAt(kelvin) / YEAR / 1e6, ageAt(kelvin) / YEAR < 1e8 ? 2 : 0), unit: 'juta tahun' },
      ],
      note: 'Batas jernih sebenarnya tidak setajam ini: perubahannya berlangsung puluhan ribu tahun. Kedua kurva dibuat sama tinggi agar bentuknya bisa dibandingkan.',
      done: played !== null && played >= PLAY,
    };
  }

  function match(time: number): Readout {
    const n = 90;
    const radius = 72;
    for (let i = 0; i < n; i += 1) {
      const d = spread(i, n);
      const behind = view.at([d[0] * radius, d[1] * radius, d[2] * radius]).depth < 0;
      view.ball([d[0] * radius, d[1] * radius, d[2] * radius], 2.4, '#ea7a35', { opacity: behind ? 0.45 : 0.9 });
    }
    // the satellite in the middle
    view.box([0, 0, 0], [9, 9, 9], '#cbd5e1');
    for (const x of [-12, 12]) view.box([x, 0, 0], [12, 1.5, 7], '#2563eb');
    for (let i = 0; i < 10; i += 1) {
      const d = spread(i, 10);
      const s = 1 - ((time / 3 + noise(i)) % 1);
      const from = 12 + s * (radius - 16);
      photon(view, [d[0] * from, d[1] * from, d[2] * from], [-d[0], -d[1], -d[2]], 9, Math.min(16, radius - from), '#fda4af');
    }
    view.label([0, 0, 0], 'k-text', 'satelit', { dy: 20 });
    view.paint(kit.layer);

    const best = Math.max(...COBE.map((p) => brightness(p.ghz, v.guess)), 383);
    const top = [400, 600, 1000].find((x) => x >= best) ?? 1000;
    const { X, Y } = axes(kit, GRAPH, 700, top, 'frekuensi (GHz)', 'kecerahan (MJy/sr)');
    const points = Array.from({ length: 100 }, (_, i) => `${X(7 * (i + 1)).toFixed(1)} ${Y(brightness(7 * (i + 1), v.guess)).toFixed(1)}`);
    kit.path(`M ${X(0)} ${Y(0)} L ${points.join(' L ')}`, COLORS.curve, 2);
    const seen = played === null ? COBE.length : Math.ceil(COBE.length * clamp(time / (PLAY * 0.7)));
    COBE.slice(0, seen).forEach((p) => kit.circle(X(p.ghz), Y(p.value), 2.2, '#ffffff', '#0f172a'));
    kit.text(326, 240, 'putih: data COBE', 'k-muted', 'middle');

    const off = mismatch(v.guess);
    const fits = off < 1;
    kit.text(12, 18, `Suhu tebakan ${formatNumber(v.guess, 3)} K`, 'k-strong');
    kit.text(388, 18, `selisih ${formatNumber(off, off < 1 ? 2 : 0)} MJy/sr`, 'k-strong', 'end', fits ? COLORS.good : COLORS.warn);
    kit.text(12, 34, 'cahaya latar datang dari segala arah', 'k-text');
    kit.text(200, 272, fits ? 'Cocok: langit bersinar seperti benda hitam 2,725 K' : v.guess < 2.725 ? 'Kurvanya terlalu rendah: naikkan suhunya' : 'Kurvanya terlalu tinggi: turunkan suhunya', 'k-strong', 'middle', fits ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Bola: tempat asal cahaya, digambar sangat dekat.', 'k-muted', 'middle');
    return {
      formulaHtml: `B(f, T) dengan T = <b>${formatNumber(v.guess, 3)} K</b>, selisih rata-rata <b>${formatNumber(off, off < 1 ? 2 : 1)} MJy/sr</b>`,
      items: [
        { label: 'Selisih dibanding puncak data', value: formatNumber((off / 383.478) * 100, off < 1 ? 2 : 1), unit: '%' },
        { label: 'Kecerahan terbesar kurva', value: formatNumber(best === 383 ? Math.max(...COBE.map((p) => brightness(p.ghz, v.guess))) : best, 0), unit: 'MJy/sr' },
      ],
      note: 'Titik putih adalah data COBE/FIRAS yang diterbitkan NASA (setiap baris kedua). Selisih rata-rata dihitung dari akar rata-rata kuadrat.',
      done: played !== null && played >= PLAY,
    };
  }

  const draw = (): Readout => {
    kit.clear();
    return v.mode === 'match' ? match(played ?? 0) : past(played ?? 0);
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
