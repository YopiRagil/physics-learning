// Lanjut level: moist air is pushed over a mountain. It cools at the dry rate up to the cloud base, more slowly inside the cloud, and
// warms at the dry rate on the way down, so it arrives warmer and drier than it left (foehn).
import { crossMountain, DRY_LAPSE, type AirSample, type Crossing } from '../../../core/physics/humidity';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  temperature: number;
  humidity: number;
  top: number;
}

const HALF = 104;
const DEPTH = 80;
/** Pixels per metre of height. */
const SCALE = 0.036;
/** The parcel is drawn this far above the slope. */
const LIFT = 20;
const RUN = 12;
const GRAPH = { x: 296, y: 62, width: 92, height: 140, highest: 3500 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 196, scale: 1, yaw: 0.3, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Udara lembap naik melewati gunung, membentuk awan dan hujan, lalu turun di sisi lain; grafik suhu terhadap ketinggian', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { temperature: 30, humidity: 70, top: 2500 };
  let crossing!: Crossing;
  let time: number | null = null; // null: the finished picture

  const draw = (): Readout => {
    const { up, down, cloudBase, condensed } = crossing;
    const path: AirSample[] = [...up, ...down.slice(1)];
    const part = time === null ? 1 : Math.min(1, time / RUN);
    const index = Math.round(part * (path.length - 1));
    const now = path[index];
    const rising = index < up.length;
    const peak = up[up.length - 1];
    const lee = down[down.length - 1];
    const reached = rising ? now.height : v.top;
    /** Point above the slope: `side` is -1 before the top and +1 behind it. */
    const above = (height: number, side: number, lift = LIFT, z = 0): Vec3 => [side * HALF * (1 - height / v.top), height * SCALE + lift, z];

    kit.clear();
    view.face([[-HALF - 26, 0, -DEPTH / 2 - 10], [HALF + 26, 0, -DEPTH / 2 - 10], [HALF + 26, 0, DEPTH / 2 + 10], [-HALF - 26, 0, DEPTH / 2 + 10]], '#1f3a2b', { bias: -500 });
    view.prism([[-HALF, 0], [HALF, 0], [0, v.top * SCALE]], 0, DEPTH, COLORS.rock);
    if (cloudBase !== null && reached >= cloudBase) {
      const span = reached - cloudBase;
      const puffs = 4 + Math.round((9 * span) / GRAPH.highest);
      for (let i = 0; i < puffs * 3; i += 1) {
        const height = cloudBase + (span * (i % puffs)) / Math.max(1, puffs - 1);
        view.ball(above(height, -1, 25 + 5 * ((i * 0.618) % 1), (Math.floor(i / puffs) - 1) * 27), 9 + 3 * ((i * 0.755) % 1), '#e2e8f0', { opacity: 0.7, bias: 60 });
      }
      if (condensed > 0.3) {
        for (let i = 0; i < 6 + condensed * 3; i += 1) {
          const height = cloudBase + span * ((i * 0.618034) % 1);
          const fall = ((i * 0.37 + (time ?? 0) * 1.4) % 1) * 17;
          const from = above(height, -1, 21 - fall, ((i * 0.755) % 1) * DEPTH - DEPTH / 2);
          view.line([from, [from[0], from[1] - 5, from[2]]], COLORS.water, 1.6, { bias: 80 });
        }
      }
    }
    view.line([above(0, -1), above(v.top, -1), above(0, 1)], COLORS.point, 1.2, { dash: '4 4', bias: 100 });
    const place = above(now.height, rising ? -1 : 1);
    view.ball(place, 7, now.temperature >= v.temperature ? COLORS.warm : COLORS.point, { bias: 200 });
    view.label(place, 'k-strong', `${formatFixed(now.temperature, 1)} °C`, { dy: -13 });
    if (index > 0) view.label([-HALF, 0, DEPTH / 2], 'k-text', `${formatFixed(v.temperature, 1)} °C`, { dy: 16 });
    view.paint(kit.layer);

    // temperature against height
    const known = [v.temperature, peak.temperature, lee.temperature];
    const [low, high] = [Math.floor((Math.min(...known) - 1) / 10) * 10, Math.ceil((Math.max(...known) + 1) / 10) * 10];
    const gx = (t: number) => GRAPH.x + ((t - low) / (high - low)) * GRAPH.width;
    const gy = (height: number) => GRAPH.y + GRAPH.height * (1 - height / GRAPH.highest);
    kit.text(GRAPH.x - 26, GRAPH.y - 12, 'ketinggian (km)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const mark of [1, 2, 3]) kit.text(GRAPH.x - 5, gy(mark * 1000) + 3.5, String(mark), 'k-muted', 'end');
    for (const mark of [low, (low + high) / 2, high]) kit.text(gx(mark), GRAPH.y + GRAPH.height + 14, formatNumber(mark, 0), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'suhu (°C)', 'k-muted', 'middle');
    if (cloudBase !== null) {
      kit.line(GRAPH.x, gy(cloudBase), GRAPH.x + GRAPH.width, gy(cloudBase), '#e2e8f0', 1, '3 3');
      kit.text(GRAPH.x + GRAPH.width, gy(cloudBase) - 4, 'dasar awan', 'k-muted', 'end');
    }
    const trace = (samples: AirSample[], color: string) => {
      if (samples.length > 1) kit.path(`M ${samples.map((s) => `${gx(s.temperature).toFixed(1)} ${gy(s.height).toFixed(1)}`).join(' L ')}`, color, 2);
    };
    trace(up.slice(0, index + 1), COLORS.cold);
    if (!rising) trace(down.slice(0, index - up.length + 2), COLORS.warm);
    kit.circle(gx(now.temperature), gy(now.height), 4, COLORS.point, '#0f172a');

    kit.text(12, 18, `Gunung ${formatNumber(v.top, 0)} m`, 'k-strong');
    kit.text(388, 18, `kelembapan ${formatNumber(now.humidity, 0)}%`, 'k-text', 'end');
    const gain = lee.temperature - v.temperature;
    kit.text(200, 272, condensed < 0.005 ? 'Tidak ada awan: suhu kembali seperti semula' : `Di balik gunung ${formatFixed(gain, 1)} °C lebih hangat dan lebih kering`, 'k-strong', 'middle', condensed < 0.005 ? undefined : COLORS.warm);
    kit.text(200, 288, 'Geser gambar untuk memutar. Tinggi gunung dilebihkan terhadap lebarnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `Γ kering = g / c<sub>p</sub> = <b>${formatFixed(DRY_LAPSE * 1000, 2)} °C/km</b>; di dalam awan rata-rata <b>${
        cloudBase === null || v.top - cloudBase < 1 ? '–' : `${formatFixed(((up[cloudBase / 10].temperature - peak.temperature) / (v.top - cloudBase)) * 1000, 2)} °C/km`
      }</b>`,
      items: [
        { label: 'Dasar awan', value: cloudBase === null ? 'tidak terbentuk' : formatNumber(cloudBase, 0), unit: cloudBase === null ? '' : 'm' },
        { label: 'Suhu di puncak', value: formatFixed(peak.temperature, 1), unit: '°C' },
        { label: 'Suhu di kaki sisi lain', value: formatFixed(lee.temperature, 1), unit: '°C' },
        { label: 'Kelembapan di kaki sisi lain', value: formatNumber(lee.humidity, 0), unit: '%' },
        { label: 'Air yang menjadi hujan', value: formatFixed(condensed, 2), unit: 'g per kg udara' },
      ],
      note: 'Semua air yang mengembun dianggap jatuh sebagai hujan sebelum puncak, dan udara tidak bercampur dengan sekitarnya. Karena itu pemanasannya adalah batas atas. Pembentukan es tidak dihitung.',
      done: time !== null && time >= RUN,
    };
  };

  return {
    update(values) {
      v = values;
      crossing = crossMountain(v.temperature, v.humidity, v.top);
      time = null;
      return draw();
    },
    tick(dt) {
      time = time === null || time >= RUN ? dt : time + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
