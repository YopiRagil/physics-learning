// Menengah level: air touching a cold glass. On the saturation curve its state moves left until it meets the curve (the dew point);
// from there it follows the curve down while the lost vapour becomes drops on the glass.
import { dewPoint, saturationPressure } from '../../../core/physics/humidity';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  air: number;
  humidity: number;
  glass: number;
}

const GLASS = { radius: 40, height: 118 };
const COOLING = 7;
const RUN = 9;
/** Drops drawn per hPa of vapour pressure lost, illustrative. */
const DROPS_PER_HPA = 3;
const GRAPH = { x: 196, y: 48, width: 190, height: 176, warmest: 40, most: 70 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 82, cy: 212, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Gelas dingin dengan tetes embun, dan kurva tekanan uap jenuh dengan keadaan udara di dekat gelas', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { air: 30, humidity: 70, glass: 5 };
  let time: number | null = null; // null: the finished picture

  const draw = (): Readout => {
    const pressure = (v.humidity / 100) * saturationPressure(v.air);
    const dew = dewPoint(pressure);
    const wet = v.glass < dew;
    const cools = v.glass < v.air;
    const part = time === null ? 1 : Math.min(1, time / COOLING);
    const now = cools ? v.air + (v.glass - v.air) * part : v.air;
    const nowPressure = Math.min(pressure, saturationPressure(now));
    const left = Math.min(pressure, saturationPressure(v.glass));

    kit.clear();
    view.cylinder([0, -6, 0], 62, 6, '#334155');
    view.cylinder([0, 0, 0], GLASS.radius, GLASS.height * 0.86, v.glass < 15 ? '#3b82f6' : '#64748b', { opacity: 0.75 });
    const rim = (level: number): Vec3[] => Array.from({ length: 33 }, (_, i) => [GLASS.radius * Math.cos((i * Math.PI) / 16), level, GLASS.radius * Math.sin((i * Math.PI) / 16)]);
    view.line(rim(GLASS.height), '#e2e8f0', 2, { bias: 200 });
    for (const side of [0, Math.PI]) {
      const [x, z] = [GLASS.radius * Math.cos(camera.yaw + side), GLASS.radius * Math.sin(camera.yaw + side)];
      view.line([[x, 0, z], [x, GLASS.height, z]], '#e2e8f0', 1.5);
    }
    const axis = view.at([0, 0, 0]).depth;
    const count = Math.round((pressure - nowPressure) * DROPS_PER_HPA);
    for (let i = 0; i < count; i += 1) {
      const angle = i * 2.399963; // golden angle: evenly spread
      const [x, z] = [GLASS.radius * Math.cos(angle), GLASS.radius * Math.sin(angle)];
      if (view.at([x, 0, z]).depth < axis + 4) continue; // on the far side
      const grown = Math.min(1, (count - i) / 12);
      view.ball([x, 6 + ((i * 0.754878) % 1) * (GLASS.height * 0.82 - 8), z], 1 + 1.7 * grown, COLORS.water, { bias: 300 });
    }
    view.label([0, GLASS.height, 0], 'k-strong', `gelas ${v.glass} °C`, { dy: -20 });
    view.paint(kit.layer);

    const gx = (t: number) => GRAPH.x + (t / GRAPH.warmest) * GRAPH.width;
    const gy = (p: number) => GRAPH.y + GRAPH.height * (1 - p / GRAPH.most);
    kit.text(GRAPH.x - 24, GRAPH.y - 10, 'Tekanan uap (hPa)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const mark of [0, 10, 20, 30, 40]) kit.text(gx(mark), GRAPH.y + GRAPH.height + 14, String(mark), 'k-muted', 'middle');
    for (const mark of [20, 40, 60]) kit.text(GRAPH.x - 5, gy(mark) + 3.5, String(mark), 'k-muted', 'end');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'suhu (°C)', 'k-muted', 'middle');
    const curve = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => {
      const t = from + ((to - from) * i) / 40;
      return `${gx(t).toFixed(1)} ${gy(saturationPressure(t)).toFixed(1)}`;
    }).join(' L ');
    kit.path(`M ${curve(0, 38.9)}`, COLORS.limit, 2);
    kit.text(gx(27), gy(saturationPressure(33)), 'jenuh (100%)', 'k-text', 'end', COLORS.limit);
    kit.line(gx(dew), gy(pressure), gx(dew), GRAPH.y + GRAPH.height, COLORS.cold, 1, '3 3');
    kit.line(gx(v.air), gy(pressure), gx(Math.max(dew, now)), gy(pressure), COLORS.point, 2);
    if (now < dew) kit.path(`M ${curve(dew, now)}`, COLORS.water, 3.5);
    kit.circle(gx(v.air), gy(pressure), 4, '#ffffff', '#0f172a');
    kit.circle(gx(now), gy(nowPressure), 5, COLORS.point, '#0f172a');
    const roomy = dew > 18; // the label needs space on the left of the line
    kit.text(gx(dew) + (roomy ? -5 : 5), GRAPH.y + GRAPH.height - 6, `titik embun ${formatFixed(dew, 1)}`, 'k-text', roomy ? 'end' : 'start', COLORS.cold);
    kit.text(12, 18, `Udara ${v.air} °C, kelembapan ${v.humidity}%`, 'k-strong');
    kit.text(388, 18, `dekat gelas ${formatFixed(now, 1)} °C`, 'k-text', 'end');
    kit.text(200, 272, wet ? 'Gelas lebih dingin dari titik embun: berembun' : 'Gelas tidak lebih dingin dari titik embun: tetap kering', 'k-strong', 'middle', wet ? COLORS.water : undefined);
    kit.text(200, 288, 'Geser gambar untuk memutar. Banyaknya tetes hanya ilustrasi.', 'k-muted', 'middle');
    return {
      formulaHtml: `e = RH × e<sub>s</sub>(T) = <b>${formatFixed(pressure, 2)} hPa</b>; e<sub>s</sub>(T<sub>d</sub>) = e memberi T<sub>d</sub> = <b>${formatFixed(dew, 1)} °C</b>`,
      items: [
        { label: 'Tekanan uap jenuh pada suhu udara', value: formatFixed(saturationPressure(v.air), 2), unit: 'hPa' },
        { label: 'Tekanan uap di udara (e)', value: formatFixed(pressure, 2), unit: 'hPa' },
        { label: 'Titik embun', value: formatFixed(dew, 1), unit: '°C' },
        { label: 'Uap yang mengembun di dekat gelas', value: formatNumber((100 * (pressure - left)) / pressure, 0), unit: '%' },
      ],
      note: 'Udara yang menyentuh gelas dianggap mendingin sampai suhu gelas. Air pada gelas berasal dari uap di udara, bukan merembes dari dalam gelas.',
      done: time !== null && time >= RUN,
    };
  };

  return {
    update(values) {
      v = values;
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
