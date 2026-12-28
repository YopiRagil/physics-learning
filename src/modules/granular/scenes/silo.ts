// Menengah level: pressure under grain in a silo beside a liquid (Janssen), and flow through a hole (Beverloo).
import { BEVERLOO, CLOG, grainFlow, janssenDepth, liquidPressure, SILO, siloPressure } from '../../../core/physics/granular';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, cone, curve, GRAPH, hash, niceMax, part, runner, span, stage } from './view';

interface Values { topic: 'pressure' | 'flow'; height: number; diameter: number; friction: number; hole: number; grain: number }

const FILL = 6; // s on screen
const RUN = 10; // s, real time

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 232, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Silo berisi gandum di samping tangki cairan, atau butiran yang mengalir lewat lubang, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.08, 0.5] });

  const pressure = (v: Values, t: number): Readout => {
    const level = v.height * clamp(t / FILL, 0.02, 1);
    const filling = t < FILL;
    const [grain, liquid] = [siloPressure(level, v.diameter, v.friction), liquidPressure(level)];
    const carried = 1 - grain / liquid;
    const scale = 5.6; // px per metre
    const [R, base] = [(v.diameter * scale) / 2, 42];
    const full = liquidPressure(20);
    view.box([0, -3, 0], [204, 6, 90], COLORS.ground, { bias: -900 });
    for (const [x, color, value, name] of [[-50, COLORS.sand, grain, 'gandum'], [48, COLORS.water, liquid, 'cairan']] as const) {
      for (const dx of [-R, R]) view.line([[x + dx, 0, 0], [x + dx, base, 0]], COLORS.wall, 2.5, { bias: -60 });
      view.cylinder([x, base, 0], R - 1, level * scale, color);
      view.cylinder([x, base, 0], R + 1, 20 * scale + 6, COLORS.wall, { opacity: 0.18, bias: 60, top: 'none' });
      view.arrow([x, base - 1, 0], [x, base - 1 - 36 * (value / full), 0], COLORS.push, 5, { bias: 200 });
      view.label([x, base + 20 * scale + 6, 0], 'k-text', `${name} ${formatNumber(value / 1000, 0)} kPa`, { dy: -12, fill: color });
    }
    // upward friction from the wall, longer where the grains press harder
    const rows = Math.max(1, Math.round(level / 3));
    for (let i = 0; i < rows; i += 1) {
      const depth = ((i + 0.5) / rows) * level;
      const y = base + (level - depth) * scale;
      const long = 5 + 17 * (v.friction * siloPressure(depth, v.diameter, v.friction)) / 34000;
      for (const side of [-1, 1]) view.arrow([-50 + side * (R + 6), y - long / 2, 0], [-50 + side * (R + 6), y + long / 2, 0], COLORS.hold, 3, { bias: 200 });
    }
    if (filling) for (let i = 0; i < 12; i += 1) {
      const p = part(hash(i) + t * 1.2);
      for (const [x, color] of [[-50, COLORS.sand], [48, COLORS.water]] as const) view.ball([x + (hash(i + 9) - 0.5) * 5, base + 126 + (level * scale - 126) * p, 0], 1.7, color, { bias: 90 });
    }
    view.paint(kit.layer);

    const top = niceMax(liquidPressure(v.height) / 1000);
    const { X, Y } = axes(kit, GRAPH, v.height, top, 'tinggi isi (m)', 'tekanan di dasar (kPa)');
    kit.path(curve([[X(0), Y(0)], [X(v.height), Y(liquidPressure(v.height) / 1000)]]), COLORS.water, 2);
    kit.path(curve(span(0, v.height).map((z) => [X(z), Y(siloPressure(z, v.diameter, v.friction) / 1000)])), COLORS.sand, 2.2);
    kit.circle(X(level), Y(liquid / 1000), 4, COLORS.water, '#0f172a');
    kit.circle(X(level), Y(grain / 1000), 4, COLORS.sand, '#0f172a');
    kit.text(332, 240, 'kuning: gandum', 'k-muted', 'middle', COLORS.sand);
    kit.text(332, 254, 'biru: cairan', 'k-muted', 'middle', COLORS.water);
    const share = formatNumber(carried * 100, 0);
    kit.text(12, 18, `Isi ${formatNumber(level, 1)} m, tekanan ${formatNumber(grain / 1000, 1)} kPa`, 'k-strong');
    kit.text(388, 18, `dinding ${share}%`, 'k-strong', 'end', COLORS.hold);
    kit.text(12, 34, `garis tengah ${v.diameter} m, gesekan dinding ${formatNumber(v.friction, 1)}`, 'k-text');
    kit.text(200, 272, carried > 0.5 ? 'Dinding memikul lebih dari separuh berat gandum' : `Dinding memikul ${share}% berat, dasar memikul sisanya`, 'k-strong', 'middle', carried > 0.5 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Hijau: gesekan dinding ke atas. Jingga: tekanan di dasar.', 'k-muted', 'middle');
    const limit = SILO.density * STANDARD_GRAVITY * janssenDepth(v.diameter, v.friction);
    return {
      formulaHtml: `p = p<sub>maks</sub> (1 − e<sup>−h/λ</sup>) = <b>${formatNumber(grain / 1000, 1)} kPa</b>`,
      items: [
        { label: 'Tekanan terbesar yang mungkin (p maks)', value: formatNumber(limit / 1000, 1), unit: 'kPa' },
        { label: 'Panjang λ', value: formatNumber(janssenDepth(v.diameter, v.friction), 1), unit: 'm' },
        { label: 'Cairan setinggi sama', value: formatNumber(liquid / 1000, 1), unit: 'kPa' },
      ],
      note: 'Massa jenis 800 kg/m³ dan K = 0,5 adalah angka contoh. Cairan pembanding dianggap sama massa jenisnya. Bukan untuk merancang silo.',
    };
  };

  const flow = (v: Values, t: number): Readout => {
    const [hole, grain] = [v.hole / 100, v.grain / 1000];
    const works = hole >= CLOG * grain - 1e-9;
    const rate = SILO.density * grainFlow(hole, grain);
    const time = Math.min(t, RUN);
    const flowing = works ? time < RUN : time < 1.2;
    const scale = 6; // px per cm
    const half = (v.hole * scale) / 2;
    const size = clamp((v.grain / 10) * scale * 0.5, 1.2, 3);
    const [floorY, top] = [74, 146];
    view.box([0, -3, 0], [204, 6, 100], COLORS.ground, { bias: -900 });
    // floor of the silo with the hole left open, and the grain block behind it
    view.box([0, (floorY + top) / 2, -14], [176, top - floorY, 26], '#a57c26', { bias: -300 });
    for (const side of [-1, 1]) view.box([(side * (88 + half)) / 2, floorY - 3, -6], [88 - half, 6, 44], COLORS.wall, { bias: -100 });
    // grains drift toward the hole, faster as they come nearer
    for (let i = 0; i < 70; i += 1) {
      const p = part(hash(i) + (works ? time : Math.min(time, 1.2)) * 0.16);
      const far = 1 - p * p;
      const x0 = (hash(i + 200) - 0.5) * 168;
      view.ball([x0 * far + (1 - far) * x0 * (half / 90), floorY + 4 + (top - floorY - 8) * far * (0.25 + 0.75 * hash(i + 400)), 2], size, COLORS.sand, { bias: 40 });
    }
    if (flowing) {
      const count = Math.round(clamp(8 + 55 * (v.hole / 20) ** 1.5, 8, 60));
      for (let i = 0; i < count; i += 1) {
        const p = part(hash(i + 600) + time * 1.4);
        view.ball([(hash(i + 700) - 0.5) * 2 * Math.max(0, half - size) * (1 - 0.15 * p), floorY - 6 - 62 * p * p, (hash(i + 800) - 0.5) * 10], size, COLORS.sand, { bias: 60 });
      }
    } else if (!works) {
      // an arch of grains across the hole
      for (let i = 0; i <= 6; i += 1) view.ball([half * 1.05 * Math.cos((i * Math.PI) / 6), floorY + 2 + half * 0.9 * Math.sin((i * Math.PI) / 6), 8], Math.max(size, 2), COLORS.bad, { bias: 120 });
    }
    const out = works ? rate * time : 0;
    if (out > 0) cone(view, [0, 0, 6], clamp(14 * Math.cbrt(out), 0, 74), clamp(7 * Math.cbrt(out), 0, 36), COLORS.sand, -50);
    view.line([[-half, floorY - 12, 20], [half, floorY - 12, 20]], COLORS.mark, 1.6, { bias: 300 });
    view.label([half, floorY - 12, 20], 'k-text', `${v.hole} cm`, { dx: 8, dy: 6, anchor: 'start', fill: COLORS.mark });
    view.label([0, top, 0], 'k-text', `isi ${v.height} m`, { dy: -10 });
    view.paint(kit.layer);

    const yTop = niceMax(SILO.density * grainFlow(0.2, grain));
    const { X, Y } = axes(kit, GRAPH, 20, yTop, 'lubang (cm)', 'aliran (kg/s)');
    kit.path(curve(span(CLOG * v.grain * 0.1, 20).map((d) => [X(d), Y(SILO.density * grainFlow(d / 100, grain))])), COLORS.sand, 2.2);
    if (works) kit.circle(X(v.hole), Y(rate), 4, '#ffffff', '#0f172a');
    kit.line(X(CLOG * v.grain * 0.1), Y(0), X(CLOG * v.grain * 0.1), Y(yTop), COLORS.bad, 1.2, '4 3');
    kit.text(332, 240, 'merah: 6 kali butir', 'k-muted', 'middle', COLORS.bad);
    const kg = formatNumber(rate, rate < 10 ? 2 : 1);
    kit.text(12, 18, works ? `Aliran ${kg} kg/s` : 'Lubang terlalu kecil', 'k-strong');
    kit.text(388, 18, works ? `keluar ${formatNumber(out, 1)} kg` : 'bisa macet', 'k-strong', 'end', works ? COLORS.mark : COLORS.bad);
    kit.text(12, 34, `lubang ${v.hole} cm, butir ${v.grain} mm`, 'k-text');
    kit.text(200, 272, works ? 'Aliran ajek, tidak bergantung pada tinggi isi' : 'Butir saling mengunci membentuk lengkungan', 'k-strong', 'middle', works ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Butir yang digambar hanya gambaran. Waktunya waktu nyata.', 'k-muted', 'middle');
    return {
      formulaHtml: works ? `W = C ρ √g (D − k d)<sup>2,5</sup> = <b>${kg} kg/s</b>` : 'Rumus Beverloo tidak dipakai bila D kurang dari 6 d',
      items: [
        { label: 'Lubang dibanding butir (D/d)', value: formatNumber(hole / grain, 1), unit: 'kali' },
        { label: 'Lubang yang efektif (D − k d)', value: formatNumber((hole - BEVERLOO.k * grain) * 100, 2), unit: 'cm' },
        { label: 'Waktu mengeluarkan 1 ton', value: works ? formatNumber(1000 / rate / 60, 1) : '–', unit: 'menit' },
      ],
      note: 'C = 0,58 dan k = 1,5 berasal dari percobaan. Batas 6 kali butir adalah aturan praktis, bukan batas yang tajam.',
    };
  };

  const run = runner<Values>({ topic: 'pressure', height: 12, diameter: 4, friction: 0.4, hole: 10, grain: 5 }, (v) => (v.topic === 'pressure' ? FILL : 3), (v, t) => {
    kit.clear();
    return v.topic === 'pressure' ? pressure(v, t) : flow(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
