// Dasar level: a suction pump only removes air; the atmosphere pushes the water up, and not higher than about ten metres.
import { airPressure } from '../../../core/physics/phase-diagram';
import { G, lift, maxLift, RHO, VAPOUR } from '../../../core/physics/pumps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  depth: number; // m
  suction: number; // kPa below the air outside
  altitude: number; // m
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 122, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Penampang sumur dengan pompa tangan dan air yang naik di dalam pipa, serta grafik tinggi air terhadap isapan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { depth: 6, suction: 80, altitude: 0 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const reach = lift(v.suction * 1000, v.altitude);
    const limit = maxLift(v.altitude);
    const works = reach >= v.depth;
    // each stroke removes part of the air that is left in the pipe
    const strokes = played === null ? 99 : played / 0.9;
    const now = Math.min(v.depth, reach) * (1 - Math.exp(-0.55 * Math.floor(strokes + 0.5)));
    const full = works && now > 0.97 * v.depth;
    const beat = played === null ? 0 : Math.sin((played / 0.9) * 2 * Math.PI);

    kit.clear();
    const m = 7.6; // px per metre
    const deep = v.depth * m;
    const bottom = -deep - 14;
    view.box([-56, bottom / 2, -8], [78, -bottom, 60], COLORS.soil, { bias: -200 });
    view.box([56, bottom / 2, -8], [78, -bottom, 60], COLORS.soil, { bias: -200 });
    for (const side of [-1, 1]) view.box([side * 56, 2, -8], [78, 4, 60], COLORS.grass, { bias: -100 });
    view.box([0, bottom + 7, -8], [34, 14, 60], COLORS.water, { bias: -150 });
    view.cylinder([0, -deep - 6, 0], 4, now * m + 6, COLORS.water, { bias: 40 });
    view.cylinder([0, -deep - 8, 0], 5.5, deep + 14, COLORS.pipe, { opacity: 0.35, bias: 60 });
    view.cylinder([0, 5, 0], 11, 32, COLORS.pump, { bias: 80 });
    view.line([[0, 34, 0], [0, 44 + 5 * beat, 0]], COLORS.steel, 3, { bias: 90 });
    view.line([[34, 38 - 14 * beat, 0], [-6, 45 + 4 * beat, 0]], COLORS.steel, 4.5, { bias: 100 });
    view.line([[-9, 27, 0], [-27, 27, 0], [-27, 21, 0]], COLORS.pump, 6, { bias: 85 });
    view.cylinder([-28, 4, 0], 9, 11, COLORS.steel, { opacity: 0.6, bias: 60 });
    if (full) for (let i = 0; i < 6; i += 1) view.ball([-27, 21 - 15 * ((i / 6 + time * 1.6) % 1), 0], 2.2, COLORS.water, { bias: 95 });
    // the atmosphere pushes on the open water in the well
    for (const x of [-11, 11]) view.arrow([x, -deep + 20 + 2 * Math.sin(time * 4), 8], [x, -deep + 3, 8], COLORS.air, 2.6, { bias: 120 });
    view.label([12, -deep + 14, 8], 'k-text', 'udara menekan', { dx: 8, dy: 0, anchor: 'start', fill: COLORS.air });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 12, 'isapan (kPa)', 'tinggi air (m)');
    kit.line(X(0), Y(v.depth), X(100), Y(v.depth), COLORS.warn, 1.2, '4 3');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => i * 2).filter((k) => k * 1000 <= airPressure(v.altitude)).map((k) => `${X(k).toFixed(1)} ${Y(lift(k * 1000, v.altitude)).toFixed(1)}`).join(' L ')}`, COLORS.water, 2.2);
    kit.circle(X(Math.min(v.suction, airPressure(v.altitude) / 1000)), Y(reach), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: kedalaman air', 'k-muted', 'middle');

    kit.text(12, 18, `Air naik ${formatNumber(now, 1)} m`, 'k-strong', 'start', COLORS.water);
    kit.text(388, 18, `batas di sini ${formatNumber(limit, 1)} m`, 'k-strong', 'end');
    kit.text(12, 34, `air ${formatNumber(v.depth, 1)} m di bawah pompa`, 'k-text');
    kit.text(200, 272, works ? 'Air sampai ke pompa dan mengalir keluar' : v.depth > limit ? 'Terlalu dalam: pompa isap mana pun tidak akan bisa' : 'Isapan kurang kuat: air berhenti di tengah pipa', 'k-strong', 'middle', works ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Pompa membuang udara, atmosfer yang mendorong air.', 'k-muted', 'middle');
    return {
      formulaHtml: `h = Δp / (ρ g) = ${formatNumber(v.suction, 0)}.000 / (1.000 × 9,81) = <b>${formatNumber((v.suction * 1000) / (RHO * G), 1)} m</b>${(v.suction * 1000) / (RHO * G) > limit ? `, tetapi dibatasi ${formatNumber(limit, 1)} m` : ''}`,
      items: [
        { label: 'Tekanan udara luar', value: formatNumber(airPressure(v.altitude) / 1000, 1), unit: 'kPa' },
        { label: 'Isapan yang dibutuhkan', value: formatNumber((v.depth * RHO * G) / 1000, 0), unit: 'kPa' },
        { label: 'Tekanan uap air 28 °C', value: formatNumber(VAPOUR / 1000, 1), unit: 'kPa' },
      ],
      note: 'Batas dihitung untuk pompa yang sempurna. Pompa tangan sungguhan bocor sedikit di katup dan pistonnya, sehingga hanya mengisap sampai sekitar 7 m.',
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
