// Menengah level: the ideal cycle. One cylinder with a hot piston on the left, a cold piston on the right and a regenerator between.
import { idealCycle, idealPressure, IDEAL, kelvin } from '../../../core/physics/stirling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, hash, mix, niceMax, part, pathOf, stage, tube } from './view';

interface Values {
  topic: 'cycle' | 'regenerator';
  hot: number; // °C
  cold: number; // °C
  ratio: number;
  effect: number; // %
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const STEP = 2.6; // s for each of the four steps
const [WALL, RADIUS] = [9, 27]; // px: half the regenerator and the bore
const PX = 27 / IDEAL.smallest; // px of cylinder length per m³

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 132, scale: 1, yaw: 0.28, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Siklus Stirling ideal: piston panas, piston dingin, dan regenerator di antaranya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.1, 0.5] });
  let v: Values = { topic: 'cycle', hot: 450, cold: 30, ratio: 2, effect: 80 };
  let played = 0;

  const draw = (): Readout => {
    kit.clear();
    const [hot, cold] = [kelvin(v.hot), kelvin(v.cold)];
    const cycle = idealCycle(hot, cold, v.ratio, v.effect / 100);
    const phase = played / STEP;
    const step = Math.floor(phase) % 4; // 0 squeeze cold, 1 move to hot, 2 expand hot, 3 move to cold
    const u = 0.5 - 0.5 * Math.cos(Math.PI * part(phase));
    const [small, large] = [IDEAL.smallest, IDEAL.smallest * v.ratio];
    const hotVolume = [0, small * u, small * v.ratio ** u, large * (1 - u)][step];
    const coldVolume = [large / v.ratio ** u, small * (1 - u), 0, large * u][step];
    const pressure = idealPressure(hotVolume, coldVolume, hot, cold);

    const hotFace = -WALL - hotVolume * PX;
    const coldFace = WALL + coldVolume * PX;
    const edge = WALL + large * PX + 18;
    const hotTint = mix(COLORS.cold, COLORS.hot, clamp(0.35 + v.hot / 1100));
    // cut-away cylinder, warm at the left end and cool at the right end
    for (const [a, b, color] of [[-edge, -WALL, hotTint], [-WALL, WALL, '#64748b'], [WALL, edge, COLORS.cold]] as const) {
      tube(view, [a, 0, 0], [b, 0, 0], RADIUS + 2, color, { side: 'far', ends: false, bias: -500 });
      view.line(Array.from({ length: 23 }, (_, i) => [a, (RADIUS + 2) * Math.cos((i * Math.PI) / 11), (RADIUS + 2) * Math.sin((i * Math.PI) / 11)]), color, 1.2, { bias: 300, opacity: 0.8 });
    }
    // regenerator: thin plates that hold heat; they are warmest while the gas is on the cold side
    const load = [1, 1 - u, 0, u][step] * (v.effect / 100);
    for (let k = 0; k < 7; k += 1) {
      const x = -WALL + 1.5 + (k * (2 * WALL - 3)) / 6;
      view.face(Array.from({ length: 22 }, (_, i) => [x, RADIUS * Math.cos((i * Math.PI) / 11), RADIUS * Math.sin((i * Math.PI) / 11)]), mix(mix('#1e3a5f', '#3b4a5f', 1 - k / 6), mix(COLORS.hot, '#a16207', k / 6), 0.15 + 0.85 * load), { bias: -100 + k, opacity: v.effect === 0 ? 0.35 : 0.95, stroke: '#0f172a' });
    }
    // gas
    const count = 46;
    const share = hotVolume / hot / (hotVolume / hot + coldVolume / cold);
    for (let i = 0; i < count; i += 1) {
      const inHot = (i + 0.5) / count < share;
      const [from, to] = inHot ? [hotFace + 3, -WALL - 3] : [WALL + 3, coldFace - 3];
      const speed = Math.sqrt((inHot ? hot : cold) / 300) * 0.35;
      const w = Math.abs(2 * part(hash(i) + played * speed * (0.6 + hash(i + 9))) - 1);
      const turn = hash(i + 40) * 2 * Math.PI + played * 0.4;
      const r = (RADIUS - 5) * Math.sqrt(hash(i + 80));
      view.ball([from + Math.max(0, to - from) * w, r * Math.cos(turn), r * Math.sin(turn)], 2.4, inHot ? COLORS.hot : COLORS.cold, { bias: 100 });
    }
    // pistons and rods
    tube(view, [hotFace - 11, 0, 0], [hotFace, 0, 0], RADIUS, COLORS.metal, { bias: 0 });
    tube(view, [hotFace - 34, 0, 0], [hotFace - 11, 0, 0], 5, COLORS.rod, { bias: -50 });
    tube(view, [coldFace, 0, 0], [coldFace + 11, 0, 0], RADIUS, COLORS.metal, { bias: 0 });
    tube(view, [coldFace + 11, 0, 0], [coldFace + 34, 0, 0], 5, COLORS.rod, { bias: 200 });
    // heat arrows: in at the hot side, out at the cold side
    if (step === 2) for (const dx of [0.3, 0.7]) view.arrow([-WALL - large * PX * dx, -RADIUS - 34, 0], [-WALL - large * PX * dx, -RADIUS - 8, 0], COLORS.hot, 5, { bias: 600 });
    if (step === 0) for (const dx of [0.3, 0.7]) view.arrow([WALL + large * PX * dx, -RADIUS - 8, 0], [WALL + large * PX * dx, -RADIUS - 34, 0], COLORS.cold, 5, { bias: 600 });
    view.label([-edge * 0.6, RADIUS, 0], 'k-text', `panas ${v.hot} °C`, { dy: -14, fill: COLORS.hot });
    view.label([edge * 0.6, RADIUS, 0], 'k-text', `dingin ${v.cold} °C`, { dy: -14, fill: COLORS.cold });
    view.label([0, -RADIUS - 30, 0], 'k-text', 'regenerator', { dy: 12, fill: COLORS.store });
    view.line([[0, -RADIUS - 28, 0], [0, -RADIUS - 4, 0]], COLORS.store, 1, { bias: 700 });
    view.paint(kit.layer);

    // heat of one turn as bars under the picture
    const bars: [string, number, string][] = [['kalor dari pemanas', cycle.hotHeat + cycle.extra, COLORS.hot], ['usaha', cycle.work, COLORS.good]];
    bars.forEach(([name, value, color], i) => {
      const y = 218 + i * 18;
      kit.text(108, y + 8, name, 'k-muted', 'end');
      kit.rect(113, y, (value / 1000) * 110, 10, color, 'none', 2);
      kit.text(117 + (value / 1000) * 110, y + 9, `${formatNumber(value, 0)} J`, 'k-muted');
    });

    const percent = (x: number) => formatNumber(x * 100, 1);
    if (v.topic === 'cycle') {
      const top = niceMax(idealPressure(small, 0, hot, cold) / 1000);
      const { X, Y } = axes(kit, GRAPH, niceMax(large * 1000), top, 'volume (liter)', 'tekanan (kPa)');
      const curve = (t: number, back = false): [number, number][] => Array.from({ length: 25 }, (_, i) => {
        const volume = small * v.ratio ** ((back ? 24 - i : i) / 24);
        return [X(volume * 1000), Y(idealPressure(volume, 0, t, cold) / 1000)];
      });
      const [upper, lower] = [curve(hot), curve(cold, true)];
      kit.path(`${pathOf([...upper, ...lower])} Z`, 'none', 0, 'rgba(74,222,128,0.18)');
      kit.path(pathOf([upper[24], lower[0]]), COLORS.store, 2.2);
      kit.path(pathOf([lower[24], upper[0]]), COLORS.store, 2.2);
      kit.path(pathOf(upper), COLORS.hot, 2.4);
      kit.path(pathOf(lower), COLORS.cold, 2.4);
      kit.circle(X((hotVolume + coldVolume) * 1000), Y(pressure / 1000), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'luas hijau: usaha', 'k-text', 'middle', COLORS.good);
      kit.text(332, 254, 'ungu: lewat regenerator', 'k-text', 'middle', COLORS.store);
    } else {
      const { X, Y } = axes(kit, GRAPH, 100, 100, 'kerja regenerator (%)', 'efisiensi (%)');
      kit.line(X(0), Y(cycle.carnot * 100), X(100), Y(cycle.carnot * 100), COLORS.mark, 1.2, '4 3');
      kit.path(pathOf(Array.from({ length: 41 }, (_, i) => [X(i * 2.5), Y(idealCycle(hot, cold, v.ratio, i / 40).efficiency * 100)])), COLORS.good, 2.4);
      kit.circle(X(v.effect), Y(cycle.efficiency * 100), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'hijau: mesin ini', 'k-text', 'middle', COLORS.good);
      kit.text(332, 254, `kuning: Carnot ${percent(cycle.carnot)}%`, 'k-text', 'middle', COLORS.mark);
    }

    kit.text(12, 18, `Usaha ${formatNumber(cycle.work, 1)} J tiap siklus`, 'k-strong');
    kit.text(388, 18, `efisiensi ${percent(cycle.efficiency)}%`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `regenerator mengembalikan ${v.effect}% kalor simpanan`, 'k-text');
    const words: [string, string][] = [
      ['1. Ditekan di sisi dingin, kalornya dibuang', COLORS.cold],
      [v.effect === 0 ? '2. Pindah ke sisi panas, dipanaskan pemanas saja' : v.effect === 100 ? '2. Pindah ke sisi panas, dipanaskan regenerator' : '2. Pindah ke sisi panas, dibantu regenerator', COLORS.store],
      ['3. Memuai di sisi panas dan mengerjakan usaha', COLORS.hot],
      [v.effect === 0 ? '4. Kembali ke sisi dingin, kalornya terbuang' : '4. Kembali ke sisi dingin, menitipkan kalor', COLORS.store],
    ];
    kit.text(200, 272, words[step][0], 'k-strong', 'middle', words[step][1]);
    kit.text(200, 288, 'Gas yang sama dipakai terus. Gerak pistonnya diidealkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `W = n R (T<sub>p</sub> − T<sub>d</sub>) ln r = <b>${formatNumber(cycle.work, 1)} J</b>,&nbsp; η = W / Q<sub>pemanas</sub> = <b>${percent(cycle.efficiency)}%</b>`,
      items: [
        { label: 'Kalor untuk memuai', value: formatNumber(cycle.hotHeat, 1), unit: 'J' },
        { label: 'Kalor tambahan dari pemanas di langkah 2', value: formatNumber(cycle.extra, 1), unit: 'J' },
        { label: 'Batas Carnot', value: percent(cycle.carnot), unit: '%' },
      ],
      note: 'Contoh: 0,04 mol udara, volume terkecil 0,5 liter. Gesekan dan kebocoran kalor tidak dihitung.',
    };
  };

  return {
    update(values) {
      v = values;
      played = 0;
      return draw();
    },
    tick(dt) {
      played += dt;
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
