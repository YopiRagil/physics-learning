// Dasar level: current in the coil gives a force and the cone makes sound. Turned around, sound moves the coil and makes a voltage.
import { DRIVER, SOUND_SPEED } from '../../../core/physics/loudspeaker';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, driver, soundFronts, stage } from './view';

interface Values {
  mode: 'speaker' | 'microphone';
  level: number; // 1 to 10
  field: number; // T
  frequency: number; // Hz
}

const GRAPH = { x: 262, y: 66, width: 124, height: 58 };
const LOWER = { x: 262, y: 160, width: 124, height: 58 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 92, cy: 148, scale: 1, yaw: 0.5, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pengeras suara yang dibelah: magnet, kumparan, dan corong yang bergetar, dengan grafik arus dan gaya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'speaker', level: 5, field: 1, frequency: 200 };
  let turns = 0; // vibrations on screen

  const draw = (): Readout => {
    const speaker = v.mode === 'speaker';
    const current = 0.2 * v.level; // A
    const speed = 0.002 * v.level; // m/s, coil of the microphone
    const force = v.field * DRIVER.wire * current;
    const volts = v.field * DRIVER.wire * speed;
    const omega = 2 * Math.PI * v.frequency;
    const travel = speaker ? force / (DRIVER.mass * omega ** 2) : speed / omega;
    const lambda = SOUND_SPEED / v.frequency;
    const angle = 2 * Math.PI * turns;
    // well above its resonance the cone lags the force by half a turn
    const place = speaker ? -Math.sin(angle) : Math.sin(angle);
    const drive = speaker ? Math.sin(angle) : Math.cos(angle); // force, or speed of the coil
    const amount = speaker ? force / 18 : v.level / 10;

    kit.clear();
    driver(view, 7 * place * (0.35 + 0.65 * Math.min(1, amount)));
    const px = Math.min(58, 16 + 14 * lambda);
    if (speaker) soundFronts(view, turns, px, 0.35 + 0.65 * Math.min(1, amount));
    else soundFronts(view, 1000 - turns, px, 0.35 + 0.65 * amount);
    const long = 36 * drive * (0.3 + 0.7 * Math.min(1, amount));
    if (Math.abs(long) > 4) view.arrow([-38, 0, 24], [-38 + long, 0, 24], COLORS.force, 5, { bias: 200 });
    view.label([-48, -46, 0], 'k-text', 'magnet', { dy: 14, fill: '#fca5a5' });
    view.label([12, 74, 0], 'k-text', 'corong', { dy: -6 });
    view.paint(kit.layer);

    const plot = (box: typeof GRAPH, name: string, color: string, size: number, f: (a: number) => number) => {
      const mid = box.y + box.height / 2;
      kit.text(box.x - 6, box.y - 6, name, 'k-text', 'start', color);
      kit.line(box.x, mid, box.x + box.width, mid, 'var(--c-stage-muted)', 1);
      kit.path(`M ${Array.from({ length: 63 }, (_, i) => `${box.x + i * 2} ${(mid - (box.height / 2) * size * f(angle + ((i - 62) / 62) * 4 * Math.PI)).toFixed(1)}`).join(' L ')}`, color, 2);
      kit.circle(box.x + 124, mid - (box.height / 2) * size * f(angle), 4, '#ffffff', '#0f172a');
    };
    if (speaker) {
      plot(GRAPH, `arus, paling besar ${formatFixed(current, 1)} A`, COLORS.coil, v.level / 10, Math.sin);
      plot(LOWER, `gaya, paling besar ${formatFixed(force, 1)} N`, COLORS.force, Math.min(1, force / 18), Math.sin);
    } else {
      plot(GRAPH, `kumparan ${formatNumber(speed * 1000, 0)} mm/s`, COLORS.force, v.level / 10, Math.cos);
      plot(LOWER, `tegangan ${formatFixed(volts * 1000, 0)} mV`, COLORS.coil, Math.min(1, volts / 0.18), Math.cos);
    }

    kit.text(12, 18, speaker ? `Gaya ${formatFixed(force, 1)} N` : `Tegangan ${formatFixed(volts * 1000, 0)} mV`, 'k-strong');
    kit.text(388, 18, `nada ${formatNumber(v.frequency, 0)} Hz`, 'k-strong', 'end', COLORS.sound);
    kit.text(200, 272, speaker ? 'Pengeras suara: arus menjadi gaya, gaya menjadi bunyi' : 'Mikrofon: bunyi menggerakkan kumparan, muncul tegangan', 'k-strong', 'middle');
    kit.text(200, 288, 'Separuh depan dibuka. Gerak diperlambat dan dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: speaker
        ? `F = B I ℓ = ${formatNumber(v.field, 2)} × ${formatFixed(current, 1)} × ${DRIVER.wire} = <b>${formatFixed(force, 1)} N</b>`
        : `ε = B ℓ v = ${formatNumber(v.field, 2)} × ${DRIVER.wire} × ${formatNumber(speed, 3)} = <b>${formatFixed(volts * 1000, 0)} mV</b>`,
      items: [
        speaker ? { label: 'Arus terbesar', value: formatFixed(current, 1), unit: 'A' } : { label: 'Kelajuan kumparan terbesar', value: formatNumber(speed * 1000, 0), unit: 'mm/s' },
        speaker ? { label: 'Gaya terbesar', value: formatFixed(force, 1), unit: 'N' } : { label: 'Tegangan terbesar', value: formatFixed(volts * 1000, 0), unit: 'mV' },
        { label: 'Simpangan corong terbesar', value: formatFixed(travel * 1e6, travel < 1e-5 ? 1 : 0), unit: 'µm' },
        { label: 'Panjang gelombang bunyi', value: formatFixed(lambda, 2), unit: 'm' },
      ],
      note: `Contoh: kawat ${DRIVER.wire} m di celah magnet dan corong ${formatNumber(DRIVER.mass * 1000, 0)} g. Simpangan pengeras suara dihitung untuk nada jauh di atas frekuensi resonansinya. Mikrofon sungguhan jauh lebih kecil, tetapi cara kerjanya sama.`,
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      turns += dt * (0.5 + 0.4 * Math.log10(v.frequency / 100));
      return draw();
    },
    reset() {
      turns = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
