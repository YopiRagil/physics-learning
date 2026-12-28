// Menengah level: a vocal fold as a stretched string, and the vocal tract as a tube closed at the folds and open at the lips.
import { foldPitch, pitchRange, soundSpeed, TISSUE_DENSITY, tubeResonance, type Gas } from '../../../core/physics/voice';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, stage, trace } from './view';

interface Values {
  topic: 'folds' | 'tract';
  length: number; // mm
  force: number; // mN
  section: number; // mm2
  gas: Gas;
  tract: number; // cm
  mode: string;
}

const PLAY = 10; // s
const SLOWER = 300; // folds
const FOLDS = 120; // Hz, pitch kept fixed in the tube experiment
const NORMAL = 17; // cm
const COUNT = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.4, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Sepasang pita suara sebagai senar yang diregangkan, atau saluran suara sebagai pipa tertutup di satu ujung', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.25, 0.85] });
  let v: Values = { topic: 'folds', length: 16, force: 150, section: 10, gas: 'air', tract: NORMAL, mode: '1' };
  let played: number | null = null;

  const folds = (): Readout => {
    const f = foldPitch(v.length / 1000, v.force / 1000, v.section * 1e-6);
    const stress = v.force / v.section; // kPa
    const swing = Math.sin(2 * Math.PI * (played === null ? 0.25 : (f * played) / SLOWER));
    const half = 3.4 * v.length; // px, half the drawn length
    const wide = 2.6 * Math.sqrt(v.section);
    for (const side of [-1, 1]) {
      const middle = (x: number): Vec3 => [x, 0, side * (wide / 2 + 3 + 9 * (1 + swing) * Math.cos((Math.PI * x) / (2 * half)))];
      const steps = 16;
      for (let k = 0; k < steps; k += 1) {
        const [x0, x1] = [-half + (2 * half * k) / steps, -half + (2 * half * (k + 1)) / steps];
        const at = middle((x0 + x1) / 2);
        view.box([at[0], 0, at[2]], [x1 - x0 + 0.6, wide, wide], COLORS.fold, { bias: side * 4 });
      }
    }
    for (const side of [-1, 1]) view.box([side * (half + 5), -4, 0], [10, 30, 58], COLORS.post, { bias: side < 0 ? -30 : 0 });
    const pull = 8 + 22 * Math.sqrt(v.force / 800);
    view.arrow([half + 11, 0, 0], [half + 11 + pull, 0, 0], COLORS.mark, 5, { bias: 60 });
    view.arrow([-half - 11, 0, 0], [-half - 11 - pull, 0, 0], COLORS.mark, 5, { bias: 60 });
    view.line([[-half, 0, 44], [half, 0, 44]], '#e2e8f0', 1.4, { bias: 60 });
    view.label([0, 0, 44], 'k-text', `${v.length} mm`, { dx: 12, dy: 16 });
    view.label([0, 0, -44], 'k-text', 'celah tempat udara lewat', { dy: -30, fill: COLORS.air });
    view.paint(kit.layer);

    const curve = COUNT.map((mm) => foldPitch(mm / 1000, v.force / 1000, v.section * 1e-6));
    const { X, Y } = axes(kit, GRAPH, 24, niceMax(curve[1]), 'panjang (mm)', 'nada (Hz)');
    kit.path(trace(Array.from({ length: 55 }, (_, k): [number, number] => {
      const mm = 6 + k / 3;
      return [X(mm), Y(foldPitch(mm / 1000, v.force / 1000, v.section * 1e-6))];
    })), '#e2e8f0', 1.8);
    kit.circle(X(v.length), Y(f), 4, COLORS.mark, '#0f172a');
    kit.text(326, 240, 'gaya dan tebal tetap', 'k-muted', 'middle');

    kit.text(12, 18, `Nada ${formatNumber(f, 0)} Hz`, 'k-strong');
    kit.text(388, 18, `tegangan ${formatNumber(stress, 1)} kPa`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `gaya tarik ${v.force} mN, penampang ${v.section} mm²`, 'k-text');
    kit.text(200, 272, pitchRange(Math.round(f)), 'k-strong', 'middle', COLORS.result);
    kit.text(200, 288, `Diperlambat ${SLOWER} kali. Lebar ayunan dilebihkan.`, 'k-muted', 'middle');
    return {
      formulaHtml: `f = (1 / 2L) √(F / (ρ A)) = <b>${formatNumber(f, 0)} Hz</b>`,
      items: [
        { label: 'Tegangan σ = F / A', value: formatNumber(stress, 1), unit: 'kPa' },
        { label: 'Massa bagian yang bergetar', value: formatNumber(TISSUE_DENSITY * v.length * v.section * 1e-3, 0), unit: 'mg' },
      ],
      note: 'Pita suara dianggap senar lentur yang ditarik di kedua ujungnya. Pita suara sungguhan berlapis, tebal, dan digerakkan oleh udara, jadi ini hanya perkiraan.',
      done: played !== null && played >= PLAY,
    };
  };

  const tube = (): Readout => {
    const n = Number(v.mode);
    const c = soundSpeed(v.gas);
    const L = v.tract / 100;
    const f = tubeResonance(n, L, c);
    const usual = tubeResonance(n, NORMAL / 100, soundSpeed('air'));
    const ratio = f / usual;
    const swing = Math.sin(2 * Math.PI * (played === null ? 0.25 : played / 2));
    const [x0, long] = [-92, 9 * v.tract];
    const tone = v.gas === 'air' ? '#38bdf8' : '#facc15';
    const R = 24;
    // folds close the left end, the lips are the open right end
    const ring = (x: number, r = R): Vec3[] => Array.from({ length: 25 }, (_, k): Vec3 => [x, r * Math.cos((Math.PI * k) / 12), r * Math.sin((Math.PI * k) / 12)]);
    view.face(ring(x0), COLORS.fold, { bias: -60, stroke: '#fb7185' });
    view.line(ring(x0 + long), '#e2e8f0', 2, { bias: 40 });
    for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) view.line([[x0, R * Math.cos(a), R * Math.sin(a)], [x0 + long, R * Math.cos(a), R * Math.sin(a)]], '#94a3b8', 1.2, { bias: Math.sin(a) > 0.5 ? 50 : -50 });
    // slices of gas: the shift is zero at the folds and largest at the lips
    const wave = ((2 * n - 1) * Math.PI) / 2;
    const slices = Math.round(1.6 * v.tract);
    const reach = Math.min(8, (0.32 * long) / wave);
    for (let k = 0; k < slices; k += 1) {
      const u = (k + 0.5) / slices;
      const x = x0 + long * u + reach * swing * Math.sin(wave * u);
      for (let j = 0; j < 6; j += 1) {
        const a = (Math.PI * j) / 3 + k;
        view.ball([x, 15 * Math.cos(a), 15 * Math.sin(a)], 2.1, tone);
      }
    }
    view.label([x0, -R, 0], 'k-text', 'pita suara', { dx: 6, dy: 20, fill: COLORS.fold });
    view.label([x0 + long, -R, 0], 'k-text', 'bibir', { dy: 20 });
    // envelope of the shift above the tube
    const hat = (sign: number): Vec3[] => Array.from({ length: 41 }, (_, k): Vec3 => [x0 + (long * k) / 40, 62 + sign * 14 * Math.sin((wave * k) / 40), 0]);
    view.line(hat(1), COLORS.mark, 1.8);
    view.line(hat(-1), COLORS.mark, 1.8);
    view.label([x0, 62, 0], 'k-text', 'besar gerak udara', { dx: 0, dy: -42, anchor: 'start', fill: COLORS.mark });
    view.paint(kit.layer);

    const all = [1, 2, 3].map((k) => tubeResonance(k, L, c));
    const top = niceMax(Math.max(all[2], 3000));
    const Y = (hz: number) => GRAPH.y + GRAPH.height * (1 - hz / top);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'resonansi (kHz)', 'k-muted');
    for (const part of [0.5, 1]) kit.text(GRAPH.x - 5, Y(top * part) + 3.5, formatNumber((top * part) / 1000, 1), 'k-muted', 'end');
    for (const k of [1, 2, 3]) {
      kit.line(284, Y(tubeResonance(k, NORMAL / 100, soundSpeed('air'))), 320, Y(tubeResonance(k, NORMAL / 100, soundSpeed('air'))), '#94a3b8', 3);
      kit.line(336, Y(all[k - 1]), 376, Y(all[k - 1]), k === n ? tone : '#cbd5e1', k === n ? 5 : 3);
    }
    kit.line(GRAPH.x, Y(FOLDS), GRAPH.x + GRAPH.width, Y(FOLDS), COLORS.source, 1.4, '3 3');
    kit.text(302, Y(0) + 14, 'biasa', 'k-muted', 'middle');
    kit.text(356, Y(0) + 14, 'sekarang', 'k-text', 'middle');
    kit.text(326, 228, 'biasa: udara, 17 cm', 'k-muted', 'middle');
    kit.text(326, 242, `jingga: nada tetap ${FOLDS} Hz`, 'k-text', 'middle', COLORS.source);

    const same = Math.abs(ratio - 1) < 1e-9;
    kit.text(12, 18, `Resonansi ke-${n}: ${formatNumber(f, 0)} Hz`, 'k-strong');
    kit.text(388, 18, `v = ${formatNumber(c, 0)} m/s`, 'k-strong', 'end', tone);
    kit.text(12, 34, `saluran ${v.tract} cm berisi ${v.gas === 'air' ? 'udara' : 'helium'}, 37 °C`, 'k-text');
    kit.text(200, 272, same ? 'Ini saluran suara biasa, dipakai sebagai pembanding' : `Semua resonansi ${formatNumber(ratio, 2)} kali semula, nadanya tetap ${FOLDS} Hz`, 'k-strong', 'middle', same ? COLORS.result : COLORS.warn);
    kit.text(200, 288, v.gas === 'helium' ? 'Jangan menghirup helium: tubuh bisa kekurangan oksigen.' : 'Gerak udara sangat diperlambat dan dilebihkan.', 'k-muted', 'middle', v.gas === 'helium' ? '#f87171' : undefined);
    return {
      formulaHtml: `f<sub>${n}</sub> = (2 × ${n} − 1) v / (4 L) = <b>${formatNumber(f, 0)} Hz</b>`,
      items: all.map((hz, k) => ({ label: `Resonansi ke-${k + 1}`, value: formatNumber(hz, 0), unit: 'Hz' })),
      note: 'Saluran suara dianggap pipa lurus yang sama lebar, tertutup di pita suara dan terbuka di bibir. Koreksi ujung diabaikan. Helium dianggap murni; napas sungguhan selalu campuran, jadi pergeserannya lebih kecil.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'folds' ? folds() : tube();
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
