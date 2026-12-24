// Lanjut level: 100 kWh of electricity stored as hydrogen or in a battery; what is left after each step.
import { chain, LIMIT } from '../../../core/physics/fuel-cell';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, part, stage } from './view';

interface Values {
  maker: number; // %
  bar: number;
  cell: number; // %
  battery: number; // %
}

const PLAY = 11;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.2, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Dua jalur penyimpanan listrik: lewat hidrogen dan lewat baterai, dengan butir energi yang hilang di tiap langkah, serta grafik sisa energinya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { maker: 74, bar: 700, cell: 50, battery: 90 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const all = chain(v.maker / 100, v.bar, v.cell / 100);
    const clock = played === null ? PLAY * 0.5 : time;

    kit.clear();
    view.box([0, -4, -30], [216, 6, 40], '#1e3a5f', { bias: -500 });
    view.box([0, -4, 34], [216, 6, 40], '#14532d', { bias: -480 });
    const [H, B] = [-30, 34];
    // hydrogen lane: electrolyser, compressor, tank, fuel cell
    view.box([-62, 12, H], [22, 26, 26], '#0ea5e9', { opacity: 0.55, bias: -20 });
    for (const x of [-67, -57]) view.box([x, 13, H], [3, 20, 16], '#cbd5e1', { bias: -10 });
    view.box([-22, 9, H], [22, 20, 24], '#7c3aed', { bias: 0 });
    const beat = 5 * Math.sin(clock * 5);
    view.cylinder([-22, 19, H], 6, 7 + beat, '#c4b5fd', { bias: 6 });
    const size = 8 * Math.cbrt(all.litres / all.mass / 25.4);
    view.cylinder([20, -1, H], size, size * 2.1, '#64748b', { bias: 0 });
    view.box([62, 11, H], [24, 24, 26], COLORS.plate, { bias: 0 });
    for (const x of [55, 62, 69]) view.box([x, 11.5, H], [2.4, 25, 27], COLORS.membrane, { bias: 4 });
    // battery lane
    view.box([0, 11, B], [70, 24, 26], '#166534', { bias: 0 });
    view.box([39, 12, B], [8, 10, 12], '#cbd5e1', { bias: 2 });

    // 20 grains of 5 kWh in each lane; the lost ones rise as heat
    const steps: [number, number][] = [[-62, all.gas + all.forPress], [-22, all.gas], [62, all.back]];
    const lost = (i: number, list: [number, number][]) => list.find(([, left]) => i * 5 + 2.5 > left)?.[0];
    let [out, kept] = [0, 0];
    const lane = (z: number, list: [number, number][], color: string) => {
      let ready = 0;
      for (let i = 0; i < 20; i += 1) {
        const order = (i * 7) % 20;
        const at = -106 + 212 * ((clock - order * 0.3) / 5);
        const stop = lost(i, list);
        if (at < -106) continue;
        if (stop !== undefined && at > stop) {
          const up = part(at, stop, stop + 60);
          if (up < 1) view.ball([stop + 5 * Math.sin(i), 28 + 34 * up, z], 3.4, COLORS.heat, { opacity: 1 - up, bias: 200 });
        } else if (at >= 100) ready += 1;
        else view.ball([at, 4 + 3 * (i % 3), z + 17], 3.4, color, { bias: 160 });
      }
      for (let k = 0; k < ready; k += 1) view.ball([101 - 7 * (k % 3), 3 + 6 * Math.floor(k / 3), z + 12], 3.4, COLORS.power, { bias: 220 + k });
      return ready;
    };
    out = lane(H, steps, '#fde047');
    kept = lane(B, [[0, v.battery]], '#fde047');
    view.label([-62, 25, H], 'k-text', 'elektrolisis', { dy: -10 });
    view.label([-22, 30, H], 'k-text', 'tekan', { dy: -12 });
    view.label([20, size * 2.1, H], 'k-text', 'tangki', { dy: -9 });
    view.label([62, 23, H], 'k-text', 'sel', { dy: -12 });
    view.label([0, 11, B + 13], 'k-text', 'baterai', { dy: 4 });
    view.label([-100, -8, B + 20], 'k-muted', 'listrik masuk', { dy: 15, anchor: 'start' });
    view.label([104, -8, B + 20], 'k-muted', 'keluar', { dy: 15, anchor: 'end' });
    view.paint(kit.layer);

    // what is left after each step
    const X = (i: number) => GRAPH.x + 8 + (i * (GRAPH.width - 14)) / 3;
    const Y = (e: number) => GRAPH.y + GRAPH.height * (1 - e / 100);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'energi tersisa (kWh)', 'k-muted');
    for (const mark of [50, 100]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, String(mark), 'k-muted', 'end');
    ['awal', 'gas', 'tekan', 'pakai'].forEach((name, i) => kit.text(X(i), Y(0) + 14, name, 'k-muted', 'middle'));
    const left = [100, all.gas + all.forPress, all.gas, all.back];
    kit.path(`M ${left.map((e, i) => `${X(i).toFixed(1)} ${Y(e).toFixed(1)}`).join(' L ')}`, COLORS.chain, 2.2);
    left.forEach((e, i) => kit.circle(X(i), Y(e), 3.5, COLORS.chain, '#0f172a'));
    kit.path(`M ${X(0)} ${Y(100)} L ${X(3)} ${Y(v.battery).toFixed(1)}`, COLORS.battery, 2);
    kit.circle(X(3), Y(v.battery), 3.5, COLORS.battery, '#0f172a');
    kit.text(326, 226, 'biru: lewat hidrogen', 'k-text', 'middle', COLORS.chain);
    kit.text(326, 240, 'hijau: lewat baterai', 'k-text', 'middle', COLORS.battery);

    kit.text(12, 18, `Hidrogen: kembali ${formatNumber(all.back, 0)} kWh`, 'k-strong', 'start', COLORS.chain);
    kit.text(388, 18, `Baterai: ${formatNumber(v.battery, 0)} kWh`, 'k-strong', 'end', COLORS.battery);
    kit.text(12, 34, `dari 100 kWh; ${formatNumber(all.mass, 2)} kg hidrogen dalam ${formatNumber(all.litres, 0)} L`, 'k-text');
    kit.text(200, 272, all.back < v.battery * 0.49 ? 'Lewat hidrogen, yang kembali kurang dari separuh baterai' : 'Lewat hidrogen tetap lebih banyak yang menjadi panas', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, `Satu butir = 5 kWh. Merah: panas. Sudah sampai: ${out} dan ${kept} butir.`, 'k-muted', 'middle');
    return {
      formulaHtml: `100 kWh → ${formatNumber(all.gas, 1)} kWh di gas × ${formatNumber(v.cell, 0)}% = <b>${formatNumber(all.back, 1)} kWh</b>`,
      items: [
        { label: 'Listrik untuk elektrolisis', value: formatNumber(all.forGas, 1), unit: 'kWh' },
        { label: 'Listrik untuk menekan gas', value: formatNumber(all.forPress, 1), unit: 'kWh' },
        { label: 'Berat tangki dan isinya', value: formatNumber(all.mass / 0.057, 0), unit: 'kg' },
      ],
      note: `Efisiensi dihitung terhadap seluruh energi hidrogen, 39,4 kWh tiap kg, dan sel bahan bakar tidak bisa melebihi ${formatNumber(LIMIT * 100, 0)}%. Kompresor contoh berefisiensi 50%. Berat tangki memakai contoh 5,7% hidrogen. Ukuran tangki sebanding dengan isinya, alat lain tidak sesuai skala.`,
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
