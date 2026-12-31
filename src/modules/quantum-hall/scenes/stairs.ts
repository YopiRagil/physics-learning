// Dasar level: a plate between two magnet rings. The field is turned up while a meter reads the sideways (Hall) resistance: a thick
// plate gives a straight line, a very thin cold sheet a staircase whose steps do not depend on the sample.
import { formatNumber } from '../../../core/format';
import { isFlat, onStep, ordinary, R_K } from '../../../core/physics/quantum-hall';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { clamp, COLORS, curves, DENSITY, graph, legend, measured, meter, ohms, part, plate, runner, stage, texts } from './view';

interface Values {
  sheet: 'thin' | 'thick';
  sample: string; // electrons per square metre in 1e15
  field: number; // T
  heat: number; // K
}

const RAMP = 8; // s on screen to turn the magnet up
const END = 10;
const SAMPLES: [string, string][] = [['4', 'A'], ['5', 'B'], ['6', 'C']];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Keping di antara dua cincin magnet, meter hambatan Hall, dan grafik hambatan terhadap medan magnet', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.35, pitch: [0.25, 1] });
  const curveOf = curves();

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    const thin = v.sheet === 'thin';
    const density = Number(v.sample) * DENSITY;
    const field = v.field * clamp(time / RAMP);
    const hall = thin ? measured(density, field, v.heat).hall : ordinary(density, field);
    const name = SAMPLES.find(([id]) => id === v.sample)?.[1] ?? '';

    plate(view, field, thin ? COLORS.plate : COLORS.thick, thin ? 3 : 26);
    const crowd = Math.round(clamp(hall / 16000) * 8);
    for (let k = 0; k < crowd; k += 1) {
      const x = -76 + ((k * 5) % 8) * 21.7;
      view.ball([x, 4, -40], 3.4, COLORS.electron, { bias: 120 });
    }
    for (let lane = 0; lane < 4; lane += 1) for (let k = 0; k < 4; k += 1) {
      const u = part(k / 4 + lane * 0.13 + time * 0.11);
      view.ball([80 - 160 * u, thin ? 3 : -3, -26 + lane * 20], 3.4, COLORS.electron, { bias: 100 });
    }
    view.arrow([-116, -1, 0], [-88, -1, 0], COLORS.idle, 3, { bias: 30 });
    view.label([-116, -1, 0], 'k-muted', 'arus', { dy: -8, dx: 4 });
    view.label([60, 6 + 4 * field, -26], 'k-muted', 'medan', { dy: -5, fill: '#c4b5fd' });
    view.paint(kit.layer);
    meter(kit, 20, 92, 'medan magnet', `${formatNumber(field, 1)} T`, '#c4b5fd');
    meter(kit, 122, 116, 'hambatan Hall', field < 0.05 ? '0 Ω' : ohms(hall), COLORS.hall);

    const { X, Y, curve, dot } = graph(kit, [0, 10], [0, 16], [[0, '0'], [5, '5'], [10, '10']], [[0, '0'], [R_K / 6000, '4,3'], [R_K / 4000, '6,5'], [R_K / 2000, '12,9']], 'medan (T)', 'hambatan Hall (kΩ)');
    for (const nu of [2, 4, 6]) kit.line(X(0), Y(R_K / nu / 1000), X(10), Y(R_K / nu / 1000), '#475569', 1, '2 3');
    if (thin) for (const [id] of SAMPLES) if (id !== v.sample) kit.path(curve(curveOf(Number(id) * DENSITY, v.heat).hall), '#7c6a3a', 1.2);
    kit.path(curve([[0, 0], [10, ordinary(density, 10) / 1000]]), COLORS.plain, thin ? 1 : 2.4);
    if (thin) kit.path(curve(curveOf(density, v.heat).hall), COLORS.hall, 2.4);
    dot(field, hall / 1000);
    legend(kit, 0, thin ? `kuning: lembar ${name}` : `keping ${name}`, thin ? COLORS.hall : COLORS.idle);
    legend(kit, 1, thin ? 'abu-abu: garis biasa' : 'garis lurus');

    const step = thin && field >= 1 ? onStep(density, field, v.heat) : null;
    const widest = v.sample === '6' ? 4 : 2; // widest step whose middle lies below 10 T
    const flat = isFlat(density, widest, v.heat);
    const status = !thin ? 'Garis lurus: medan dua kali, hambatan dua kali' : !flat ? 'Terlalu hangat: tidak ada anak tangga yang datar' : step ? `Di anak tangga ${ohms(R_K / step)}: nilainya tidak ikut naik` : field < 1 ? 'Medan masih lemah: anak tangganya terlalu rapat' : 'Di antara dua anak tangga: nilainya sedang naik';
    texts(kit, thin ? `Lembar sangat tipis ${name}` : `Keping tebal ${name}`, thin ? `${v.heat} K` : 'suhu ruang', thin ? `${formatNumber(v.heat - 273.15, 0).replace('-', '−')} °C, ${v.sample} × 10¹⁵ elektron tiap m²` : `${v.sample} × 10¹⁵ elektron tiap m² (contoh)`, status, 'Ukuran, banyaknya elektron, dan gerakannya hanya gambaran.', !thin ? COLORS.idle : step && flat ? COLORS.good : COLORS.warn, thin ? '#7dd3fc' : COLORS.idle);
    return {
      formulaHtml: `hambatan Hall = tegangan ke samping ÷ arus = <b>${field < 0.05 ? '0 Ω' : ohms(hall)}</b>`,
      items: [
        { label: 'Medan magnet', value: formatNumber(field, 1), unit: 'T' },
        { label: 'Menurut garis lurus', value: field < 0.05 ? '0 Ω' : ohms(ordinary(density, field)) },
        { label: 'Anak tangga terdekat', value: thin && field >= 1 ? ohms(R_K / (2 * Math.max(1, Math.round(R_K / hall / 2)))) : '–' },
      ],
      note: 'Bahan contoh: galium arsenida. Model sederhana dengan elektron berpasangan, jadi hanya anak tangga bernomor genap yang muncul. Kenaikan medan ditayangkan dalam 8 detik; magnet sungguhan jauh lebih lambat.',
    };
  };

  const { scene, redraw } = runner<Values>({ sheet: 'thin', sample: '4', field: 8, heat: 2 }, () => RAMP, END, draw, () => orbit.reset(), kit.destroy);
  return scene;
}
