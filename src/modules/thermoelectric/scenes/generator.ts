// Lanjut level: the same module turned around makes electricity from heat. The material decides how close it gets to Carnot.
import { generator } from '../../../core/physics/thermoelectric';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, heatColor, moduleBlock, niceMax, stage } from './view';

interface Values {
  hot: number; // C
  cold: number; // C
  zt: number;
  ratio: number; // load / internal resistance
}

const KELVIN = 273.15;
const HEAT = 100; // W put in
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 146, scale: 1, yaw: 0.45, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Generator termoelektrik yang dipanaskan dari atas dan menyalakan lampu, dan grafik efisiensi terhadap beban', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { hot: 300, cold: 30, zt: 1, ratio: 1 };
  let time = 0;

  const draw = (): Readout => {
    const [th, tc] = [v.hot + KELVIN, v.cold + KELVIN];
    const now = generator(th, tc, v.zt, v.ratio);
    const watts = HEAT * now.efficiency;

    kit.clear();
    moduleBlock(view, heatColor(0.35 + v.hot / 1500), '#38bdf8', time * (0.1 + 3 * now.efficiency));
    for (const x of [-40, 0, 40]) {
      view.arrow([x, 78, 0], [x, 44, 0], COLORS.hot, 7, { bias: 200 });
      const rest = 32 * (1 - now.efficiency);
      view.arrow([x, -42, 0], [x, -42 - rest, 0], COLORS.cold, 6, { bias: 200 });
    }
    // wires to a lamp in front
    view.line([[-62, -26, 33], [-84, -26, 44], [-84, -58, 44], [-70, -58, 44]], '#94a3b8', 2.2, { bias: 210 });
    view.line([[62, -26, 33], [78, -26, 44], [78, -58, 44], [-70, -58, 44]], '#94a3b8', 2.2, { bias: 209 });
    const glow = Math.min(1, watts / 25) ** 0.6;
    view.ball([-78, -58, 44], 10 + 16 * glow, '#facc15', { opacity: 0.12 + 0.3 * glow, bias: 220 });
    view.ball([-78, -58, 44], 8, glow > 0.6 ? '#fde047' : glow > 0.3 ? '#ca8a04' : '#713f12', { bias: 230 });
    view.paint(kit.layer);

    const percent = (ratio: number) => 100 * generator(th, tc, v.zt, ratio).efficiency;
    const yMax = niceMax(100 * now.best * 1.15);
    const { X, Y } = axes(kit, GRAPH, 5, yMax, 'beban / hambatan dalam', 'efisiensi (%)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 20).map((m) => `${X(m).toFixed(1)} ${Y(percent(m)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2.2);
    kit.line(X(now.bestRatio), Y(0), X(now.bestRatio), Y(100 * now.best), COLORS.warn, 1, '4 4');
    kit.circle(X(v.ratio), Y(100 * now.efficiency), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Efisiensi ${formatFixed(100 * now.efficiency, 1)}%`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `${formatNumber(v.hot, 0)} °C ke ${formatNumber(v.cold, 0)} °C`, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, `100 W kalor memberi ${formatFixed(watts, 1)} W listrik`, 'k-text');
    const near = now.efficiency > 0.97 * now.best;
    kit.text(200, 272, near ? 'Beban sudah cocok dengan modulnya' : v.ratio < now.bestRatio ? 'Beban terlalu kecil: energi habis di dalam modul' : 'Beban terlalu besar: arusnya terlalu sedikit', 'k-strong', 'middle', near ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: kalor masuk. Biru: kalor terbuang. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `η<sub>maks</sub> = (ΔT / T<sub>p</sub>) (√(1 + ZT) − 1) / (√(1 + ZT) + T<sub>d</sub>/T<sub>p</sub>) = <b>${formatFixed(100 * now.best, 1)}%</b>`,
      items: [
        { label: 'Efisiensi sekarang', value: formatFixed(100 * now.efficiency, 1), unit: '%' },
        { label: 'Batas Carnot', value: formatFixed(100 * now.carnot, 1), unit: '%' },
        { label: 'Bagian dari batas Carnot', value: formatFixed((100 * now.best) / now.carnot, 0), unit: '%' },
        { label: 'Beban terbaik dibagi hambatan dalam', value: formatFixed(now.bestRatio, 2), unit: '' },
      ],
      note: 'Sifat bahan dianggap sama di semua suhu. ZT sekitar 1 lazim untuk bahan yang dipakai sekarang; nilai di atas 2 baru dicapai di laboratorium. Generator sungguhan lebih rendah karena kalor juga hilang di penukar panasnya.',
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
