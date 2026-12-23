// Lanjut level: heat shakes the atomic magnets. Above the Curie temperature they no longer hold each other in line.
import { METALS, ownMagnetisation, type MetalKey } from '../../../core/physics/ferromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  metal: MetalKey;
  temperature: number; // K
}

const PLAY = 10;
const START = 50; // K
const GRAPH = { x: 268, y: 66, width: 114, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 152, scale: 1, yaw: 0.5, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Kisi magnet atom yang bergoyang karena panas, dan grafik kemagnetan terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'iron', temperature: 800 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const { name, curie } = METALS[v.metal];
    const span = niceMax(curie * 1.2);
    const t = played === null ? v.temperature : START + (span - START) * (played / PLAY);
    const m = ownMagnetisation(t, curie);

    kit.clear();
    // every atom keeps an average tilt whose cosine is m and wanders around it; above the Curie point all directions occur
    let i = 0;
    for (let a = -2; a <= 2; a += 1) {
      for (let b = -1; b <= 1; b += 1) {
        for (let c = -1; c <= 1; c += 1) {
          const seed = (i * 0.6180339) % 1;
          // heights spread evenly so that their mean is m
          const up = m + (1 - m) * (2 * seed - 1);
          const wander = time * (0.6 + 2.2 * Math.min(1.5, t / curie)) * (i % 2 === 0 ? 1 : -1) + i * 2.4;
          const flat = Math.sqrt(Math.max(0, 1 - up * up));
          const d: Vec3 = [13 * flat * Math.cos(wander), 13 * up, 13 * flat * Math.sin(wander)];
          const at: Vec3 = [a * 36, b * 40, c * 36];
          view.ball(at, 4, '#94a3b8');
          view.arrow([at[0] - d[0], at[1] - d[1], at[2] - d[2]], [at[0] + d[0], at[1] + d[1], at[2] + d[2]], up > 0 ? COLORS.north : COLORS.south, 3, { bias: 2 });
          i += 1;
        }
      }
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, span, 100, 'suhu (K)', 'kemagnetan (%)');
    const curve = Array.from({ length: 81 }, (_, k) => Math.max(1, (Math.min(curie, span) * (1 - (1 - k / 80) ** 2)))).map((x) => `${X(x).toFixed(1)} ${Y(100 * ownMagnetisation(x, curie)).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')} L ${X(curie).toFixed(1)} ${Y(0)} L ${X(span)} ${Y(0)}`, COLORS.curve, 2.2);
    if (t <= span) kit.circle(X(t), Y(100 * m), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${name}: ${formatNumber(t, 0)} K`, 'k-strong');
    kit.text(388, 18, `kemagnetan ${formatFixed(100 * m, 0)}%`, 'k-strong', 'end', COLORS.curve);
    kit.text(12, 34, `${formatNumber(t - 273.15, 0)} °C`, 'k-text');
    const status = t >= curie ? 'Di atas suhu Curie: arahnya acak, bukan magnet lagi' : m > 0.9 ? 'Magnet atomnya hampir semua searah' : 'Panas mulai mengacaukan arah magnet atom';
    kit.text(200, 272, status, 'k-strong', 'middle', t >= curie ? COLORS.bad : m > 0.9 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: ke atas. Biru: ke bawah. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `m = tanh(m T<sub>C</sub> / T), T<sub>C</sub> / T = ${formatNumber(curie, 0)} / ${formatNumber(t, 0)} = ${formatFixed(curie / t, 2)} → <b>m = ${formatFixed(m, 2)}</b>`,
      items: [
        { label: 'Suhu Curie', value: `${formatNumber(curie, 0)} K; ${formatNumber(curie - 273.15, 0)}`, unit: '°C' },
        { label: 'Kemagnetan dibanding nol mutlak', value: formatFixed(100 * m, 1), unit: '%' },
        { label: 'Pada suhu ruang (293 K)', value: formatFixed(100 * ownMagnetisation(293, curie), 0), unit: '%' },
        { label: 'Jarak ke suhu Curie', value: formatNumber(curie - t, 0), unit: 'K' },
      ],
      note: 'Model medan rata-rata: tiap magnet atom merasakan rata-rata semua tetangganya. Bentuknya benar secara umum, tetapi tepat di dekat suhu Curie pengukuran berbeda sedikit. Kemagnetan yang dimaksud adalah di dalam satu domain.',
      done: played !== null && played >= PLAY,
    };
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
