// Menengah level: one day at the beach. Land warms and cools faster than the sea, so the wind turns round.
import { breeze, push, shore } from '../../../core/physics/weather';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  hour: number;
  swing: number; // C
  cloud: number; // percent
}

const PLAY = 12;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 186, scale: 1, yaw: 0.25, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Pantai dengan angin yang berputar antara darat dan laut, serta grafik suhu darat dan laut selama sehari', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { hour: 13, swing: 5, cloud: 0 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const hour = played === null ? v.hour : (24 * played) / PLAY;
    const { land, sea } = shore(hour, v.swing, v.cloud / 100);
    const pressure = push(land, sea);
    const wind = breeze(pressure);

    kit.clear();
    const day = hour >= 6 && hour <= 18;
    const arc = (((hour - 6 + 24) % 12) / 12) * Math.PI;
    kit.rect(6, 44, 226, 196, day ? '#0c4a6e' : '#020617', 'none', 8);
    if (!day) for (let i = 0; i < 24; i += 1) kit.circle(12 + ((i * 0.618) % 1) * 214, 48 + ((i * 0.755) % 1) * 90, 0.9, '#e2e8f0');
    view.ball([-92 * Math.cos(arc), 40 + 88 * Math.sin(arc), -40], day ? 11 : 8, day ? COLORS.sun : '#e2e8f0', { bias: -300, opacity: 1 - v.cloud / 200 });
    view.box([-50, -8, 0], [100, 22, 76], '#ca8a04', { bias: -100 });
    view.box([50, -11, 0], [100, 16, 76], COLORS.sea, { bias: -100 });
    const heat = Math.max(0, Math.min(1, (land - 22) / 12));
    view.face([[-100, 3.4, -38], [0, 3.4, -38], [0, 3.4, 38], [-100, 3.4, 38]], '#ef4444', { opacity: 0.7 * heat, bias: -90 });
    // palm and boat
    const bend = wind * -1.6;
    view.line([[-72, 3, 10], [-72 + bend * 0.3, 16, 10], [-72 + bend, 30, 10]], '#92400e', 3.4, { bias: 20 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3;
      view.line([[-72 + bend, 30, 10], [-72 + bend * 1.6 + 9 * Math.cos(a), 33, 10 + 9 * Math.sin(a)], [-72 + bend * 2 + 16 * Math.cos(a), 26, 10 + 16 * Math.sin(a)]], '#22c55e', 3, { bias: 21 });
    }
    const rock = Math.sin(time * 2);
    view.box([62, 0 + rock, 8], [28, 6, 12], '#e11d48', { bias: 20 });
    view.prism([[60, 5 + rock], [60, 32 + rock], [60 - 14 * Math.sign(wind || 1), 9 + rock]], 8, 1, '#f1f5f9', { bias: 22 });
    // air loop: low wind to the warm side, back at height
    const loop = (q: number): Vec3 => {
      const [w, h] = [62, 34];
      const a = 2 * Math.PI * q;
      return [w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6, 58 + h * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6, 24];
    };
    if (Math.abs(wind) > 0.3) {
      const turn = -Math.sign(wind);
      for (let i = 0; i < 16; i += 1) {
        const q = (((turn * time * 0.035 * Math.abs(wind) + i / 16) % 1) + 1) % 1;
        const next = (q + turn * 0.03 + 1) % 1;
        const low = Math.sin(2 * Math.PI * q) < -0.5;
        view.arrow(loop(q), loop(next), low ? COLORS.vapour : '#94a3b8', low ? 5 : 3, { bias: 100, opacity: low ? 1 : 0.8 });
      }
    }
    if (v.cloud > 0) for (let i = 0; i < 4; i += 1) view.ball([-52 + i * 14, 112 + (i % 3) * 3, -20], 9, '#cbd5e1', { opacity: v.cloud / 110, bias: -100 });
    view.label([-50, -19, 38], 'k-text', `darat ${formatFixed(land, 0)} °C`, { dy: 12, fill: COLORS.hot });
    view.label([54, -19, 38], 'k-text', `laut ${formatFixed(sea, 0)} °C`, { dy: 12, fill: COLORS.vapour });
    view.paint(kit.layer);

    const [low, high] = [16, 40];
    const X = (h: number) => GRAPH.x + (GRAPH.width * h) / 24;
    const Y = (t: number) => GRAPH.y + (GRAPH.height * (high - t)) / (high - low);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const t of [20, 30, 40]) kit.text(GRAPH.x - 4, Y(t) + 3.5, String(t), 'k-muted', 'end');
    for (const h of [6, 12, 18]) kit.text(X(h), GRAPH.y + GRAPH.height + 14, String(h), 'k-muted', 'middle');
    kit.text(GRAPH.x - 26, GRAPH.y - 14, 'suhu (°C)', 'k-muted');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'jam', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => 24 * q).map((h) => `${X(h).toFixed(1)} ${Y(shore(h, v.swing, v.cloud / 100).land).toFixed(1)}`).join(' L ')}`, COLORS.hot, 2.2);
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => 24 * q).map((h) => `${X(h).toFixed(1)} ${Y(shore(h, v.swing, v.cloud / 100).sea).toFixed(1)}`).join(' L ')}`, COLORS.vapour, 2.2);
    kit.line(X(hour), GRAPH.y, X(hour), GRAPH.y + GRAPH.height, '#94a3b8', 1, '3 3');
    kit.circle(X(hour), Y(land), 4.5, '#ffffff', '#0f172a');

    const minutes = Math.round(hour * 60);
    const clock = `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;
    const calm = Math.abs(wind) <= 0.3;
    kit.text(12, 18, calm ? 'Hampir tidak ada angin' : wind > 0 ? 'Angin laut' : 'Angin darat', 'k-strong', 'start', COLORS.vapour);
    kit.text(388, 18, `pukul ${clock}`, 'k-strong', 'end', COLORS.sun);
    kit.text(12, 34, `laju angin ${formatFixed(Math.abs(wind), 1)} m/s`, 'k-text');
    kit.text(200, 272, calm ? 'Suhu darat dan laut hampir sama' : wind > 0 ? 'Darat lebih panas: udara laut bertiup ke darat' : 'Laut lebih hangat: udara darat bertiup ke laut', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru muda: angin di dekat permukaan.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δp = ρ g h ΔT / T = 1,2 × 9,81 × 500 × ${formatFixed(Math.abs(land - sea), 1)} / ${formatFixed(273.15 + sea, 0)} = <b>${formatFixed(Math.abs(pressure), 0)} Pa</b>`,
      items: [
        { label: 'Beda suhu darat dan laut', value: formatFixed(land - sea, 1), unit: '°C' },
        { label: 'Beda tekanan', value: formatFixed(Math.abs(pressure), 0), unit: 'Pa' },
        { label: 'Laju angin', value: formatFixed(Math.abs(wind), 1), unit: 'm/s' },
      ],
      note: 'Suhu selama sehari, tebal udara yang bergerak (500 m), dan laju angin (0,4 kali laju tanpa gesekan) adalah model contoh, bukan ramalan cuaca.',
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
