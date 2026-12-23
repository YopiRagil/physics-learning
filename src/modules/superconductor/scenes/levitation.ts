// Dasar level: a plate is cooled. Below its critical temperature the resistance vanishes and the plate pushes a magnet away.
import { COOLANTS, floatHeight, PLATES, type CoolantKey, type PlateKey } from '../../../core/physics/superconductor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  plate: PlateKey;
  coolant: CoolantKey;
  side: number; // mm
}

const ROOM = 293;
const PLAY = 9;
const COOL = 7; // s on screen until the plate is as cold as the liquid
const PX = 4; // px per mm
const GRAPH = { x: 262, y: 78, width: 122, height: 112 };

/** Schematic resistance compared with room temperature. */
const resistance = (t: number, tc: number) => (t < tc ? 0 : 0.12 + 0.88 * (t / ROOM));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 188, scale: 1, yaw: 0.4, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Magnet kecil di atas pelat yang didinginkan, dan grafik hambatan listrik terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { plate: 'ybco', coolant: 'nitrogen', side: 5 };
  let played: number | null = null; // null: already cold

  /** Temperature falls evenly on the logarithmic axis. */
  const temperatureAt = (s: number) => ROOM * (COOLANTS[v.coolant].t / ROOM) ** Math.min(1, s / COOL);

  const draw = (): Readout => {
    const { name, tc } = PLATES[v.plate];
    const coolant = COOLANTS[v.coolant];
    const s = played ?? PLAY;
    const t = temperatureAt(s);
    const works = coolant.t < tc;
    const passed = works ? COOL * (Math.log(ROOM / tc) / Math.log(ROOM / coolant.t)) : Infinity;
    // rises and swings a little before it rests
    const since = s - passed;
    const rise = since <= 0 ? 0 : played === null ? 1 : 1 - Math.exp(-2.4 * since) * Math.cos(6 * since);
    const middle = floatHeight(v.side / 1000) * 1000;
    const rest = v.side / 2;
    const height = rest + (middle - rest) * rise;
    const cold = t < tc;

    kit.clear();
    // tray with the cooling liquid, then the plate
    view.cylinder([0, -22, 0], 88, 14, '#1e3a5f', { bias: -200, top: '#7dd3fc' });
    view.cylinder([0, -16, 0], 58, 16, COLORS.plate, { bias: -100, top: cold ? '#155e75' : '#64748b' });
    if (played !== null && played < COOL) {
      for (let i = 0; i < 9; i += 1) {
        const a = i * 2.4;
        const up = (s * 16 + i * 13) % 46;
        view.ball([74 * Math.cos(a), -6 + up, 74 * Math.sin(a)], 5 + up / 10, '#cbd5e1', { opacity: 0.28 * (1 - up / 46) });
      }
    }
    const side = v.side * PX;
    const y = height * PX;
    const half: Vec3 = [side / 2, side, side];
    view.box([-side / 4, y, 0], half, COLORS.north, { bias: 40 });
    view.box([side / 4, y, 0], half, COLORS.south, { bias: 41 });
    // field lines of the magnet; above the cold plate they are pressed together and stay outside
    for (const turn of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
      const line: Vec3[] = Array.from({ length: 25 }, (_, i) => {
        const a = (Math.PI * i) / 24;
        const out = 34 * Math.sin(a) + side * 0.3;
        const drop = y + out * Math.cos(turn);
        return [-Math.cos(a) * (side / 2 + 12 * Math.sin(a)), cold ? Math.max(2.5, drop) : drop, out * Math.sin(turn)];
      });
      view.line(line, COLORS.field, 1.1, { opacity: 0.75, bias: 30 });
    }
    if (rise > 0.5) {
      view.line([[side / 2 + 18, 0, 0], [side / 2 + 18, y, 0]], '#ffffff', 1, { dash: '3 3', bias: 60 });
      view.label([side / 2 + 18, y / 2, 0], 'k-text', `${formatFixed(height, 1)} mm`, { dx: 6, dy: 4, anchor: 'start' });
    }
    view.paint(kit.layer);

    // logarithmic temperature axis from 3 K to 300 K
    const X = (k: number) => GRAPH.x + (Math.log10(k / 3) / 2) * GRAPH.width;
    const Y = (r: number) => GRAPH.y + GRAPH.height * (1 - r);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 8, GRAPH.y - 12, 'hambatan listrik', 'k-muted');
    kit.text(GRAPH.x - 5, Y(0) + 3.5, '0', 'k-muted', 'end');
    for (const k of [3, 30, 300]) kit.text(X(k), Y(0) + 14, String(k), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, Y(0) + 28, 'suhu (K)', 'k-muted', 'middle');
    const normal = Array.from({ length: 41 }, (_, i) => tc * (300 / tc) ** (i / 40)).map((k) => `${X(k).toFixed(1)} ${Y(resistance(k, 0)).toFixed(1)}`);
    kit.path(`M ${X(3)} ${Y(0)} L ${X(tc).toFixed(1)} ${Y(0)} L ${normal.join(' L ')}`, COLORS.warm, 2.2);
    kit.circle(X(t), Y(resistance(t, tc)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${name}: ${formatNumber(t, t < 20 ? 1 : 0)} K`, 'k-strong', 'start', cold ? COLORS.cold : COLORS.warm);
    kit.text(388, 18, `${formatNumber(t - 273.15, 0)} °C`, 'k-text', 'end');
    kit.text(12, 34, `suhu kritis ${formatNumber(tc, 2)} K, didinginkan ${coolant.name}`, 'k-text');
    const status = cold ? 'Superkonduktor: hambatannya nol, magnet melayang' : works ? 'Masih penghantar biasa: magnet diam di atas pelat' : `${coolant.name[0].toUpperCase()}${coolant.name.slice(1)} kurang dingin untuk bahan ini`;
    kit.text(200, 272, status, 'k-strong', 'middle', cold ? COLORS.good : works ? undefined : COLORS.bad);
    kit.text(200, 288, 'Biru: garis medan magnet. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: works ? `${formatNumber(coolant.t, 1)} K &lt; T<sub>c</sub> = ${formatNumber(tc, 2)} K → <b>superkonduktor</b>` : `${formatNumber(coolant.t, 1)} K &gt; T<sub>c</sub> = ${formatNumber(tc, 2)} K → <b>penghantar biasa</b>`,
      items: [
        { label: 'Suhu kritis', value: `${formatNumber(tc, 2)} K; ${formatNumber(tc - 273.15, 0)}`, unit: '°C' },
        { label: 'Suhu pendingin', value: `${formatNumber(coolant.t, 1)} K; ${formatNumber(coolant.t - 273.15, 0)}`, unit: '°C' },
        { label: 'Tinggi tengah magnet', value: formatFixed(works ? middle : rest, 1), unit: 'mm' },
        { label: 'Celah di bawah magnet', value: formatFixed(works ? middle - rest : 0, 1), unit: 'mm' },
      ],
      note: 'Tinggi dihitung untuk penolak medan yang sempurna dan pelat yang luas, dengan magnet neodimium contoh (1,2 T). Pelat YBCO sungguhan juga menjepit sebagian garis medan, sehingga magnetnya terkunci di tempat. Bentuk kurva hambatan disederhanakan.',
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
