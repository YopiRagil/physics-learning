// Lanjut level: the vector picture of the Lande factor, the sodium patterns in a weak field, and the change to a strong field.
import { CROSS_FIELD, D1, D2, FINE, lande, MAGNETON_WAVENUMBER, pStates, shift, sideView, sodiumLines, step } from '../../../core/physics/zeeman';
import type { Camera, Vec3 } from '../../../core/view3d';
import { clamp, clocked, colorOf, COLORS, ease, END, eyepiece, half, legend, num, PANEL, photon, shelf, stage, texts } from './view';

interface Values {
  topic: 'vector' | 'weak' | 'strong';
  state: 's' | 'p1' | 'p3';
  line: 'd1' | 'd2';
  field: number; // T, weak field
  strong: number; // T
}

const STATES = { s: { name: '3s½', l: 0, j: 0.5 }, p1: { name: '3p½', l: 1, j: 0.5 }, p3: { name: '3p³⁄₂', l: 1, j: 1.5 } };
const MAX = 150; // T
const NM = 5; // nm, half of the drawn wavelength range in a strong field
const MIDDLE = (D1 + D2) / 2;
const TALL = 12; // px per step of the moment, at full field

export function createScene(host: HTMLElement) {
  const camera: Camera = { cx: 122, cy: 156, scale: 1, yaw: 0.25, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Spin dan gerak edar elektron natrium, garis kuningnya di medan lemah dan di medan kuat', camera);

  const vector = (v: Values, time: number, playing: boolean) => {
    const { name, l, j } = STATES[v.state];
    const [L, S, J] = [l, 0.5, j].map((x) => Math.sqrt(x * (x + 1)));
    const g = lande(l, j);
    const size = 52;
    const tilt = Math.acos(j / J); // highest m
    const slow = playing ? time * 0.9 : 0.6;
    const fast = playing ? time * 7 : 0.4;
    const n: Vec3 = [Math.sin(tilt) * Math.cos(slow), Math.cos(tilt), Math.sin(tilt) * Math.sin(slow)];
    const u: Vec3 = [Math.cos(tilt) * Math.cos(slow), -Math.sin(tilt), Math.cos(tilt) * Math.sin(slow)];
    const w: Vec3 = [-Math.sin(slow), 0, Math.cos(slow)];
    const along = L === 0 ? 0 : (J * J + L * L - S * S) / (2 * J); // part of L along J
    const out = Math.sqrt(Math.max(0, L * L - along * along));
    const tipL = (a: number): Vec3 => [0, 1, 2].map((i) => size * (n[i] * along + (u[i] * Math.cos(a) + w[i] * Math.sin(a)) * out)) as unknown as Vec3;
    const tipJ = n.map((x) => x * J * size) as unknown as Vec3;
    const base = -46;
    const up = (p: Vec3): Vec3 => [p[0], p[1] + base, p[2]];
    const o: Vec3 = [0, base, 0];
    view.arrow([-84, base, -20], [-84, base + 112, -20], COLORS.field, 5, { bias: -80 });
    view.label([-84, base + 112, -20], 'k-muted', 'medan B', { dy: -6, fill: COLORS.field });
    view.line([o, [0, base + 126, 0]], '#64748b', 1, { dash: '3 4', bias: -40 });
    const r = Math.sin(tilt) * J * size;
    view.line(Array.from({ length: 33 }, (_, i) => [r * Math.cos((i * Math.PI) / 16), base + Math.cos(tilt) * J * size, r * Math.sin((i * Math.PI) / 16)] as const), '#64748b', 1, { bias: -30 });
    if (l) {
      view.line(Array.from({ length: 33 }, (_, i) => up(tipL((i * Math.PI) / 16))), '#4ade80', 0.9, { bias: -20, opacity: 0.6 });
      const tip = tipL(fast);
      view.arrow(o, up(tip), COLORS.good, 4, { bias: 10 });
      view.arrow(up(tip), up(tipJ), COLORS.long, 4, { bias: 12 });
    } else view.arrow([5, base, 0], [tipJ[0] + 5, tipJ[1] + base, tipJ[2]], COLORS.long, 4, { bias: 12 });
    view.arrow(o, up(tipJ), COLORS.idle, 4, { bias: 8 });
    view.ball(o, 6, COLORS.electron, { bias: 14 });
    view.paint(kit.layer);

    // moment along the field: L_z + 2 S_z = J_z + S_z, a wobble around g m
    const spinZ = (a: number) => (tipJ[1] - tipL(a)[1]) / size;
    const { x, width: wide } = PANEL;
    const [top, height] = [66, 124];
    const Y = (m: number) => top + (height * (3 - m)) / 4;
    kit.path(`M ${x} ${top} V ${top + height} H ${x + wide}`, 'var(--c-stage-muted)', 1);
    for (const m of [-1, 0, 1, 2, 3]) kit.text(x - 5, Y(m) + 3.5, num(m, 0), 'k-muted', 'end');
    kit.text(x + wide / 2, 54, 'momen searah B (μ_B)', 'k-muted', 'middle');
    kit.path(Array.from({ length: 105 }, (_, i) => `${i ? 'L' : 'M'} ${x + i} ${Y(j + spinZ((i / 104) * END * 7)).toFixed(1)}`).join(' '), COLORS.long, 1.2);
    kit.line(x, Y(g * j), x + wide, Y(g * j), COLORS.same, 2);
    if (playing) kit.circle(x + (wide * time) / END, Y(j + spinZ(fast)), 3.5, '#ffffff', '#0f172a');
    kit.text(x + wide / 2, top + height + 13, 'waktu', 'k-muted', 'middle');
    legend(kit, 0, 'kuning: rata-ratanya', COLORS.same);
    kit.text(12, 246, l ? 'hijau: edar L' : 'edar: tidak ada', 'k-muted', 'start', COLORS.good);
    kit.text(112, 246, 'merah: spin S', 'k-muted', 'start', COLORS.long);
    kit.text(196, 246, 'putih: J', 'k-muted', 'start', COLORS.idle);

    texts(kit, `Mengapa g berbeda: tingkat ${name}`, `g = ${num(g, 2)}`, `J = ${half(j)}, dilihat pada m = ${half(j)}`, l === 0 ? 'Hanya spin: momennya dua kali lipat, tanpa goyangan' : `Momennya bergoyang di sekitar ${num(g * j, 2)} μ_B`, 'Gambaran vektor. Laju kedua putaran hanya contoh.', COLORS.good);
    return {
      formulaHtml: `g = 1 + [J(J+1) + S(S+1) − L(L+1)] / [2J(J+1)] = <b>${num(g, 3)}</b>`,
      items: [
        { label: 'Bilangan L, S, J', value: `${l}, 1/2, ${half(j)}` },
        { label: 'Momen rata-rata searah B', value: num(g * j, 2), unit: 'μ_B' },
        { label: 'Anak tangga (2J + 1)', value: 2 * j + 1 },
      ],
      note: 'Yang digambar besar momen tanpa tandanya. Momen elektron sungguhan berlawanan arah dengan L dan S. Faktor spin dibulatkan menjadi 2.',
    };
  };

  const weak = (v: Values, time: number, playing: boolean) => {
    const j = v.line === 'd1' ? 0.5 : 1.5;
    const [gu, gl] = [lande(1, j), lande(0, 0.5)];
    const middle = v.line === 'd1' ? D1 : D2;
    const lines = sodiumLines(0).filter((x) => x.j === j).map((x) => ({ ...x, factor: gu * x.from - gl * x.to })).sort((a, b) => b.factor - a.factor);
    const unit = shift(middle, v.field) * 1000; // pm, normal shift
    const [upper, lower] = [58, -50];
    const px = (TALL * v.field) / 2;
    const place = (up: boolean, m: number): Vec3 => [m * 46, (up ? upper + gu * m * px : lower + gl * m * px), 0];
    for (let m = -j; m <= j; m += 1) {
      const p = place(true, m);
      shelf(view, p[0] / 38, p[1], COLORS.shelf);
      view.label(p, 'k-muted', `m ${half(m)}`, { dy: -13 });
    }
    for (const m of [-0.5, 0.5]) {
      const p = place(false, m);
      shelf(view, p[0] / 38, p[1], COLORS.low);
      view.label([p[0], p[1], 17], 'k-muted', `m ${half(m)}`, { dy: 17 });
    }
    const beat = END / (lines.length + 0.5);
    const count = playing ? Math.min(lines.length, Math.floor(time / beat)) : lines.length;
    lines.forEach((x, i) => {
      const [a, b] = [place(true, x.from), place(false, x.to)];
      view.line([[a[0], a[1] - 4, 0], [b[0], b[1] + 5, 0]], colorOf(x.q), 0.8 + 2.4 * x.strength, { bias: 40, opacity: !playing ? 0.9 : i < count ? 0.45 : 0.08 });
    });
    let now = `${lines.length} loncatan, ${v.field === 0 ? 'satu garis' : 'tangga tidak sama'}`;
    if (playing && count < lines.length) {
      const x = lines[count];
      const s = time / beat - count;
      const [a, b] = [place(true, x.from), place(false, x.to)];
      const f = ease((s - 0.2) / 0.4);
      view.ball([a[0] + (b[0] - a[0]) * f, a[1] + 5 + (b[1] - a[1]) * f, 0], 5, COLORS.electron, { bias: 120 });
      if (s > 0.4) photon(view, (a[0] + b[0]) / 2 + 20 + 90 * (s - 0.4), 6, 20, colorOf(x.q), time * 20);
      now = `loncatan ${count + 1} dari ${lines.length}: m ${half(x.from)} ke ${half(x.to)}`;
    }
    view.paint(kit.layer);

    eyepiece(kit, lines.map((x, i) => ({ at: -x.factor * unit, weight: i < count ? x.strength * sideView(x.q) : 0, color: colorOf(x.q) })), 3, 64, [[-50, '−50'], [0, '0'], [50, '50']], 'pergeseran (pm)', `garis ${v.line === 'd1' ? 'D1' : 'D2'} dari samping`, v.field === 0 ? 2.8 : 0.75);
    legend(kit, 0, 'kuning: m tetap', COLORS.same);
    legend(kit, 1, 'biru: m turun 1', COLORS.short);
    legend(kit, 2, 'merah: m naik 1', COLORS.long);
    kit.text(12, 254, `g atas ${v.line === 'd1' ? '2/3' : '4/3'}, g bawah 2`, 'k-muted', 'start', COLORS.same);
    const least = Math.min(...lines.slice(1).map((x, i) => lines[i].factor - x.factor)) * unit;
    const flat = v.field === 0;
    texts(kit, `Garis ${v.line === 'd1' ? 'D1' : 'D2'} natrium`, `${num(v.field, 2)} T`, now, flat ? 'Tanpa medan semuanya berimpit menjadi satu garis' : least < 3 ? `Ada ${lines.length} garis, sebagian masih berimpit` : `Tangga atas dan bawah tidak sama: ${lines.length} garis`, 'Tinggi tangga sangat dilebihkan. Warna hanya penanda, aslinya kuning.', flat ? COLORS.idle : COLORS.good);
    const outer = lines[0];
    return {
      formulaHtml: `Δλ = (g<sub>atas</sub> m<sub>atas</sub> − g<sub>bawah</sub> m<sub>bawah</sub>) × ${num(unit, 1)} pm; garis terluar ±${v.line === 'd1' ? '4/3' : '5/3'} × ${num(unit, 1)} = <b>±${num(outer.factor * unit, 1)} pm</b>`,
      items: [
        { label: 'Jarak tangga atas', value: num(step(v.field, gu), 1), unit: 'µeV' },
        { label: 'Jarak tangga bawah', value: num(step(v.field, gl), 1), unit: 'µeV' },
        { label: 'Jarak garis terdekat', value: num(least, 1), unit: 'pm' },
      ],
      note: `Panjang gelombang tanpa medan ${num(middle, 3)} nm. Tebal garis loncatan mengikuti kekuatannya. Rumus g berlaku karena medannya jauh di bawah ${num(CROSS_FIELD, 0)} T.`,
    };
  };

  const strong = (v: Values, time: number, playing: boolean) => {
    const field = playing ? v.strong * ease(time / (END - 1)) : v.strong;
    const X = (nm: number) => ((nm - MIDDLE) / NM) * 100;
    const Z = (b: number) => 60 - (b / MAX) * 120;
    view.face([[-104, 0, -62], [104, 0, -62], [104, 0, 62], [-104, 0, 62]], '#13233f', { bias: -400 });
    const grid = Array.from({ length: 21 }, (_, i) => (i * MAX) / 20);
    const tracks = grid.map((b) => sodiumLines(Math.max(b, 1e-6)));
    const key = (x: { j: number; from: number; to: number }) => `${x.j},${x.from},${x.to}`;
    for (const first of tracks[0]) {
      const steps = tracks.map((all) => all.find((x) => key(x) === key(first)));
      for (let i = 1; i < steps.length; i += 1) {
        const [a, b] = [steps[i - 1], steps[i]];
        if (!a || !b || Math.abs(X(a.wavelength)) > 104 || Math.abs(X(b.wavelength)) > 104) continue;
        view.line([[X(a.wavelength), 0.5, Z(grid[i - 1])], [X(b.wavelength), 0.5, Z(grid[i])]], colorOf(first.q), 1.4, { bias: -300, opacity: clamp(b.strength * sideView(b.q) * 1.6, 0.06, 0.8) });
      }
    }
    const now = sodiumLines(field);
    const z = Z(field);
    view.line([[-104, 1, z], [104, 1, z]], '#e2e8f0', 1.4, { bias: 60 });
    // lines at the same place add up
    const sticks: { x: number; size: number; q: number }[] = [];
    for (const l of now) {
      const x = X(l.wavelength);
      const size = l.strength * sideView(l.q);
      const same = sticks.find((s) => Math.abs(s.x - x) < 0.4);
      if (same) same.size += size; else sticks.push({ x, size, q: l.q });
    }
    for (const s of sticks) if (Math.abs(s.x) < 104 && s.size > 0.004) view.line([[s.x, 1, z], [s.x, 1 + 34 * s.size, z]], field === 0 ? COLORS.same : colorOf(s.q), 3, { bias: 80 });
    view.label([-104, 0, 62], 'k-muted', '584', { dy: 14 });
    view.label([0, 0, 62], 'k-muted', 'panjang gelombang (nm)', { dy: 26 });
    view.label([104, 0, 62], 'k-muted', '594', { dy: 14, dx: 4, anchor: 'end' });
    view.label([X(D1), 0, 62], 'k-muted', 'D1', { dy: 12, dx: 5 });
    view.label([X(D2), 0, 62], 'k-muted', 'D2', { dy: 12, dx: -5 });
    view.label([-104, 0, -62], 'k-muted', '150 T', { dy: -10 });
    view.paint(kit.layer);

    // energies of the six 3p states
    const { x, width: w } = PANEL;
    const [top, height, high] = [66, 124, 160];
    const GX = (b: number) => x + (w * b) / MAX;
    const GY = (e: number) => top + (height * (1 - e / high)) / 2;
    kit.path(`M ${x} ${top} V ${top + height} H ${x + w}`, 'var(--c-stage-muted)', 1);
    kit.text(x + w / 2, 54, 'energi 3p (per cm)', 'k-muted', 'middle');
    for (const e of [-100, 0, 100]) kit.text(x - 5, GY(e) + 3.5, num(e, 0), 'k-muted', 'end');
    for (const b of [0, 75, 150]) kit.text(GX(b), top + height + 13, String(b), 'k-muted', 'middle');
    kit.text(x + w / 2, top + height + 24, 'medan (T)', 'k-muted', 'middle');
    const levels = grid.map(pStates);
    levels[0].forEach((_, i) => kit.path(levels.map((all, n) => `${n ? 'L' : 'M'} ${GX(grid[n]).toFixed(1)} ${GY(all[i].energy).toFixed(1)}`).join(' '), levels[0][i].j === 1.5 ? '#7dd3fc' : '#c4b5fd', 1.6));
    kit.line(GX(field), top, GX(field), top + height, '#e2e8f0', 1, '3 3');
    legend(kit, 1, 'biru: dari 3p³⁄₂', '#7dd3fc');
    legend(kit, 2, 'ungu: dari 3p½', '#c4b5fd');

    const ratio = field / CROSS_FIELD;
    // share of the light in the six lines that survive in a strong field
    const total = now.reduce((sum, l) => sum + l.strength, 0);
    const kept = now.filter((l) => Math.abs(l.from) === 1.5 || (l.j === 1.5 ? (l.from > 0 ? l.q === 0 : l.q === -1) : l.from > 0 ? l.q === 1 : l.q === 0)).reduce((sum, l) => sum + l.strength, 0) / total;
    const status = field < 0.05 ? 'Tanpa medan: hanya D1 dan D2' : ratio < 1 / 3 ? 'Medan lemah: D1 dan D2 terbelah sendiri-sendiri' : ratio < 1.5 ? 'Peralihan: kedua kelompok bercampur' : 'Medan kuat: menjadi tiga kelompok garis';
    texts(kit, 'Natrium di medan sangat kuat', `${num(field, 0)} T`, `μ_B × B = ${num(ratio, 2)} kali jarak D1–D2`, status, 'Tinggi batang: terang dilihat dari samping. Warna hanya penanda.', field < 0.05 ? COLORS.idle : ratio < 1.5 ? COLORS.warn : COLORS.good);
    return {
      formulaHtml: `μ<sub>B</sub>B / ΔE = 0,4669 × ${num(field, 0)} / 17,196 = <b>${num(ratio, 2)}</b>`,
      items: [
        { label: 'Energi magnet (μ_B × B)', value: num(MAGNETON_WAVENUMBER * field, 1), unit: 'per cm' },
        { label: 'Jarak 3p³⁄₂ dan 3p½', value: num(FINE, 1), unit: 'per cm' },
        { label: 'Terang di enam garis yang bertahan', value: num(100 * kept, 1), unit: '%' },
      ],
      note: 'Energi dihitung tepat untuk L·S ditambah medan. Spin inti dan suku B² tidak dihitung. Magnet tetap terkuat sekitar 45 T.',
    };
  };

  return clocked<Values>(kit, svg, camera, { topic: 'vector', state: 'p3', line: 'd1', field: 1, strong: 40 }, () => 0, (v, time, playing) => (v.topic === 'weak' ? weak : v.topic === 'strong' ? strong : vector)(v, time, playing), { yaw: 0.15, pitch: [0.15, 0.6] });
}
