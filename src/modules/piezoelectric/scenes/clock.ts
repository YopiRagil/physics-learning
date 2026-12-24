// Lanjut level: a quartz tuning fork answers only very near its own frequency; that makes it a clock.
import { BEST_TEMPERATURE, CLOCK, DAY, drift, equivalent, ownFrequency, response, ringTime } from '../../../core/physics/piezoelectric';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, signed, stage } from './view';

interface Values {
  mode: string;
  offset: number; // Hz from 32,768
  q: number;
  temperature: number; // °C
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 157, scale: 1, yaw: 0.3, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Garpu tala kuarsa yang bergetar dan jam, serta grafik getaran atau kesalahan jam', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'drive', offset: 0, q: 50000, temperature: 25 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const clock = v.mode === 'clock';
    const own = ownFrequency(v.temperature);
    const drive = clock ? own : CLOCK + v.offset;
    const grown = played === null || clock ? 1 : 1 - Math.exp(-time / ringTime(own, v.q));
    const size = response(drive, own, v.q) * grown;
    const swing = 13 * size * (played === null ? 1 : Math.sin(2 * Math.PI * 1.7 * time));
    const loss = drift(v.temperature) * DAY; // s per day

    kit.clear();
    // tuning fork: two prongs that bend in opposite directions
    const X0 = -62;
    view.box([X0, -78, 0], [70, 10, 40], '#334155', { bias: -100 });
    view.box([X0, -56, 0], [54, 34, 14], '#a5f3fc', { bias: -20 });
    const parts = 12;
    const tall = 118;
    for (const s of [-1, 1]) {
      const at = (k: number) => X0 + s * (17 + swing * (k / parts) ** 2);
      for (let k = 0; k < parts; k += 1) {
        const y = -39 + (tall * k) / parts;
        const next = y + tall / parts;
        const [a, b] = [at(k), at(k + 1)];
        for (const z of [7, -7]) view.face([[a - 9, y, z], [a + 9, y, z], [b + 9, next, z], [b - 9, next, z]], z > 0 ? '#7dd3e0' : '#4f9aa8', { bias: z > 0 ? 40 : -40 });
        for (const e of [-9, 9]) view.face([[a + e, y, -7], [a + e, y, 7], [b + e, next, 7], [b + e, next, -7]], '#5cb0be', { bias: e * Math.sin(-camera.yaw) > 0 ? 30 : -30 });
        if (k < 9) view.face([[a - 3.5, y, 7.4], [a + 3.5, y, 7.4], [b + 3.5, next, 7.4], [b - 3.5, next, 7.4]], COLORS.gold, { bias: 60 });
      }
      const end = at(parts);
      view.face([[end - 9, tall - 39, -7], [end + 9, tall - 39, -7], [end + 9, tall - 39, 7], [end - 9, tall - 39, 7]], '#a5f3fc', { bias: 45 });
    }
    view.label([X0, -56, 7], 'k-text', 'kuarsa', { dy: 4 });

