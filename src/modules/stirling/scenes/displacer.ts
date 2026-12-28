// Dasar level: air sealed between two plates. A loose displacer moves the air to the other plate, a small piston turns the flywheel.
import { flywheel, kelvin, smallEngine } from '../../../core/physics/stirling';
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, clock, COLORS, hash, mix, niceMax, part, pathOf, stage, tube } from './view';

interface Values {
  topic: 'steps' | 'push';
  below: number; // °C
  above: number; // °C
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const SLOW = 0.16; // turns per second in the step view
const RUN = 10; // s
const TURN = 2 * Math.PI;
const [BOTTOM, TOP, WIDE] = [-88, -44, 58]; // inside of the wide chamber, px
const [SHAFT, BIG, SMALL_CRANK] = [40, 11, 9];

const tint = (celsius: number) => mix(COLORS.cold, COLORS.hot, clamp(celsius / 100));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 100, cy: 146, scale: 1, yaw: 0.5, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Mesin Stirling kecil di antara pelat panas dan pelat dingin dengan roda gila', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.1, 0.45] });
  let v: Values = { topic: 'steps', below: 90, above: 20 };
  let played = 0;

  /** The crank turns clockwise when `angle` grows and counter-clockwise when it falls. */
  const machine = (angle: number, time: number, state: { share: number }): void => {
    const lift = Math.cos(angle);
    // solid bodies, from the table up
    view.cylinder([0, BOTTOM - 9, 0], WIDE + 5, 9, tint(v.below), { bias: -900 });
    tube(view, [0, BOTTOM, 0], [0, TOP, 0], WIDE, '#64748b', { side: 'far', ends: false, bias: -700 });
    const floor = BOTTOM + 3 + ((lift + 1) / 2) * 2 * BIG; // underside of the displacer
    const thick = 14;
    view.cylinder([0, floor, 0], WIDE - 5, thick, '#a8a29e', { bias: -200, opacity: 0.92 });
    // air: each ball sits below or above; near the changeover it slips through the gap at the rim
    const count = 54;
    for (let i = 0; i < count; i += 1) {
      const down = clamp((state.share - (i + 0.5) / count) * 9 + 0.5); // 1 below, 0 above
      const slip = 1 - Math.abs(2 * down - 1);
      const heat = kelvin(down > 0.5 ? v.below : v.above) / 293;
      const spin = hash(i) * TURN + time * 0.5 * heat * (i % 2 ? 1 : -1);
      const reach = (12 + 40 * Math.sqrt(hash(i + 70))) * (1 - slip) + (WIDE - 2) * slip;
      const wave = 0.5 + 0.38 * Math.sin(time * 2.4 * heat + i * 2.1);
      const low = BOTTOM + 2 + wave * Math.max(2, floor - BOTTOM - 4);
      const high = floor + thick + 1 + wave * Math.max(2, TOP - floor - thick - 3);
      const y = high + (low - high) * down;
      view.ball([reach * Math.cos(spin), y, reach * Math.sin(spin)], 2.3, tint(v.above + (v.below - v.above) * down), { bias: down > 0.5 ? -400 : 60 });
    }
    view.cylinder([0, TOP, 0], WIDE + 5, 6, tint(v.above), { bias: 300 });
    // small cylinder with the power piston in front, on top of the cold plate
    const pistonZ = 28;
    const rise = Math.sin(angle);
    const face = TOP + 12 + (rise + 1) * SMALL_CRANK;
    tube(view, [0, TOP + 6, pistonZ], [0, TOP + 38, pistonZ], 13, '#cbd5e1', { side: 'far', ends: false, bias: 420 });
    view.cylinder([0, TOP + 6, pistonZ], 11, face - TOP - 6, '#bae6fd', { bias: 430, opacity: 0.35 });
    view.cylinder([0, face, pistonZ], 11, 7, COLORS.mark, { bias: 440 });
    tube(view, [0, TOP + 6, pistonZ], [0, TOP + 38, pistonZ], 13, '#cbd5e1', { ends: false, bias: 450, opacity: 0.18 });
    // shaft along z: flywheel behind, displacer crank in the middle, piston crank in front a quarter turn later
    const big = clock(BIG, angle);
    const small = clock(SMALL_CRANK, angle - Math.PI / 2);
    view.wheel([0, SHAFT, -34], 44, 8, '#64748b', { turn: -angle, bias: -100 });
    const point = ([x, y]: readonly number[], z: number): [number, number, number] => [x, SHAFT + y, z];
    view.line([[0, SHAFT, -30], [0, SHAFT, -5], point(big, -5), point(big, 5), [0, SHAFT, 5], [0, SHAFT, 23], point(small, 23), point(small, 33)], COLORS.rod, 4, { bias: 500 });
    view.line([point(big, 0), [0, SHAFT + big[1] - 58, 0], [0, floor + thick, 0]], '#d6d3d1', 2.6, { bias: 350 });
    view.line([point(small, pistonZ), [0, face + 7, pistonZ]], COLORS.mark, 3, { bias: 520 });
    view.label([0, SHAFT + 44, -34], 'k-muted', 'roda gila', { dy: -5 });
    view.paint(kit.layer);
    kit.text(172, view.at([0, BOTTOM - 4, 0]).y + 4, `bawah ${v.below} °C`, 'k-text', 'start', tint(v.below));
    kit.text(172, view.at([0, TOP + 3, 0]).y + 4, `atas ${v.above} °C`, 'k-text', 'start', tint(v.above));
  };

