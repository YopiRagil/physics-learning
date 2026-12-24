// Menengah level: letting gas into one arm shifts the fringes, and the lamp decides whether they stay visible.
import { gasCell, GASES, LAMPS } from '../../../core/physics/interferometer';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, bench, COLORS, scatter, stage } from './view';

interface Values {
  gas: string;
  lamp: string;
  length: number; // cm
  pressure: number; // atm
}

const PLAY = 10;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 0.92, yaw: 0.42, pitch: 0.6 };
  const { kit, view, svg } = stage(host, 'Interferometer dengan tabung gas di salah satu lengannya dan pola cincin di layar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gas: 'air', lamp: 'laser', length: 2, pressure: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const lamp = LAMPS[v.lamp];
    const part = played === null ? 1 : Math.min(1, played / (PLAY - 0.5));
    const full = gasCell(v.gas, v.lamp, v.length / 100, v.pressure);
    const now = gasCell(v.gas, v.lamp, v.length / 100, v.pressure * part);
    const color = v.lamp === 'laser' ? COLORS.red : COLORS.yellow;

    kit.clear();
    bench(view, time, color, now.count, now.clearness, 0);
    // glass cell in the right arm
    const [from, long] = [17, 8 + v.length * 5.6];
    for (let i = 0; i < Math.round(46 * v.pressure * part); i += 1) {
      const sway = (k: number) => Math.sin(time * (1 + scatter(i, k)) + 6 * scatter(i, k + 3));
      view.ball([from + long * (0.5 + 0.44 * Math.sin(6.3 * scatter(i, 1) + 0.6 * sway(2))), -6 + 9 * (2 * scatter(i, 4) - 1) + sway(5), 9 * (2 * scatter(i, 6) - 1) + sway(7)], v.gas === 'helium' ? 1.3 : v.gas === 'air' ? 1.7 : 2.2, '#38bdf8', { bias: 40 });
    }
    view.box([from + long / 2, -6, 0], [long, 25, 25], COLORS.glass, { opacity: 0.22, bias: 60 });
    view.label([from + long / 2, 10, 0], 'k-text', 'tabung gas', { dy: -12 });
    view.label([-80, 0, 0], 'k-text', 'lampu', { dy: -10 });
    view.paint(kit.layer);

    const top = Math.max(1, Math.ceil(gasCell(v.gas, v.lamp, v.length / 100, 1).count / 5) * 5);
    const { X, Y } = axes(kit, GRAPH, 1, top, 'tekanan gas (atm)', 'cincin yang lewat');
    const at = (p: number) => gasCell(v.gas, v.lamp, v.length / 100, p);
    for (let i = 0; i < 40; i += 1) {
      const [a, b] = [i / 40, (i + 1) / 40];
      kit.line(X(a), Y(at(a).count), X(b), Y(at(b).count), at(b).clearness > 0.1 ? color : COLORS.muted, 2);
    }
    kit.circle(X(v.pressure * part), Y(now.count), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: tak terlihat lagi', 'k-muted', 'middle');
    const clear = now.clearness * 100;
    kit.text(12, 18, `${GASES[v.gas].name}, tabung ${formatNumber(v.length, 1)} cm`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.count, 1)} cincin lewat`, 'k-strong', 'end', clear > 10 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${lamp.name}, ${formatNumber(v.pressure * part, 2)} atm`, 'k-text');
    kit.text(200, 272, clear > 90 ? 'Cincinnya jelas: tinggal dihitung satu per satu' : clear > 10 ? 'Beda jalannya mendekati panjang koherensi: pola memudar' : 'Beda jalannya terlalu besar untuk lampu ini: pola hilang', 'k-strong', 'middle', clear > 90 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Bola biru: molekul gas yang mengisi tabung hampa.', 'k-muted', 'middle');
    const size = (m: number) => (m >= 0.001 ? `${formatNumber(m * 1000, 0)} mm` : `${formatNumber(m * 1e6, 1)} µm`);
    return {
      formulaHtml: `n − 1 = m λ / (2 L) = ${formatNumber(full.count, 2)} × ${formatNumber(lamp.wave * 1e9, 1)} nm / (2 × ${formatNumber(v.length, 1)} cm) = <b>${formatNumber((full.index - 1) * 1e6, 0)} × 10<sup>−6</sup></b>`,
      items: [
        { label: 'Beda jalan optik', value: formatNumber(now.path * 1e6, 2), unit: 'µm' },
        { label: 'Panjang koherensi lampu', value: size(lamp.coherence), unit: '' },
        { label: 'Kejelasan cincin', value: formatNumber(clear, 0), unit: '%' },
      ],
      note: 'Indeks bias gas pada 0 °C, dan n − 1 dianggap sebanding dengan tekanan. Panjang koherensi laser 20 cm dan lebar spektrum LED 15 nm adalah contoh. Untuk natrium dipakai satu garis saja, bukan keduanya.',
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
