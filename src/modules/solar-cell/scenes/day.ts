// Dasar level: the sun crosses the sky above a tilted panel; the graph shows the power through the day.
import { panelEnergy, panelLight, sunAngle } from '../../../core/physics/solar-cell';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  tilt: number; // degrees, positive to the west
  area: number;
  efficiency: number; // %
  mount: 'fixed' | 'track';
}

const DAWN = 6;
const DUSK = 18;
const HOURS_PER_SECOND = 1;
const SKY = 112; // px, radius of the sun's path
const HUB: Vec3 = [0, 34, 0];
const GRAPH = { x: 274, y: 72, width: 112, height: 128 };
const DEG = Math.PI / 180;

const clock = (hour: number) => `${String(Math.floor(hour + 1e-9)).padStart(2, '0')}.${String(Math.floor(((hour + 1e-9) % 1) * 60)).padStart(2, '0')}`;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 216, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Matahari bergerak dari timur ke barat di atas panel surya, dan grafik daya panel sepanjang hari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { tilt: 0, area: 4, efficiency: 20, mount: 'fixed' };
  let hour: number | null = null; // null: a still picture in the morning with the whole graph

  const draw = (): Readout => {
    const now = hour ?? 9;
    const tilt = v.mount === 'track' ? ('track' as const) : v.tilt * DEG;
    const factor = (v.area * v.efficiency) / 100;
    const sun = sunAngle(now);
    const lean = Math.max(-80 * DEG, Math.min(80 * DEG, v.mount === 'track' ? sun : v.tilt * DEG));
    const power = panelLight(now, tilt) * factor;
    const day = (panelEnergy(DUSK, tilt) * factor) / 1000;
    let peak = 0;
    for (let h = DAWN; h <= DUSK; h += 0.1) peak = Math.max(peak, panelLight(h, tilt) * factor);
    const facing = Math.max(0, Math.cos(sun - lean));

    kit.clear();
    view.face([[-112, 0, -44], [112, 0, -44], [112, 0, 44], [-112, 0, 44]], COLORS.ground, { bias: -600 });
    const sky = (h: number): Vec3 => [SKY * Math.sin(sunAngle(h)), HUB[1] + SKY * Math.cos(sunAngle(h)) - 30, 0];
    view.line(Array.from({ length: 41 }, (_, i) => sky(DAWN + (12 * i) / 40)), '#64748b', 1, { dash: '3 4', bias: -300 });
    view.label([-108, 0, 0], 'k-text', 'timur', { dy: 16 });
    view.label([108, 0, 0], 'k-text', 'barat', { dy: 16 });
    // panel: x along its surface, normal toward (sin lean, cos lean)
    view.line([[0, 0, 0], HUB], '#94a3b8', 5, { bias: -20 });
    const half = 15 + 2.6 * v.area;
    const on = (a: number, z: number, up = 0): Vec3 => [HUB[0] + a * Math.cos(lean) + up * Math.sin(lean), HUB[1] - a * Math.sin(lean) + up * Math.cos(lean), z];
    view.box(HUB, [2 * half, 4, 60], COLORS.frame, { turn: -lean });
    view.face([on(-half + 2, -28, 2.6), on(half - 2, -28, 2.6), on(half - 2, 28, 2.6), on(-half + 2, 28, 2.6)], COLORS.panel, { bias: 20 });
    for (const part of [-0.5, 0, 0.5]) view.line([on(part * half, -28, 3), on(part * half, 28, 3)], '#93c5fd', 0.8, { bias: 21 });
    view.line([on(-half + 2, 0, 3), on(half - 2, 0, 3)], '#93c5fd', 0.8, { bias: 21 });
    const toSun: Vec3 = [Math.sin(sun), Math.cos(sun), 0];
    if (panelLight(now, 'track') > 0 && facing > 0) {
      for (const part of [-0.7, 0, 0.7]) {
        const hit = on(part * half, 0, 4);
        view.arrow([hit[0] + 46 * toSun[0], hit[1] + 46 * toSun[1], 0], hit, COLORS.sun, 2.4, { bias: 40, opacity: 0.35 + 0.65 * (panelLight(now, 'track') / 950) });
      }
    }
    view.ball(sky(now), 11, COLORS.sun, { bias: -100 });
    view.paint(kit.layer);

    const top = niceMax(Math.max(peak, 1));
    const { Y } = axes(kit, GRAPH, 24, top, 'jam', 'daya (W)', false);
    const X = (h: number) => GRAPH.x + ((h - DAWN) / 12) * GRAPH.width;
    for (const h of [6, 9, 12, 15, 18]) kit.text(X(h), GRAPH.y + GRAPH.height + 14, String(h), 'k-muted', 'middle');
    const until = hour === null ? DUSK : now;
    const curve = Array.from({ length: 73 }, (_, i) => DAWN + ((until - DAWN) * i) / 72).map((h) => `${X(h).toFixed(1)} ${Y(panelLight(h, tilt) * factor).toFixed(1)}`).join(' L ');
    kit.path(`M ${curve} L ${X(until).toFixed(1)} ${Y(0)} L ${X(DAWN)} ${Y(0)} Z`, 'none', 0, 'rgba(74, 222, 128, 0.25)');
    kit.path(`M ${curve}`, COLORS.power, 2);
    kit.circle(X(now), Y(power), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, `Pukul ${clock(now)}`, 'k-strong');
    kit.text(388, 18, `daya ${formatNumber(power, 0)} W`, 'k-strong', 'end', COLORS.power);
    kit.text(388, 34, `terkumpul ${formatFixed((panelEnergy(now, tilt) * factor) / 1000, 2)} kWh`, 'k-text', 'end');
    kit.text(200, 272, `Sehari: ${formatFixed(day, 2)} kWh${v.mount === 'track' ? ' (panel mengikuti matahari)' : ''}`, 'k-strong', 'middle');
    kit.text(200, 288, 'Daerah hijau: energi yang terkumpul. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = η G A cos θ = ${formatNumber(v.efficiency / 100)} × ${formatNumber(panelLight(now, 'track'), 0)} × ${v.area} × ${formatNumber(v.mount === 'track' ? 1 : facing)} = <b>${formatNumber(power, 0)} W</b>`,
      items: [
        { label: 'Cahaya pada bidang yang menghadap matahari (G)', value: formatNumber(panelLight(now, 'track'), 0), unit: 'W/m²' },
        { label: 'Sudut antara cahaya dan garis tegak lurus panel (θ)', value: v.mount === 'track' ? '0' : formatNumber(Math.abs(sun - lean) / DEG, 0), unit: '°' },
        { label: 'Daya terbesar hari itu', value: formatNumber(peak, 0), unit: 'W' },
        { label: 'Energi sehari', value: formatFixed(day, 2), unit: 'kWh' },
      ],
      note: 'Langit cerah tanpa awan, di khatulistiwa saat ekuinoks (matahari tepat di atas kepala pukul 12 waktu matahari). Hanya cahaya langsung; cahaya dari langit biru tidak dihitung.',
      done: hour !== null && hour >= DUSK,
    };
  };

  return {
    update(values) {
      v = values;
      hour = null;
      return draw();
    },
    tick(dt) {
      if (hour === null || hour >= DUSK) hour = DAWN;
      hour = Math.min(DUSK, hour + dt * HOURS_PER_SECOND);
      return draw();
    },
    reset() {
      hour = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
