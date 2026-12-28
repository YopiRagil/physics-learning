// Lanjut level: an AFM lever that jumps to the surface, a vibrating sensor that slows down above an atom, the light lever that
// magnifies the bend, and an atom dragged along the surface by a tip.
import { approach, atomEnergy, DRAG, dragAtom, dragForce, endSlope, frequencyShift, holdForce, jumpGap, MEV, pairForce, pairGradient, SENSOR, spotShift, steepest, TOUCH } from '../../../core/physics/atom-microscope';
import { BOLTZMANN_CONSTANT } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, frame, GRAPH, needle, num, runner, span, stage } from './view';

interface Values {
  topic: 'approach' | 'shift' | 'lever' | 'drag';
  spring: '0.5' | '5' | '40' | '1800'; // N/m
  radius: number; // nm
  distance: number; // nm
  bond: number; // eV
  length: number; // µm
  screen: number; // mm
  bend: number; // nm
  well: number; // meV
  barrier: number; // meV
}

const NM = 1e-9;
const NN = 1e-9;
const SENSOR_SPRING = 1800; // N/m
const SWEEP = 10; // s for approach and way back
const HOLD = 1.5;
const SLOW = 500; // slowing of the vibration dial
const DRAG_TIME = 7;
const COLD = 4; // K
const SPOT = 2e-3; // m, width of the light spot

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 172, scale: 1, yaw: 0.28, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Balok lentur AFM dengan jarum di ujungnya, sinar laser, dan atom yang digeser', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.12, 0.5] });

  /** Lever clamped at x0 and height y0, its free end at x1 and height y1; shape of an end-loaded beam. */
  const lever = (x0: number, y0: number, x1: number, y1: number) => {
    const shape = (u: number) => y0 + (y1 - y0) * (1.5 * u * u - 0.5 * u ** 3);
    view.box([x0 - 9, y0 + 3, 0], [22, 20, 40], COLORS.block, { bias: -20 });
    const count = 12;
    for (let i = 0; i < count; i += 1) {
      const [a, b] = [i / count, (i + 1) / count];
      const [xa, xb] = [x0 + (x1 + 8 - x0) * a, x0 + (x1 + 8 - x0) * b];
      view.face([[xa, shape(a), 10], [xb, shape(b), 10], [xb, shape(b) - 4, 10], [xa, shape(a) - 4, 10]], '#64748b', { bias: 10 });
      view.face([[xa, shape(a), -10], [xb, shape(b), -10], [xb, shape(b), 10], [xa, shape(a), 10]], COLORS.lever, { bias: 10 });
    }
  };

  let key = '';
  let path = approach(5, 10 * NM);
  const press = (v: Values, t: number): Readout => {
    const k = Number(v.spring);
    if (key !== `${v.spring} ${v.radius}`) { key = `${v.spring} ${v.radius}`; path = approach(k, v.radius * NM); }
    const last = path.base.length - 1;
    const at = Math.min(last, Math.round(clamp((t % (SWEEP + HOLD)) / SWEEP) * last));
    const back = at >= path.turn;
    const [high, low] = [path.base[0], path.base[path.turn - 1]];
    const scale = 58 / (high - low); // px per m
    const floor = -42;
    const [base, gap, force] = [path.base[at], path.gap[at], path.force[at]];
    const apex = floor + gap * scale;
    view.box([52, floor - 9, 0], [86, 18, 64], COLORS.slab, { bias: -300 });
    lever(-74, apex + 26 + (base - gap) * scale, 52, apex + 26);
    needle(view, camera, [52, apex, 0], 3, 24, 10, COLORS.extra, 30);
    const pull = Math.max(...path.force.map((f) => -f));
    if (Math.abs(force) > 0.03 * pull) {
      const long = 12 + 20 * Math.min(1, Math.abs(force) / pull);
      const from = apex + 8;
      view.arrow([70, from, 12], [70, from + (force < 0 ? -long : long), 12], force < 0 ? COLORS.go : COLORS.bad, 4, { bias: 200 });
    }
    view.label([-83, apex + 26 + (base - gap) * scale + 13, 0], 'k-muted', 'penjepit', { dy: -8 });
    view.label([52, floor - 18, 32], 'k-muted', 'permukaan', { dy: 13 });
    view.paint(kit.layer);

    const limit = 1.2 * Math.max(pull, ...path.force) / NN;
    const digits = high - low > 5 * NM ? 0 : 1;
    const [xa, xb] = [low / NM, high / NM];
    const { X, Y } = frame(kit, [xa, xb], [-limit, limit], ['tinggi penjepit (nm)', 'gaya (nN)'], [[xa, num(xa, digits)], [xb, num(xb, digits)]], [[-pull / NN, num(-pull / NN, 1)], [0, '0'], [pull / NN, num(pull / NN, 1)]]);
    kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), 'var(--c-stage-muted)', 0.8, '3 3');
    const trace = (from: number, to: number) => curve(path.base.slice(from, to).map((b, i) => [X(b / NM), Y(path.force[from + i] / NN)]));
    kit.path(trace(0, Math.min(at + 1, path.turn)), COLORS.go, 2);
    if (back) kit.path(trace(path.turn - 1, at + 1), COLORS.back, 2);
    kit.circle(X(base / NM), Y(force / NN), 4, COLORS.mark);
    kit.text(332, 240, 'biru: turun, jingga: naik', 'k-muted', 'middle');

    const jump = jumpGap(k, v.radius * NM);
    const steep = steepest(v.radius * NM);
    kit.text(12, 18, 'Mendekat lalu ditarik', 'k-strong');
    kit.text(388, 18, `F = ${num(force / NN, 2)} nN`, 'k-strong', 'end', force < 0 ? COLORS.go : COLORS.bad);
    kit.text(12, 34, `${back ? 'penjepit naik' : 'penjepit turun'}, k = ${formatNumber(k, 1)} N/m, R = ${formatNumber(v.radius, 0)} nm`, 'k-text');
    kit.text(200, 272, jump ? `Saat turun, jarum melompat dari jarak ${formatNumber(jump / NM, 2)} nm` : 'Balok cukup kaku: jarum tidak melompat', 'k-strong', 'middle', jump ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Tarikan bertambah paling curam ${formatNumber(steep, 1)} N/m, kekakuan balok ${formatNumber(k, 1)} N/m.`, 'k-muted', 'middle');
    return {
      formulaHtml: 'k (z<sub>penjepit</sub> − d) + F(d) = 0, melompat bila <b>∂F/∂z &gt; k</b>',
      items: [
        { label: 'Jarak jarum ke permukaan (d)', value: formatNumber(gap / NM, 2), unit: 'nm' },
        { label: 'Lengkung balok', value: num((gap - base) / NM, 2), unit: 'nm' },
        { label: 'Tarikan terbesar', value: formatNumber((TOUCH.hamaker * v.radius * NM) / (6 * TOUCH.contact ** 2) / NN, 1), unit: 'nN' },
      ],
      note: 'Lengkung negatif berarti balok tertarik ke permukaan. Contoh: tetapan Hamaker 1 × 10⁻¹⁹ J, jarak sentuh 0,165 nm, modulus 100 GPa. Skala tegak gambar disesuaikan dengan gerak balok. Lapisan air di udara tidak dihitung.',
    };
  };

  const shift = (v: Values, t: number): Readout => {
    const bond = v.bond * 1000 * MEV;
    const d = v.distance * NM;
    const [force, gradient] = [pairForce(d, bond), pairGradient(d, bond)];
    const change = frequencyShift(gradient, SENSOR_SPRING);
    const scale = 92; // px per nm
    const radius = 10.5;
    const floor = -56; // centres of the surface atoms
    view.box([40, floor - radius - 5, 0], [104, 9, 68], COLORS.slab, { bias: -300 });
    for (let i = -2; i <= 2; i += 1) for (let j = -1; j <= 1; j += 1) view.ball([40 + i * 21, floor, j * 21], radius, i || j ? COLORS.atom : COLORS.extra);
    const swing = 3 * Math.sin(2 * Math.PI * 1.2 * t);
    const centre = floor + v.distance * scale + swing;
    lever(-74, centre - swing + 46, 40, centre + 46);
    needle(view, camera, [40, centre, 0], radius, 44, 14, COLORS.tip, 20);
    view.ball([40, centre, 0], radius, COLORS.extra, { bias: 60 });
    view.paint(kit.layer);

    // dial: how far the vibration runs ahead of (+) or behind (-) a free sensor
    const [cx, cy, r] = [46, 214, 20];
    const turn = (2 * Math.PI * change * t) / SLOW;
    kit.circle(cx, cy, r, '#0f172a', COLORS.ideal);
    kit.line(cx, cy, cx, cy - r + 3, COLORS.ideal, 1.5, '3 2');
    kit.line(cx, cy, cx + (r - 3) * Math.sin(turn), cy - (r - 3) * Math.cos(turn), COLORS.mark, 2.5);
    kit.text(cx, cy + r + 13, 'selisih putaran', 'k-muted', 'middle');

    const list = span(0.25, 0.8, 110);
    const values = list.map((x) => frequencyShift(pairGradient(x * NM, bond), SENSOR_SPRING));
    const deep = Math.min(...values);
    const range: [number, number] = [deep * 1.15, -deep * 0.8];
    const { X, Y } = frame(kit, [0.25, 0.8], range, ['jarak antarpusat (nm)', 'Δf (Hz)'], [[0.25, '0,25'], [0.8, '0,8']], [[deep, num(deep, 0)], [0, '0']]);
    kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), 'var(--c-stage-muted)', 0.8, '3 3');
    const shown = list.map((x, i): [number, number] => [x, values[i]]).filter(([, y]) => y <= range[1]);
    kit.path(curve(shown.map(([x, y]) => [X(x), Y(y)])), COLORS.go, 2.2);
    if (change <= range[1]) kit.circle(X(v.distance), Y(change), 4.5, COLORS.mark);
    else kit.text(GRAPH.x + 8, GRAPH.y + 8, '▲ di atas grafik', 'k-muted');

    const tiny = Math.abs(change) < 1;
    const verdict = tiny ? 'Terlalu jauh: frekuensi hampir tidak berubah' : change < 0 ? 'Tarikan atom memperlambat getaran' : 'Terlalu dekat: getaran menjadi lebih cepat';
    const text = `${change > 0 ? '+' : ''}${num(change, Math.abs(change) < 10 ? 2 : 0)}`;
    kit.text(12, 18, 'Mendengar getaran', 'k-strong');
    kit.text(388, 18, `Δf = ${text} Hz`, 'k-strong', 'end', tiny ? COLORS.ideal : change < 0 ? COLORS.go : COLORS.bad);
    kit.text(12, 34, `frekuensi bebas ${formatNumber(SENSOR.frequency, 0)} Hz, k = ${formatNumber(SENSOR_SPRING, 0)} N/m`, 'k-text');
    kit.text(200, 272, verdict, 'k-strong', 'middle', tiny ? COLORS.warn : change < 0 ? COLORS.good : COLORS.bad);
    kit.text(200, 288, `Jarum kuning: selisih dengan getaran bebas, diperlambat ${SLOW} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `Δf = −(f₀ / 2k) ∂F/∂z = <b>${text} Hz</b>`,
      items: [
        { label: 'Gaya antaratom', value: num(force / 1e-12, Math.abs(force) < 1e-10 ? 1 : 0), unit: 'pN' },
        { label: 'Perubahan gaya ∂F/∂z', value: num(gradient, Math.abs(gradient) < 1 ? 3 : 1), unit: 'N/m' },
        { label: 'Frekuensi sekarang', value: formatNumber(SENSOR.frequency + change, 1), unit: 'Hz' },
      ],
      note: 'Rumus ini untuk ayunan yang sangat kecil dan ∂F/∂z jauh di bawah k. Gaya memakai model Lennard-Jones untuk satu pasang atom, tanpa tarikan bagian jarum lainnya.',
    };
  };

  const light = (v: Values, t: number): Readout => {
    const swing = Math.sin((2 * Math.PI * t) / 4);
    const now = v.bend * NM * swing;
    const slope = endSlope(v.bend * NM, v.length * 1e-6);
    const largest = spotShift(v.bend * NM, v.length * 1e-6, v.screen * 1e-3);
    const spot = spotShift(now, v.length * 1e-6, v.screen * 1e-3);
    const times = largest / (v.bend * NM);
    // the bend and the tilt of the light are drawn far too large; the drawn size still grows with the real one
    const drawn = (value: number, full: number, px: number) => px * Math.sign(value) * (Math.abs(value) / full) ** 0.4;
    const x1 = -70 + 40 + v.length * 0.22;
    const y = -36;
    const end = y + drawn(now, 10 * NM, 9);
    lever(-70, y, x1, end);
    needle(view, camera, [x1, end - 20, 0], 2, 18, 8, COLORS.extra, 0);
    const hit: Vec3 = [x1, end + 1, 0];
    const far = 40 + v.screen * 0.75;
    const shiftPx = drawn(spot, 48e-6, 13);
    const wall: Vec3 = [x1 - far * 0.55, y + far + shiftPx, 0];
    const source: Vec3 = [x1 + 40, y + 92, 0];
    view.box([source[0] + 3, source[1] + 7, 0], [20, 14, 14], COLORS.block, { bias: 40 });
    view.line([source, hit], COLORS.laser, 2.2, { bias: 60 });
    view.line([hit, wall], COLORS.laser, 2.2, { bias: 60 });
    const mid: Vec3 = [x1 - far * 0.55, y + far, 0];
    view.box([mid[0] - 3, mid[1] + 8, 0], [4, 15, 28], '#0ea5e9', { bias: 20 });
    view.box([mid[0] - 3, mid[1] - 8, 0], [4, 15, 28], '#6366f1', { bias: 20 });
    view.ball(wall, 3.5, COLORS.laser, { bias: 90 });
    view.label([source[0], source[1] + 14, 0], 'k-muted', 'laser', { dy: -5 });
    view.label([mid[0] - 3, mid[1] + 16, 0], 'k-muted', 'penerima cahaya', { dy: -10 });
    view.paint(kit.layer);

    // the receiver seen from the front
    const [bx, by, side] = [290, 74, 88];
    kit.rect(bx, by, side, side / 2 - 1, '#0369a1', 'none', 2);
    kit.rect(bx, by + side / 2 + 1, side, side / 2 - 1, '#4338ca', 'none', 2);
    kit.circle(bx + side / 2, by + side / 2 - shiftPx * 1.4, 19, '#f87171cc', '#fecaca');
    kit.text(bx + side / 2, by - 8, 'penerima dari depan', 'k-muted', 'middle');
    kit.text(bx + 5, by + 13, 'A', 'k-strong');
    kit.text(bx + 5, by + side - 5, 'B', 'k-strong');
    const uneven = (2 * spot) / SPOT; // evenly lit square spot
    kit.text(bx + side / 2, by + side + 18, `geser ${num(spot * 1e6, 3)} µm`, 'k-text', 'middle', COLORS.laser);
    kit.text(bx + side / 2, by + side + 34, uneven > 5e-6 ? 'A lebih terang' : uneven < -5e-6 ? 'B lebih terang' : 'A dan B sama', 'k-muted', 'middle');

    kit.text(12, 18, 'Tuas cahaya', 'k-strong');
    kit.text(388, 18, `${formatNumber(times, 0)} kali`, 'k-strong', 'end', COLORS.laser);
    kit.text(12, 34, `balok ${formatNumber(v.length, 0)} µm, penerima sejauh ${formatNumber(v.screen, 0)} mm`, 'k-text');
    kit.text(200, 272, `Gerak ${formatNumber(v.bend, 1)} nm menjadi geseran bintik ${largest < 1e-6 ? `${formatNumber(largest / NM, 0)} nm` : `${formatNumber(largest * 1e6, 2)} µm`}`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Lengkung balok dan geseran bintik digambar jauh dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `geser / z = 3D / L = <b>${formatNumber(times, 0)}</b>`,
      items: [
        { label: 'Kemiringan ujung balok', value: formatNumber(slope * 1e6, 1), unit: 'µrad' },
        { label: 'Geseran bintik terbesar', value: formatNumber(largest * 1e6, 3), unit: 'µm' },
        { label: 'Beda terang (A − B)/(A + B) terbesar', value: formatNumber(((2 * largest) / SPOT) * 100, 3), unit: '%' },
      ],
      note: 'Balok dilengkungkan gaya di ujungnya. Beda terang dihitung untuk bintik persegi 2 mm yang terangnya rata (contoh).',
    };
  };

  let dragKey = '';
  let trip = dragAtom(40 * MEV, 200 * MEV);
  const drag = (v: Values, t: number): Readout => {
    const [barrier, well] = [v.barrier * MEV, v.well * MEV];
    if (dragKey !== `${v.barrier} ${v.well}`) { dragKey = `${v.barrier} ${v.well}`; trip = dragAtom(barrier, well); }
    const clock = t % (DRAG_TIME + 3);
    const last = trip.tip.length - 1;
    const at = Math.min(last, Math.round(clamp(clock / DRAG_TIME) * last));
    const lift = clamp((clock - DRAG_TIME) / 1);
    const left = well * (1 - lift);
    const tip = trip.tip[at];
    const atom = trip.atom[at] + (trip.end * DRAG.spacing - trip.atom[at]) * lift;
    const step = 23;
    const scale = step / DRAG.spacing;
    const floor = -34;
    const x0 = -2 * step;
    view.box([0, floor - 2 * 11.5 - 5, 0], [9 * step, 10, 74], COLORS.slab, { bias: -300 });
    // resting places lie between two surface atoms of the row
    for (let i = -4; i <= 3; i += 1) for (let j = -1; j <= 1; j += 1) view.ball([(i + 0.5) * step, floor - 11.5, j * step], 11.5, COLORS.atom);
    const height = (x: number) => floor + 8.5 + 3.5 * (1 - Math.cos((2 * Math.PI * x) / DRAG.spacing)) / 2;
    view.line([[x0, floor + 1, 14], [x0 + 4 * step, floor + 1, 14]], COLORS.mark, 1.2, { dash: '3 3', bias: 40 });
    view.ball([x0 + atom * scale, height(atom), 0], 10, COLORS.extra, { bias: 60 });
    needle(view, camera, [x0 + tip * scale, floor + 34 + 26 * lift, 0], 8, 60, 24, COLORS.tip, 70);
    view.label([x0, floor + 1, 14], 'k-muted', 'awal', { dy: 44 });
    view.label([x0 + 4 * step, floor + 1, 14], 'k-muted', 'tujuan', { dy: 44 });
    view.paint(kit.layer);

    const top = v.barrier * 1.1;
    const bottom = -v.well * 1.05;
    const { X, Y } = frame(kit, [-0.5, 4.5], [bottom, top], ['tempat ke-', 'energi (meV)'], [[0, '0'], [2, '2'], [4, '4']], [[-v.well, num(-v.well, 0)], ...(v.barrier > 0.12 * v.well ? [[v.barrier, num(v.barrier, 0)] as [number, string]] : [[0, '0'] as [number, string]])]);
    kit.path(curve(span(-0.5, 4.5, 120).map((x) => [X(x), Y(atomEnergy(x * DRAG.spacing, tip, barrier, left) / MEV)])), COLORS.go, 2);
    kit.circle(X(atom / DRAG.spacing), Y(atomEnergy(atom, tip, barrier, left) / MEV) - 4, 4, COLORS.extra);

    const [hold, force] = [holdForce(barrier) / 1e-12, dragForce(well) / 1e-12];
    const moved = trip.end === DRAG.sites;
    const verdict = moved ? 'Atom ikut jarum sampai ke tujuan' : trip.end > 0 ? `Atom terlepas di tempat ke-${trip.end}` : 'Tarikan kurang kuat: atom tertinggal di tempat awal';
    const heat = (BOLTZMANN_CONSTANT * COLD) / MEV;
    kit.text(12, 18, 'Menggeser satu atom', 'k-strong');
    kit.text(388, 18, `tarikan ${formatNumber(force, 0)} pN`, 'k-strong', 'end', moved ? COLORS.good : COLORS.warn);
    kit.text(12, 34, lift > 0 ? 'jarum diangkat, atom tinggal di lembahnya' : 'jarum menyeret lembah energi (biru di grafik)', 'k-text');
    kit.text(200, 272, verdict, 'k-strong', 'middle', moved ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Permukaan menahan sampai ${formatNumber(hold, 0)} pN. Ini model, bukan hasil ukur.`, 'k-muted', 'middle');
    return {
      formulaHtml: `bergeser bila 0,607 W / w &gt; π U₀ / a: <b>${formatNumber(force, 0)} pN ${force > hold ? '&gt;' : '&lt;'} ${formatNumber(hold, 0)} pN</b>`,
      items: [
        { label: 'Tarikan jarum terbesar', value: formatNumber(force, 0), unit: 'pN' },
        { label: 'Tahanan permukaan', value: formatNumber(hold, 0), unit: 'pN' },
        { label: 'Energi panas kT pada 4 K', value: formatNumber(heat, 2), unit: 'meV' },
      ],
      note: 'Model: permukaan berupa gelombang energi, jarum berupa lembah selebar 0,15 nm. Atom dianggap dingin dan selalu turun ke lembah terdekat. Loncatan karena panas tidak dihitung.',
    };
  };

  const run = runner<Values>(
    { topic: 'approach', spring: '5', radius: 10, distance: 0.3, bond: 2, length: 100, screen: 40, bend: 1, well: 200, barrier: 40 },
    (v) => ({ approach: 2.2, shift: 0.7, lever: 1, drag: DRAG_TIME * 0.55 })[v.topic],
    (v, t) => { kit.clear(); return { approach: press, shift, lever: light, drag }[v.topic](v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
