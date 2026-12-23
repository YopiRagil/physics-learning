// Dasar level: a wave runs along the membrane inside the cochlea and is largest at a place that depends on the tone.
import { COCHLEA_MM, placeOf, pressureOf, SOUND_SPEED, toneAt } from '../../../core/physics/ear';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  frequency: number; // Hz
  level: number; // dB
}

const TURNS = 2.75;
const PARTS = 130;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 156, scale: 1, yaw: 0.3, pitch: 0.7 };
  const { kit, view, svg } = stage(host, 'Rumah siput telinga dengan gelombang yang berjalan di sepanjang selaputnya, dan peta nada menurut letaknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { frequency: 1000, level: 60 };
  let time = 0;

  const draw = (): Readout => {
    const place = 1 - placeOf(v.frequency); // 0 at the entrance, 1 at the far end
    const strength = 3 + 13 * ((v.level - 20) / 80);
    /** The wave grows slowly on its way in and dies quickly behind its place. */
    const envelope = (s: number) => Math.exp(-(((s - place) / (s < place ? 0.14 : 0.045)) ** 2));

    kit.clear();
    const spiral = (s: number, out: number, up = 0): Vec3 => {
      const a = s * TURNS * 2 * Math.PI;
      const r = 80 - 62 * s ** 0.85 + out * (1 - 0.4 * s);
      return [r * Math.cos(a), -22 + 58 * s + up, r * Math.sin(a)];
    };
    let phase = -time * 7;
    for (let i = 0; i < PARTS; i += 1) {
      const [s0, s1] = [i / PARTS, (i + 1) / PARTS];
      const e = envelope((s0 + s1) / 2);
      // the wave gets shorter near its place
      const next = phase + 0.12 + 0.5 * e;
      const [u0, u1] = [strength * envelope(s0) * Math.sin(phase), strength * envelope(s1) * Math.sin(next)];
      phase = next;
      const mix = (a: number, b: number) => Math.round(a + (b - a) * e);
      view.face([spiral(s0, -7, u0), spiral(s1, -7, u1), spiral(s1, 7, u1), spiral(s0, 7, u0)], `rgb(${mix(71, 250)},${mix(85, 204)},${mix(125, 21)})`, { opacity: 0.92 });
    }
    view.line(Array.from({ length: 91 }, (_, i) => spiral(i / 90, 11, -2)), COLORS.skin, 2, { opacity: 0.6 });
    for (let i = 0; i < 3; i += 1) {
      const t = (time * 0.8 + i / 3) % 1;
      view.line([[80 + 30 * (1 - t), -30, -8], [80 + 30 * (1 - t), -12, -8]], COLORS.sound, 2, { opacity: t });
    }
    view.label(spiral(0, 0), 'k-text', 'pintu masuk', { dx: 12, dy: -30 });
    view.paint(kit.layer);

    // tone map: place along the membrane against a logarithmic frequency axis
    const X = (hz: number) => GRAPH.x + (Math.log10(hz / 20) / 3) * GRAPH.width;
    const Y = (mm: number) => GRAPH.y + (mm / COCHLEA_MM) * GRAPH.height;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 30, GRAPH.y - 12, 'jarak dari pintu (mm)', 'k-muted');
    for (const mm of [0, 15, 30]) kit.text(GRAPH.x - 5, Y(mm) + 3.5, String(mm), 'k-muted', 'end');
    [20, 200, 2000, 20000].forEach((hz, i) => kit.text(X(hz), GRAPH.y + GRAPH.height + 14, ['20', '200', '2 rb', '20 rb'][i], 'k-muted', 'middle'));
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'nada (Hz)', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => `${X(Math.max(20, toneAt(q))).toFixed(1)} ${Y((1 - q) * COCHLEA_MM).toFixed(1)}`).join(' L ')}`, COLORS.hot, 2.2);
    kit.circle(X(v.frequency), Y(place * COCHLEA_MM), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Nada ${formatNumber(v.frequency, 0)} Hz`, 'k-strong', 'start', COLORS.sound);
    kit.text(388, 18, `${formatFixed(place * COCHLEA_MM, 1)} mm dari pintu`, 'k-strong', 'end', COLORS.hot);
    kit.text(200, 272, place < 0.35 ? 'Nada tinggi: bergetar di dekat pintu masuk' : place > 0.7 ? 'Nada rendah: bergetar jauh di ujung dalam' : 'Nada tengah: bergetar di bagian tengah', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Kuning: getaran terbesar. Gerak sangat dilebihkan dan diperlambat.', 'k-muted', 'middle');
    const pressure = pressureOf(v.level);
    return {
      formulaHtml: `f = 165,4 (10<sup>2,1 x</sup> − 0,88) → x = <b>${formatFixed(1 - place, 2)}</b> (0 = ujung dalam, 1 = pintu masuk)`,
      items: [
        { label: 'Letak getaran terbesar dari pintu', value: formatFixed(place * COCHLEA_MM, 1), unit: 'mm' },
        { label: 'Panjang gelombang di udara', value: formatFixed(SOUND_SPEED / v.frequency, v.frequency > 3000 ? 3 : 2), unit: 'm' },
        { label: 'Tekanan bunyi', value: formatFixed(pressure * 1000, pressure < 0.001 ? 2 : pressure < 0.1 ? 1 : 0), unit: 'mPa' },
        { label: 'Dibanding tekanan udara', value: `1 : ${formatNumber(101325 / pressure, 0)}`, unit: '' },
      ],
      note: 'Peta nada memakai fungsi Greenwood dengan panjang selaput 35 mm. Bentuk rumah siput dan lebar getarannya disederhanakan. Ini materi fisika, bukan panduan pemeriksaan pendengaran.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
