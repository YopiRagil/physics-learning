// Menengah level: current through a Peltier module carries heat from the cold to the hot side, but it also heats the module.
import { bestCurrent, coldest, MODULE, peltier } from '../../../core/physics/thermoelectric';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, moduleBlock, niceMax, stage } from './view';

interface Values {
  current: number; // A
  cold: number; // C
  hot: number; // C
}

const PLAY = 9;
const MOST = 10; // A
const KELVIN = 273.15;
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.45, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Modul Peltier dengan kaki semikonduktor di antara sisi dingin dan panas, dan grafik kalor yang diangkut', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { current: 3, cold: 5, hot: 30 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const current = played === null ? v.current : MOST * (played / PLAY);
    const [tc, th] = [v.cold + KELVIN, v.hot + KELVIN];
    const now = peltier(current, tc, th);
    const works = now.taken > 0;

    kit.clear();
    moduleBlock(view, '#7dd3fc', '#dc2626', time * (0.1 + current * 0.1));
    const down = Math.min(34, Math.abs(now.taken) * 0.7);
    if (down > 3) for (const x of [-36, 0, 36]) view.arrow(works ? [x, 46 + down, 0] : [x, 44, 0], works ? [x, 44, 0] : [x, 46 + down, 0], works ? COLORS.cold : COLORS.bad, 5, { bias: 200 });
    const out = Math.min(38, now.given * 0.35);
    if (out > 3) for (const x of [-36, 0, 36]) view.arrow([x, -42, 0], [x, -44 - out, 0], COLORS.hot, 6, { bias: 200 });
    view.label([-62, 34, 33], 'k-text', `${formatNumber(v.cold, 0)} °C`, { dx: -32, dy: 4, fill: COLORS.cold });
    view.label([-62, -34, 33], 'k-text', `${formatNumber(v.hot, 0)} °C`, { dx: -32, dy: 4, fill: COLORS.hot });
    view.paint(kit.layer);

    const top = peltier(bestCurrent(tc), tc, th).taken;
    const { X, Y } = axes(kit, GRAPH, MOST, niceMax(Math.max(top, 10)), 'arus (A)', 'kalor diangkut (W)');
    const yMax = niceMax(Math.max(top, 10));
    const good = Array.from({ length: 101 }, (_, i) => i / 10).map((i) => ({ i, q: peltier(i, tc, th).taken })).filter((p) => p.q >= 0);
    if (good.length > 1) kit.path(`M ${good.map((p) => `${X(p.i).toFixed(1)} ${Y(p.q).toFixed(1)}`).join(' L ')}`, COLORS.cold, 2.2);
    kit.circle(X(current), Y(Math.min(yMax, Math.max(0, now.taken))), 4.5, works ? '#ffffff' : COLORS.bad, '#0f172a');

    kit.text(12, 18, `Kalor diangkut ${formatFixed(now.taken, 1)} W`, 'k-strong', 'start', works ? COLORS.cold : COLORS.bad);
    kit.text(388, 18, `arus ${formatFixed(current, 1)} A`, 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, `listrik dipakai ${formatFixed(now.power, 1)} W`, 'k-text');
    const over = current > bestCurrent(tc);
    kit.text(200, 272, !works ? 'Kalor yang bocor lebih besar: sisi dingin malah memanas' : over ? 'Arus berlebihan: panas dari hambatan mulai menang' : 'Arus mengangkut kalor dari sisi dingin ke sisi panas', 'k-strong', 'middle', !works ? COLORS.bad : over ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik bergerak: pembawa muatan. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Q = S I T<sub>d</sub> − ½ I² R − K ΔT = ${formatFixed(now.lifted, 1)} − ${formatFixed(now.joule / 2, 1)} − ${formatFixed(now.back, 1)} = <b>${formatFixed(now.taken, 1)} W</b>`,
      items: [
        { label: 'Daya listrik yang dipakai', value: formatFixed(now.power, 1), unit: 'W' },
        { label: 'Kalor yang dibuang di sisi panas', value: formatFixed(now.given, 1), unit: 'W' },
        { label: 'Kalor diangkut tiap watt listrik', value: works && now.power > 0.05 ? formatFixed(now.taken / now.power, 2) : '0', unit: '' },
        { label: 'Suhu terdingin tanpa beban', value: formatFixed(coldest(th) - KELVIN, 0), unit: '°C' },
      ],
      note: `Modul contoh: S = ${formatNumber(MODULE.seebeck, 2)} V/K, R = ${formatNumber(MODULE.resistance, 0)} Ω, kebocoran ${formatNumber(MODULE.leak, 1)} W/K, dianggap tetap. Kedua sisi dianggap dijaga pada suhu yang dipilih.`,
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
