// Lanjut level: one parcel of air goes through the engine and round the Brayton cycle in the temperature-entropy diagram.
import { AIR, brayton, entropy, idealEfficiency } from '../../../core/physics/jet-engine';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { along, axes, COLORS, core, coreAir, GRAPH, hash, heatColor, niceMax, path, stage } from './view';

interface Values {
  ratio: number;
  hot: number; // K
  parts: number; // %
}

const PLAY = 10;
/** Engine stations 1 to 5: intake, after compressor, burner, turbine, nozzle. */
const STATION = [-100, -20, 28, 62, 100] as const;
const GOING = ['Kompresor memampatkan udara, suhunya naik', 'Bahan bakar terbakar pada tekanan yang hampir tetap', 'Gas memutar turbin, turbin memutar kompresor', 'Sisa energinya menjadi semburan'];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 136, scale: 1, yaw: 0.38, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Mesin jet terbuka dengan suhu di setiap bagian, serta diagram suhu terhadap entropi', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.08, 0.5] });
  let v: Values = { ratio: 30, hot: 1600, parts: 88 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const c = brayton(v.ratio, v.hot, v.parts / 100);
    const runs = c.state === 'runs';
    const temperature = STATION.map((x, i) => [x, runs ? c.t[i] : AIR] as const);

    kit.clear();
    core(view, runs ? time * 7 : 0, time, runs);
    const route = path([[-122, -100, 40], [-100, 60, 55], [60, 126, 50 + c.exit * 0.08]]);
    if (runs) {
      for (let i = 0; i < 34; i += 1) {
        const x = route.at((hash(i) * route.total + time) % route.total);
        view.ball(coreAir(x, hash(i, 5), hash(i, 6) * 2 * Math.PI), 2, heatColor(along(temperature, x)), { bias: 1 });
      }
    }
    // the marked parcel takes the same share of the time in the engine and in the diagram
    const leg = Math.min(3.9999, (4 * time) / PLAY);
    const step = Math.floor(leg);
    const part = leg - step;
    const parcelX = STATION[step] + (STATION[step + 1] - STATION[step]) * part;
    if (runs) view.ball(coreAir(parcelX, 0.5, 1.15), 5.5, '#ffffff', { bias: 500 });
    view.label([-64, 57, 0], 'k-text', 'kompresor');
    view.label([6, 37, 0], 'k-text', 'pembakar');
    view.label([46, 57, 0], 'k-text', 'turbin');
    view.label([98, 37, 0], 'k-text', 'corong');
    if (runs) STATION.forEach((x, i) => view.label([x + [-8, 0, 0, 0, 8][i], i % 2 ? -42 : -60, 0], 'k-text', `${formatNumber(c.t[i], 0)} K`, { fill: heatColor(c.t[i]) }));
    view.paint(kit.layer);

    // where the energy released in turbine and nozzle goes
    if (runs) {
      const width = 226;
      const share = c.compressor / (c.compressor + c.jet);
      kit.rect(12, 238, width * share, 9, COLORS.turbine, COLORS.turbine);
      kit.rect(12 + width * share, 238, width * (1 - share), 9, COLORS.good, COLORS.good);
      kit.text(12, 233, `untuk kompresor ${formatNumber(c.compressor / 1000, 0)}`, 'k-muted');
      kit.text(238, 233, `semburan ${formatNumber(c.jet / 1000, 0)} kJ/kg`, 'k-muted', 'end');
    }

    const sMax = niceMax(Math.max(0.5, ...c.s.slice(0, runs ? 5 : c.state === 'weak' ? 3 : 2).map((s) => s / 1000)));
    const tMax = niceMax(Math.max(v.hot, c.t[1]));
    const { X, Y } = axes(kit, GRAPH, sMax, tMax, 'entropi (kJ/kg K)', 'suhu (K)');
    const spot = (t: number, s: number): [number, number] => [X(Math.max(0, s) / 1000), Y(t)];
    const isobar = (p: number, from: number, to: number) => Array.from({ length: 21 }, (_, i) => from + ((to - from) * i) / 20).map((t) => spot(t, entropy(t, p)));
    const d = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;
    const legs: [number, number][][] = [[spot(c.t[0], c.s[0]), spot(c.t[1], c.s[1])]];
    if (c.state !== 'hot') legs.push(isobar(v.ratio, c.t[1], c.t[2]));
    if (runs) {
      legs.push([spot(c.t[2], c.s[2]), spot(c.t[3], c.s[3])], [spot(c.t[3], c.s[3]), spot(c.t[4], c.s[4])]);
      kit.path(d([...legs.flat(), ...isobar(1, c.t[4], AIR)]), 'none', 0, 'rgba(74,222,128,0.15)');
      kit.path(d(isobar(1, c.t[4], AIR)), COLORS.muted, 1.2);
    }
    legs.forEach((points, i) => kit.path(d(points), [COLORS.compressor, COLORS.warn, COLORS.turbine, COLORS.good][i], 2.2));
    if (runs) {
      const points = legs[step];
      const at = part * (points.length - 1);
      const k = Math.min(points.length - 2, Math.floor(at));
      const mix = (n: 0 | 1) => points[k][n] + (points[k + 1][n] - points[k][n]) * (at - k);
      kit.circle(mix(0), mix(1), 4.5, '#ffffff', '#0f172a');
    }
    if (runs) kit.text(326, 240, 'abu-abu: udara mendingin', 'k-muted', 'middle');

    const efficiency = formatNumber(c.efficiency * 100, 0);
    const status = c.state === 'hot' ? 'Udara mampat sudah melewati batas suhu turbin' : c.state === 'weak' ? 'Turbin tidak kuat memutar kompresor: mesin tidak berjalan' : played === null ? 'Tekan Mulai untuk mengikuti butir putih' : played >= PLAY ? `Dari ${formatNumber(c.heat / 1000, 0)} kJ kalor, ${formatNumber(c.jet / 1000, 0)} kJ menjadi semburan` : GOING[step];
    kit.text(12, 18, runs ? `Efisiensi termal ${efficiency}%` : 'Mesin tidak bisa berjalan', 'k-strong');
    kit.text(388, 18, runs ? `semburan ${formatNumber(c.exit, 0)} m/s` : 'tanpa semburan', 'k-strong', 'end', runs ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `tanpa kerugian ${formatNumber(idealEfficiency(v.ratio) * 100, 0)}%`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', runs ? COLORS.good : COLORS.warn);
    kit.text(200, 288, runs ? 'Suhu di bawah mesin mengikuti urutan bagiannya. Gerak diperlambat.' : 'Coba naikkan suhu turbin atau efisiensi bagiannya.', 'k-muted', 'middle');
    return {
      formulaHtml: `η<sub>ideal</sub> = 1 − r<sup>−(γ − 1)/γ</sup> = <b>${formatNumber(idealEfficiency(v.ratio) * 100, 1)}%</b>, η di sini = <b>${runs ? `${formatNumber(c.efficiency * 100, 1)}%` : 'tidak ada'}</b>`,
      items: [
        { label: 'Suhu setelah kompresor', value: formatNumber(c.t[1], 0), unit: 'K' },
        { label: 'Kerja kompresor', value: formatNumber(c.compressor / 1000, 0), unit: 'kJ/kg' },
        { label: 'Kalor dari bahan bakar', value: runs ? formatNumber(c.heat / 1000, 0) : '–', unit: 'kJ/kg' },
        { label: 'Energi semburan', value: formatNumber(c.jet / 1000, 0), unit: 'kJ/kg' },
      ],
      note: 'Pesawat diam, udara luar 288 K, kalor jenis tetap 1.005 J/(kg K), corong tanpa kerugian. Efisiensi kompresor dan turbin dibuat sama.',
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
