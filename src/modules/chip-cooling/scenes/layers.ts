// Menengah level: thermal resistances in series from the chip to the air, and how much a longer fin still helps.
import { chain, finArea, finEfficiency, finProfile, K, LIMIT, type Metal, sinkResistance } from '../../../core/physics/chip-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { air, axes, board, clamp, COLORS, curve, fins, GRAPH, hash, heat, MM, niceMax, part, runner, span, stage, WIDE } from './view';

interface Values { topic: 'chain' | 'fin'; filling: 'paste' | 'air'; metal: Metal; power: number; thickness: number; h: number; length: number }

const ROOM = 25;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 222, scale: 1, yaw: 0.5, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Prosesor, celah, alas logam, dan sirip yang ditumpuk, dengan grafik suhu tiap lapisan atau hambatan sirip', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.12, 0.5] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const length = v.length / 1000;
    const r = chain(K[v.filling], v.thickness * 1e-6, v.metal, v.h, length);
    const k = K[v.metal];
    const top = ROOM + v.power * r.total;
    const under = top - v.power * r.gap; // upper side of the filling
    const foot = ROOM + v.power * r.sink; // base plate where the fins stand
    const efficiency = finEfficiency(v.h, length, k);

    // ---- picture: the filling is drawn far too thick, so its layer can be seen
    board(view);
    const wide = 15 * MM * 1.6;
    view.box([0, 5, 0], [wide, 12, wide], heat(top), { bias: -700 });
    const thick = 3 + v.thickness / 45;
    view.box([0, 11 + thick / 2, 0], [wide, thick, wide], v.filling === 'paste' ? COLORS.gap : '#bae6fd', { bias: -600, opacity: v.filling === 'paste' ? 1 : 0.45 });
    const plate = 11 + thick;
    view.box([0, plate + 3, 0], [WIDE, 6, WIDE], heat((under + foot) / 2), { bias: -400 });
    const base = plate + 6;
    const high = v.length * MM;
    fins(view, base, high, (u) => heat(ROOM + (foot - ROOM) * finProfile(v.h, length, u, k)));
    for (let i = 0; i < 18; i += 1) {
      // heat beads: most of them leave the fin where it is hot, near the foot
      const rise = part(hash(i + 300) + t * 0.35);
      const tip = -Math.log(1 - hash(i + 310) * 0.95) / 3 / Math.max(0.3, efficiency) ** -1.2;
      const reach = Math.min(1, tip);
      const y = 2 + rise * (base + high * reach);
      const free = clamp((y - plate) / 8);
      view.ball([(2 * hash(i + 320) - 1) * (wide / 2 + free * (WIDE / 2 - wide / 2 - 4)), y, WIDE / 2 + 3], 2.6, '#fdba74', { bias: 200 });
    }
    air(view, base, high, true, 0.1 + v.h / 180, t, ROOM, foot, 18);
    view.label([WIDE / 2, plate + 3, 0], 'k-text', 'alas', { dx: 12, dy: 10, anchor: 'start', fill: COLORS.metal });
    view.label([0, 11 + thick / 2, wide / 2], 'k-text', v.filling === 'paste' ? 'pasta' : 'udara', { dx: -30, dy: 16, anchor: 'end', fill: COLORS.gap });
    view.label([0, 5, wide / 2], 'k-text', 'cip', { dy: 22, fill: COLORS.hot });
    view.paint(kit.layer);

    const three = (x: number) => formatNumber(x, 3);
    const over = top > LIMIT;
    const whole = (x: number) => formatNumber(x, 1);
    let readout: Readout;
    if (v.topic === 'chain') {
      const max = Math.max(100, niceMax(top));
      const { X, Y } = axes(kit, GRAPH, 3, max, '', 'suhu (°C)', false);
      const stops: [number, number, string][] = [[top, under, COLORS.gap], [under, foot, COLORS.metal], [foot, ROOM, COLORS.cold]];
      stops.forEach(([a, b, color], i) => {
        kit.path(curve([[X(i), Y(a)], [X(i + 1), Y(b)]]), color, 3);
        kit.text(X(i + 0.5), 210, ['celah', 'alas', 'sirip'][i], 'k-text', 'middle', color);
      });
      if (max <= 400) kit.line(X(0), Y(LIMIT), X(3), Y(LIMIT), COLORS.warn, 1.2, '4 3');
      // one bead of heat steps down the stairs
      const u = part(t * 0.25) * 3;
      const [a, b] = stops[Math.floor(u)];
      kit.circle(X(u), Y(a + (b - a) * (u % 1)), 4.2, '#ffffff', '#0f172a');
      const biggest = Math.max(r.gap, r.spread, r.sink);
      const name = biggest === r.gap ? `celah berisi ${v.filling === 'paste' ? 'pasta' : 'udara'}` : biggest === r.spread ? 'alas logam' : 'sirip ke udara';
      kit.text(332, 240, 'jalur kalor: kiri ke kanan', 'k-muted', 'middle');
      kit.text(12, 18, over ? `Hitungan: ${whole(top)} °C` : `Suhu cip ${whole(top)} °C`, 'k-strong');
      kit.text(388, 18, `total ${three(r.total)} °C/W`, 'k-strong', 'end', COLORS.mark);
      kit.text(12, 34, `celah ${three(r.gap)} + alas ${three(r.spread)} + sirip ${three(r.sink)} °C/W`, 'k-text');
      kit.text(200, 272, over ? 'Di atas 100 °C: prosesor sudah mati sebelum sepanas itu' : `Penghambat terbesar: ${name}`, 'k-strong', 'middle', over ? COLORS.warn : COLORS.good);
      readout = {
        formulaHtml: `T<sub>cip</sub> = T<sub>udara</sub> + P R = ${ROOM} + ${v.power} × ${three(r.total)} = <b>${whole(top)} °C</b>`,
        items: [
          { label: 'Beda suhu di celah', value: whole(v.power * r.gap), unit: '°C' },
          { label: 'Beda suhu di alas', value: whole(v.power * r.spread), unit: '°C' },
          { label: 'Beda suhu sirip ke udara', value: whole(v.power * r.sink), unit: '°C' },
          { label: 'Daya terbesar sampai 100 °C', value: formatNumber((LIMIT - ROOM) / r.total, 0), unit: 'W' },
        ],
      };
    } else {
      const max = niceMax(sinkResistance(v.h, 0.01, k));
      const { X, Y } = axes(kit, GRAPH, 100, max, 'panjang sirip (mm)', 'hambatan (°C/W)');
      const ideal = (mm: number) => 1 / (v.h * (0.0081 - 0.0009 + finArea(mm / 1000)));
      kit.path(curve(span(10, 100).map((mm) => [X(mm), Y(ideal(mm))])), COLORS.calm, 1.4);
      kit.path(curve(span(10, 100).map((mm) => [X(mm), Y(sinkResistance(v.h, mm / 1000, k))])), COLORS.good, 2.4);
      kit.circle(X(v.length), Y(r.sink), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'hijau: sirip nyata', 'k-muted', 'middle', COLORS.good);
      kit.text(332, 254, 'putih: jika sama panas', 'k-muted', 'middle', COLORS.calm);
      const gain = 1 - sinkResistance(v.h, length + 0.01, k) / r.sink;
      const tip = ROOM + (foot - ROOM) * finProfile(v.h, length, 1, k);
      const show = foot > LIMIT ? 'pangkal di atas 100 °C' : `pangkal ${whole(foot)} °C, ujung ${whole(tip)} °C`;
      kit.text(12, 18, `Efisiensi sirip ${formatNumber(100 * efficiency, 0)}%`, 'k-strong');
      kit.text(388, 18, `${three(r.sink)} °C/W`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, `sirip ${v.length} mm, ${show}`, 'k-text');
      kit.text(200, 272, `Tambah 10 mm lagi: hambatan turun ${formatNumber(100 * gain, 1)}%`, 'k-strong', 'middle', gain > 0.05 ? COLORS.good : COLORS.warn);
      readout = {
        formulaHtml: `η = tanh(mL) / (mL),&nbsp; m = √(2h / (k t)) → <b>${formatNumber(100 * efficiency, 0)}%</b>`,
        items: [
          { label: 'Luas semua sirip', value: formatNumber(finArea(length) * 1e4, 0), unit: 'cm²' },
          { label: 'Luas yang benar-benar terpakai', value: formatNumber(finArea(length) * efficiency * 1e4, 0), unit: 'cm²' },
        ],
      };
    }
    kit.text(200, 288, v.topic === 'chain' ? 'Tebal celah digambar jauh lebih besar dari aslinya.' : 'Jingga: panas. Biru: sejuk. Digambar 8 dari 20 sirip.', 'k-muted', 'middle');
    return { ...readout, note: 'Contoh: cip 15 × 15 mm, alas 90 × 90 mm, 20 sirip setebal 0,5 mm, udara 25 °C. h dianggap sama untuk semua panjang sirip; di alat nyata sirip panjang juga menghambat angin.' };
  };

  const run = runner<Values>({ topic: 'chain', filling: 'paste', metal: 'aluminium', power: 100, thickness: 50, h: 50, length: 40 }, 1, draw, orbit.reset, kit.destroy);
  return run.scene;
}