  const draw = (): Readout => {
    kit.clear();
    const engine = smallEngine(kelvin(v.below), kelvin(v.above));
    const gap = v.below - v.above;
    const way = gap < 0 ? -1 : 1;
    const now = v.topic === 'steps' ? { turns: played * SLOW, speed: SLOW, steady: 0, stop: Infinity } : flywheel(engine.work, played);
    const swing = now.turns * TURN;
    const angle = way * swing; // with the hot plate on top the engine only works the other way round
    const state = engine.at(angle);
    machine(angle, played, state);

    const joule = formatNumber(Math.abs(engine.work) * 1000, 1);
    if (v.topic === 'steps') {
      const turn = part(now.turns);
      const pressures = Array.from({ length: 49 }, (_, i) => engine.at(way * (i / 48) * TURN).pressure / 1000);
      const X = (u: number) => GRAPH.x + u * GRAPH.width;
      const Y = (p: number) => GRAPH.y + GRAPH.height * (1 - (p - 80) / 40);
      kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
      kit.text(GRAPH.x - 20, GRAPH.y - 12, 'tekanan udara (kPa)', 'k-muted');
      for (const p of [80, 100, 120]) kit.text(GRAPH.x - 5, Y(p) + 3.5, String(p), 'k-muted', 'end');
      kit.text(X(0.5), 210, '½', 'k-muted', 'middle');
      kit.text(X(1), 210, '1', 'k-muted', 'middle');
      kit.text(X(0.5), 224, 'putaran', 'k-muted', 'middle');
      kit.line(X(0), Y(STANDARD_ATMOSPHERE / 1000), X(1), Y(STANDARD_ATMOSPHERE / 1000), 'var(--c-stage-muted)', 1, '4 3');
      kit.path(pathOf(pressures.map((p, i) => [X(i / 48), Y(p)])), COLORS.mark, 2.2);
      kit.circle(X(turn), Y(state.pressure / 1000), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'putus-putus: udara luar', 'k-muted', 'middle');
      const rising = Math.cos(angle) * way > 0; // is the small piston going up?
      // exact wording: compare the pressure with the air outside and look at which way the piston goes
      const strong = state.pressure > STANDARD_ATMOSPHERE;
      const [words, color] = gap === 0 ? ['Piston naik dan turun, tetapi tidak ada usaha bersih', COLORS.metal]
        : rising && strong ? ['Udara panas menekan lebih kuat: piston terdorong naik', COLORS.hot]
          : !rising && !strong ? ['Udara dingin menyusut: udara luar menekan piston turun', COLORS.cold]
            : [`Piston ${rising ? 'naik' : 'turun'} terbawa putaran roda gila`, COLORS.metal];
      kit.text(12, 18, gap === 0 ? 'Suhu kedua pelat sama' : `Udara lebih banyak di ${state.share > 0.5 ? 'bawah' : 'atas'}`, 'k-strong');
      kit.text(388, 18, `${formatNumber(state.pressure / 1000, 0)} kPa`, 'k-strong', 'end', COLORS.mark);
      kit.text(12, 34, `usaha tiap putaran ${joule} mJ`, 'k-text');
      kit.text(200, 272, words, 'k-strong', 'middle', color);
      kit.text(200, 288, 'Diperlambat. Bola: udara yang sama terus, tidak keluar.', 'k-muted', 'middle');
    } else {
      const rpm = (t: number) => flywheel(engine.work, t).speed * 60;
      const top = niceMax(Math.max(60, now.steady * 60));
      const { X, Y } = axes(kit, GRAPH, RUN, top, 'waktu (detik)', 'putaran tiap menit');
      kit.path(pathOf(Array.from({ length: 61 }, (_, i) => [X((i / 60) * RUN), Y(rpm((i / 60) * RUN))])), COLORS.good, 2.2);
      kit.circle(X(Math.min(RUN, played)), Y(rpm(played)), 4.5, '#ffffff', '#0f172a');
      const halted = played >= now.stop;
      const runs = now.steady > 0;
      kit.text(12, 18, `Beda suhu ${Math.abs(gap)} °C`, 'k-strong');
      kit.text(388, 18, `${formatNumber(now.speed * 60, 0)} putaran/menit`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, gap === 0 ? 'tidak ada usaha bersih' : `berputar ${gap > 0 ? 'searah' : 'berlawanan'} jarum jam`, 'k-text');
      kit.text(200, 272, runs ? `Berputar terus, menuju ${formatNumber(now.steady * 60, 0)} putaran/menit` : halted ? (gap === 0 ? 'Berhenti: tanpa beda suhu tidak ada usaha' : 'Berhenti: usahanya kalah oleh gesekan') : 'Hanya dorongan awal, makin pelan', 'k-strong', 'middle', runs ? COLORS.good : COLORS.warn);
      kit.text(200, 288, 'Didorong 60 putaran/menit di awal. Waktu sebenarnya.', 'k-muted', 'middle');
    }
    return {
      formulaHtml: `beda suhu = ${v.below} − ${v.above < 0 ? `(${v.above})` : v.above} = <b>${formatNumber(gap, 0)} °C</b>`,
      items: [
        { label: 'Usaha gas tiap putaran', value: joule, unit: 'mJ' },
        { label: 'Habis untuk gesekan (contoh)', value: '9,5 + 20 × putaran tiap detik', unit: 'mJ' },
      ],
      note: 'Ukuran mesin dan gesekannya hanya contoh. Suhu udara di tiap sisi dianggap sama dengan suhu pelatnya.',
      done: v.topic === 'push' && played >= Math.min(RUN, now.stop),
    };
  };

  return {
    update(values) {
      v = values;
      played = 0;
      return draw();
    },
    tick(dt) {
      if (v.topic === 'push' && played >= Math.min(RUN, flywheel(smallEngine(kelvin(v.below), kelvin(v.above)).work, played).stop)) played = 0;
      played += dt;
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