    const wire = (from: Vec3, to: Vec3) => view.line([from, to], COLORS.wire, 2.2, { bias: -30 });
    wire([X0 + 27, -56, 0], [30, -56, 0]);
    view.box([48, -56, 0], [58, 26, 26], '#475569', { bias: 20 });
    view.label([48, -56, 13], 'k-text', clock ? '÷ 2¹⁵' : 'pemberi', { dy: clock ? 4 : -2 });
    if (!clock) view.label([48, -56, 13], 'k-text', 'getaran', { dy: 10 });
    if (clock) {
      wire([48, -43, 0], [48, -12, 0]);
      const face = Array.from({ length: 32 }, (_, i): Vec3 => [48 + 32 * Math.cos((i * Math.PI) / 16), 22 + 32 * Math.sin((i * Math.PI) / 16), 4]);
      view.face(face, '#e2e8f0', { bias: 30 });
      for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6;
        view.line([[48 + 26 * Math.cos(a), 22 + 26 * Math.sin(a), 5], [48 + 30 * Math.cos(a), 22 + 30 * Math.sin(a), 5]], '#334155', 1.6, { bias: 40 });
      }
      const second = Math.floor(time + 1e-6);
      const a = Math.PI / 2 - (second * Math.PI) / 30;
      view.line([[48, 22, 6], [48 + 25 * Math.cos(a), 22 + 25 * Math.sin(a), 6]], '#dc2626', 2.4, { bias: 60 });
      view.label([48, 54, 0], 'k-text', '1 denyut tiap detik', { dy: -8 });
    } else {
      // the electric wave that drives the fork
      const wave = Array.from({ length: 41 }, (_, i): Vec3 => [22 + i * 1.3, -20 + 9 * Math.sin((i / 40) * 6 * Math.PI - time * 10), 0]);
      view.line(wave, COLORS.spark, 1.8, { bias: 20 });
      view.label([48, -4, 0], 'k-text', `${formatFixed(drive, 1)} Hz`, { dy: -6, fill: COLORS.spark });
    }
    view.paint(kit.layer);

    if (clock) {
      const X = (t: number) => GRAPH.x + ((t + 10) / 70) * GRAPH.width;
      const Y = (s: number) => GRAPH.y + (-s / 5) * GRAPH.height;
      kit.path(`M ${GRAPH.x} ${GRAPH.y + GRAPH.height} V ${GRAPH.y} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
      kit.text(256, 48, 'meleset (detik per hari)', 'k-muted');
      for (const s of [0, -2.5, -5]) kit.text(GRAPH.x - 5, Y(s) + 3.5, signed(s, 1), 'k-muted', 'end');
      for (const t of [-10, 25, 60]) kit.text(X(t), GRAPH.y + GRAPH.height + 14, signed(t, 0), 'k-muted', 'middle');
      kit.text(330, 224, 'suhu (°C)', 'k-muted', 'middle');
      kit.path(`M ${Array.from({ length: 71 }, (_, i) => `${X(i - 10).toFixed(1)} ${Y(drift(i - 10) * DAY).toFixed(1)}`).join(' L ')}`, COLORS.good, 2);
      kit.circle(X(v.temperature), Y(loss), 4.5, '#ffffff', '#0f172a');
    } else {
      const { Y } = axes(kit, GRAPH, 1, 100, 'selisih dari 32.768 Hz', 'getaran (%)', false);
      const X = (d: number) => GRAPH.x + ((d + 5) / 10) * GRAPH.width;
      for (const d of [-5, 0, 5]) kit.text(X(d), GRAPH.y + GRAPH.height + 14, signed(d, 0), 'k-muted', 'middle');
      // dense enough to meet the narrow peak
      const marks = Array.from({ length: 201 }, (_, i) => -5 + i / 20).concat(Array.from({ length: 81 }, (_, i) => own - CLOCK + (i - 40) / 100)).sort((a, b) => a - b);
      kit.path(`M ${marks.map((d) => `${X(d).toFixed(1)} ${Y(100 * response(CLOCK + d, own, v.q)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2);
      kit.circle(X(v.offset), Y(size * 100), 4.5, '#ffffff', '#0f172a');
    }

    const final = response(drive, own, v.q);
    if (clock) {
      kit.text(12, 18, `Frekuensi ${formatFixed(own, 2)} Hz`, 'k-strong');
      kit.text(388, 18, Math.abs(loss) < 0.005 ? 'tepat waktu' : `terlambat ${formatNumber(-loss, 2)} s per hari`, 'k-strong', 'end', Math.abs(loss) < 0.5 ? COLORS.good : COLORS.warn);
      kit.text(12, 34, `suhu ${signed(v.temperature, 0)} °C`, 'k-text');
      kit.text(200, 272, v.temperature === BEST_TEMPERATURE ? 'Di 25 °C garpu ini bergetar tepat 2¹⁵ kali per detik' : `Lebih ${v.temperature > BEST_TEMPERATURE ? 'panas' : 'dingin'} dari 25 °C: garpunya melambat, jam terlambat`, 'k-strong', 'middle', Math.abs(loss) < 0.5 ? COLORS.good : COLORS.warn);
    } else {
      kit.text(12, 18, `Getaran ${formatNumber(size * 100, 0)}%`, 'k-strong');
      kit.text(388, 18, `lebar puncak ${formatNumber(own / v.q, 2)} Hz`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, `Q ${formatNumber(v.q, 0)}, suhu ${signed(v.temperature, 0)} °C`, 'k-text');
      kit.text(200, 272, final > 0.9 ? 'Frekuensinya pas: dorongan kecil menjadi getaran besar' : final > 0.3 ? 'Sedikit meleset, getarannya sudah berkurang' : 'Frekuensinya tidak cocok: garpu hampir tidak bergetar', 'k-strong', 'middle', final > 0.9 ? COLORS.good : COLORS.warn);
    }
    kit.text(200, 288, 'Getaran digambar jauh lebih besar dan lebih lambat.', 'k-muted', 'middle');
    const eq = equivalent(own, v.q);
    return {
      formulaHtml: clock
        ? `f = f<sub>0</sub> [1 − 0,04 × 10<sup>−6</sup> (T − 25)²] = <b>${formatFixed(own, 2)} Hz</b>`
        : `Δf = f / Q = <b>${formatNumber(own / v.q, 2)} Hz</b>, A / A<sub>maks</sub> = <b>${formatNumber(final * 100, 1)}%</b>`,
      items: clock
        ? [
            { label: 'Pergeseran frekuensi', value: signed(drift(v.temperature) * 1e6, 1), unit: 'ppm' },
            { label: 'Terlambat dalam 30 hari', value: formatNumber(-loss * 30, 1), unit: 's' },
          ]
        : [
            { label: 'Waktu getaran tumbuh sampai 63%', value: formatNumber(ringTime(own, v.q), 2), unit: 's' },
            { label: 'Hambatan pengganti R₁', value: formatNumber(eq.resistance / 1000, 1), unit: 'kΩ' },
            { label: 'Induktansi pengganti L₁', value: formatNumber(eq.inductance, 0), unit: 'H' },
          ],
      note: 'Q, C₁ = 3 fF, dan suhu terbaik 25 °C adalah contoh. Di luar resonansi, tumbuhnya getaran disederhanakan. Penuaan kristal dan kesalahan pemotongan tidak dihitung.',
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
