// Dasar level: a current carries copper ions from a copper plate to a spoon and coats it.
import { COATINGS, deposit, SPOON_AREA, thickness } from '../../../core/physics/electrolysis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, COLORS, mix, niceMax, scatter, stage } from './view';

interface Values {
  liquid: string;
  side: string;
  current: number; // A
  minutes: number;
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 156, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Sendok dan pelat tembaga di dalam larutan, dihubungkan ke sumber listrik, serta grafik massa tembaga terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { liquid: 'copper', side: 'minus', current: 0.5, minutes: 30 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const share = played === null ? 1 : played / PLAY;
    const flows = v.liquid === 'copper';
    const minus = v.side === 'minus';
    const metal = COATINGS.copper;
    const rate = flows ? v.current : 0;
    const now = deposit(metal, rate, v.minutes * 60 * share);
    const end = deposit(metal, v.current, v.minutes * 60);
    const layer = thickness(metal, now.mass, SPOON_AREA);

    kit.clear();
    const speed = 0.12 + 0.5 * v.current;
    // vessel: back and floor first, then the liquid, then the front edges
    view.box([0, -62, 0], [156, 4, 66], '#334155', { bias: -400 });
    view.box([0, -20, 0], [150, 80, 60], flows ? COLORS.liquid : COLORS.water, { opacity: flows ? 0.34 : 0.2, bias: -200 });
    for (const [x, z] of [[-77, 32], [77, 32], [77, -32], [-77, -32]] as const) view.line([[x, -60, z], [x, 30, z]], '#94a3b8', 1.2, { bias: z > 0 ? 200 : -250 });
    view.line([[-77, 30, -32], [77, 30, -32], [77, 30, 32], [-77, 30, 32], [-77, 30, -32]], '#94a3b8', 1.2, { bias: 30 });
    // spoon on the left, copper plate on the right
    const coat = flows && minus ? Math.min(1, layer / 3) : 0;
    const skin = mix(COLORS.steel, '#ea7a2f', coat);
    const bowl: Vec3[] = Array.from({ length: 28 }, (_, i) => [-48 + 13 * Math.cos((i * Math.PI) / 14), -34 + 19 * Math.sin((i * Math.PI) / 14), 0]);
    view.line([[-48, -16, 0], [-48, 10, 0]], skin, 5, { bias: 20 });
    view.line([[-48, 10, 0], [-48, 46, 0]], COLORS.steel, 5, { bias: 20 });
    view.face(bowl, skin, { bias: 21, stroke: mix('#64748b', '#9a3412', coat) });
    view.line(bowl.slice(2, 12).map(([x, y]): Vec3 => [-48 + (x + 48) * 0.65, -34 + (y + 34) * 0.65, 0]), '#ffffff', 1.6, { bias: 22, opacity: 0.55 });
    const thin = flows && minus ? Math.min(3, now.mass * 2.4) : 0;
    view.box([50, -14, 0], [8 - thin, 72, 36], '#d97706', { bias: 10 });
    // supply and wires
    view.box([0, 66, 0], [52, 24, 22], COLORS.supply, { bias: 100 });
    const left: Vec3[] = [[-26, 66, 0], [-48, 66, 0], [-48, 44, 0]];
    const right: Vec3[] = [[50, 22, 0], [50, 66, 0], [26, 66, 0]];
    view.line(left, COLORS.wire, 2.6, { bias: 60 });
    view.line(right, COLORS.wire, 2.6, { bias: 60 });
    view.label([-15, 66, 11], 'k-strong', minus ? '−' : '+', { dy: 4, fill: minus ? '#7dd3fc' : '#fca5a5' });
    view.label([15, 66, 11], 'k-strong', minus ? '+' : '−', { dy: 4, fill: minus ? '#fca5a5' : '#7dd3fc' });
    if (flows) {
      const way = minus ? 1 : -1;
      for (let i = 0; i < 4; i += 1) {
        view.ball(along(right, i / 4 + way * time * speed), 2.6, COLORS.electron, { bias: 90 });
        view.ball(along(left, i / 4 + way * time * speed), 2.6, COLORS.electron, { bias: 90 });
      }
      for (let i = 0; i < 16; i += 1) {
        const go = (scatter(i, 1) + time * speed * 0.45) % 1;
        const [from, to] = minus ? [44, -36] : [-36, 44];
        const [y0, y1] = [8 - 54 * scatter(i, 2), -20 - 26 * scatter(i, 4)];
        view.ball([from + (to - from) * go, y0 + (y1 - y0) * go, -20 + 40 * scatter(i, 3)], 3.8, COLORS.copper, { bias: 40 });
      }
      for (let i = 0; i < 12; i += 1) {
        const go = (scatter(i, 5) + time * speed * 0.12) % 1;
        const [from, to] = minus ? [-66, 40] : [66, -34];
        view.ball([from + (to - from) * go, 8 - 60 * scatter(i, 6), -22 + 44 * scatter(i, 7)], 3, COLORS.sulfate, { bias: 38, opacity: 0.8 });
      }
    }
    view.label([-48, -60, 33], 'k-text', 'sendok', { dy: 16 });
    view.label([50, -60, 33], 'k-text', 'pelat tembaga', { dy: 16, fill: '#fdba74' });
    view.paint(kit.layer);

    const top = niceMax(end.mass * 1000);
    const { X, Y } = axes(kit, GRAPH, v.minutes, top, 'waktu (menit)', 'lapisan (mg)');
    kit.line(X(0), Y(0), X(v.minutes), Y(flows && minus ? end.mass * 1000 : 0), COLORS.muted, 1.4, '4 3');
    const mg = flows && minus ? now.mass * 1000 : 0;
    kit.line(X(0), Y(0), X(v.minutes * share), Y(mg), COLORS.copper, 2.2);
    kit.circle(X(v.minutes * share), Y(mg), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'tembaga di sendok', 'k-muted', 'middle');

    kit.text(12, 18, flows ? `Arus ${formatNumber(v.current, 1)} A` : 'Hampir tidak ada arus', 'k-strong');
    kit.text(388, 18, flows && minus ? `lapisan ${formatNumber(mg, 0)} mg` : 'tidak terlapisi', 'k-strong', 'end', flows && minus ? '#fdba74' : COLORS.warn);
    kit.text(12, 34, `${formatNumber(v.minutes * share, 0)} menit`, 'k-text');
    const good = flows && minus;
    kit.text(200, 272, !flows ? 'Air murni hampir tidak punya ion, jadi arusnya hampir nol' : minus ? 'Ion tembaga menuju kutub negatif dan melapisi sendok' : 'Kutubnya terbalik: tembaga menempel di pelatnya sendiri', 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, flows ? 'Jingga: ion tembaga. Hijau: ion sulfat. Kuning: elektron.' : 'Jumlah ion di air murni terlalu sedikit untuk digambar.', 'k-muted', 'middle');
    return {
      formulaHtml: good ? `muatan = I × t = ${formatNumber(v.current, 1)} A × ${formatNumber(v.minutes * 60 * share, 0)} s = <b>${formatNumber(v.current * v.minutes * 60 * share, 0)} C</b>` : flows ? 'Sendok di kutub positif: <b>tidak ada tembaga yang menempel</b>' : 'Tanpa ion: <b>muatan hampir tidak mengalir</b>',
      items: [
        { label: 'Tembaga di sendok', value: formatNumber(mg, 0), unit: 'mg' },
        { label: 'Tebal lapisan', value: formatNumber(good ? layer : 0, 1), unit: 'µm' },
        { label: 'Atom tembaga yang menempel', value: formatNumber(good ? now.atoms / 1e21 : 0, 2), unit: '× 10²¹' },
      ],
      note: `Contoh: luas permukaan sendok ${SPOON_AREA} cm² dan lapisannya rata. Semua arus dianggap dipakai untuk melapisi. Ion digambar sangat besar, dan waktunya dipercepat.`,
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
