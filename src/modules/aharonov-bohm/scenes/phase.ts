// Menengah level: clock hands on two paths around a magnet, the sum of A around a loop, and hidden flux against an ordinary field.
import { bentPattern, envelope, FLUX_STEP, hiddenPattern, middle, NEEDLE, potential, roundFlux, swept } from '../../../core/physics/aharonov-bohm';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, graph, hand, legend, magnet, num, paintedScreen, PLACE, plate, runner, source, span, stage, texts } from './view';

interface Values {
  topic: 'clock' | 'loop' | 'field';
  flux: number; // h/e
  radius: number; // nm
  place: 'around' | 'beside';
  kind: 'hidden' | 'open';
}

const END = 8; // s on screen
const NM = 0.9; // px per nm in the loop picture
const degrees = (x: number) => `${num((x * 180) / Math.PI, 0)}°`;
/** Path over the +z side (side = 1) or the -z side from the source to the middle of the screen. */
const route = (side: 1 | -1): [number, number][] => [...span(0, 1, 30).map((u) => [-100 + 100 * u, side * 46 * Math.sin((u * Math.PI) / 2)] as [number, number]), ...span(0, 1, 30).slice(1).map((u) => [100 * u, side * 46 * Math.cos((u * Math.PI) / 2)] as [number, number])];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, yaw: 0.2, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Dua jalan elektron mengelilingi magnet panjang, dengan jarum fase dan potensial vektor di sekelilingnya', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.22, pitch: [0.2, 1.1] });
  let topic = '';

  /** Arrows of A around the magnet: tangential, shorter further away. */
  const potentialArrows = (flux: number) => {
    if (!flux) return;
    for (const [r, n] of [[24, 6], [42, 8], [62, 10]]) for (let k = 0; k < n; k += 1) {
      const a = (2 * Math.PI * (k + 0.5)) / n;
      const half = ((Math.sign(flux) * (0.35 + 0.65 * Math.abs(flux) / 2)) * 300) / r; // px
      const [x, z] = [r * Math.cos(a), r * Math.sin(a)];
      const [tx, tz] = [Math.sin(a), -Math.cos(a)]; // y × r
      view.arrow([x - tx * half, -26, z - tz * half], [x + tx * half, -26, z + tz * half], COLORS.potential, 2.6, { bias: -120, opacity: 0.75 });
    }
  };

  const clock = (v: Values, time: number): Readout => {
    const u = clamp(time / (END - 1.5));
    potentialArrows(v.flux);
    magnet(view, 0, v.flux, 8);
    const phases = ([1, -1] as const).map((side) => {
      const path = route(side);
      const turn = swept(path);
      const at = u * (path.length - 1);
      const i = Math.min(path.length - 2, Math.floor(at));
      const mix = (a: number, b: number) => a + (b - a) * (at - i);
      const [x, z] = [mix(path[i][0], path[i + 1][0]), mix(path[i][1], path[i + 1][1])];
      const color = side === 1 ? COLORS.one : COLORS.two;
      view.line(path.map(([a, b]) => [a, 0, b] as Vec3), color, 2, { bias: 5 * side });
      view.ball([x, 0, z], 5, color, { bias: 30 });
      return -v.flux * mix(turn[i], turn[i + 1]); // electron: phase = -(e/ħ) ∫ A·dl
    });
    view.box([-106, 0, 0], [12, 14, 14], '#64748b');
    view.box([104, 0, 0], [4, 30, 30], '#64748b');
    view.label([-106, 0, 0], 'k-muted', 'sumber', { dy: -15 });
    view.label([104, 0, 0], 'k-muted', 'layar', { dy: -24 });
    view.label([0, 30, 0], 'k-muted', 'magnet', { dy: -25, fill: COLORS.field });
    if (v.flux) view.label([0, -26, 76], 'k-muted', 'panah hijau: potensial A', { dy: 12, fill: COLORS.potential });
    view.paint(kit.layer);

    const dial = (x: number, phase: number, color: string, name: string) => {
      kit.circle(x, 84, 20, '#0f172a', '#64748b');
      hand(kit, x, 84, 16, phase, color);
      kit.text(x, 118, name, 'k-muted', 'middle', color);
    };
    dial(306, phases[0], COLORS.one, 'jalan jingga');
    dial(366, phases[1], COLORS.two, 'jalan biru');
    const [sx, sy] = [336, 178];
    kit.circle(sx, sy, 42, '#0f172a', '#64748b');
    const join = hand(kit, sx, sy, 20, phases[0], COLORS.one);
    const end = hand(kit, join[0], join[1], 20, phases[1], COLORS.two);
    if (Math.hypot(end[0] - sx, end[1] - sy) > 1) kit.line(sx, sy, end[0], end[1], '#ffffff', 1.6, '3 2');
    legend(kit, 0, 'putih: hasil gabungan');
    const difference = phases[1] - phases[0];
    const now = Math.cos(difference / 2) ** 2;
    legend(kit, 1, `terang ${formatNumber(100 * now, 0)}%`, COLORS.mark);
    const final = middle(v.flux);
    const arrived = u >= 1;
    const status = !v.flux ? 'Tanpa fluks: kedua jarum tidak diputar magnet' : !arrived ? 'Kedua jarum berputar berlawanan arah' : final > 0.999 ? 'Kedua jarum searah lagi: tengah layar terang penuh' : final < 0.001 ? 'Kedua jarum berlawanan: tengah layar gelap' : `Beda jarum ${degrees(difference)}: terangnya ${formatNumber(100 * final, 0)}%`;
    texts(kit, 'Jarum fase di dua jalan', `Φ = ${num(v.flux)} h/e`, 'Medan magnet hanya ada di dalam silinder ungu', status, 'Hanya putaran akibat magnet yang digambar. Lintasan tidak berskala.', arrived && v.flux ? COLORS.good : COLORS.idle, COLORS.field);
    return {
      formulaHtml: `Δφ = eΦ/ħ = 2π × ${num(v.flux)} = <b>${degrees(2 * Math.PI * v.flux)}</b>`,
      items: [
        { label: 'Fluks', value: num(v.flux * FLUX_STEP * 1e15), unit: '× 10⁻¹⁵ Wb' },
        { label: 'Beda jarum sekarang', value: degrees(difference) },
        { label: 'Terang di tengah pada akhirnya', value: formatNumber(100 * final, 0), unit: '%' },
      ],
      note: 'Elektron bermuatan negatif, jadi jarumnya mundur saat berjalan searah A. Pembagian putaran ke tiap jalan bergantung pada pilihan potensial; yang bisa diukur hanya bedanya.',
    };
  };

  const loop = (v: Values, time: number): Readout => {
    const u = clamp(time / (END - 1));
    const around = v.place === 'around';
    const centre = around ? 0 : v.radius + 45; // nm
    const shiftView = around ? 0 : -v.radius * 0.5 - 22;
    const points = span(0, 1, 90).map((s) => { const a = Math.PI - 2 * Math.PI * s; return [centre + v.radius * Math.cos(a), v.radius * Math.sin(a)] as [number, number]; });
    const sums = swept(points).map((angle) => (v.flux * angle) / (2 * Math.PI)); // in h/e
    const at = Math.round(u * 90);
    const place = ([x, z]: [number, number], y = 0): Vec3 => [(x + shiftView) * NM, y, z * NM];
    view.cylinder([shiftView * NM, -30, 0], 25 * NM, 60, COLORS.magnet, { bias: 6, top: '#ddd6fe' });
    if (v.flux) view.arrow([shiftView * NM, 32, 0], [shiftView * NM, 32 + 26 * Math.sign(v.flux), 0], '#ffffff', 3, { bias: 80 });
    view.line(points.map((p) => place(p)), '#64748b', 2, { bias: -2 });
    if (at > 0) for (let i = 0; i < at; i += 1) view.line([place(points[i]), place(points[i + 1])], sums[i + 1] >= sums[i] ? COLORS.potential : COLORS.warn, 3);
    if (v.flux) for (let i = 5; i < 90; i += 10) {
      const [x, z] = points[i];
      const r = Math.hypot(x, z);
      const long = Math.sign(v.flux) * Math.min(24, (Math.abs(v.flux) * 1800) / r);
      const [px, , pz] = place(points[i]);
      view.arrow([px, 0, pz], [px + (long * z) / r, 0, pz - (long * x) / r], '#bbf7d0', 2.4, { bias: 20 });
    }
    view.ball(place(points[at]), 5, COLORS.mark, { bias: 40 });
    view.label([shiftView * NM, -30, 0], 'k-muted', 'magnet', { dy: 22, fill: COLORS.field });
    view.paint(kit.layer);
    const high = Math.max(0.5, Math.abs(v.flux));
    const { X, Y, curve } = graph(kit, [0, 100], [-high, high], [[0, '0'], [50, '50'], [100, '100']], [[-high, num(-high)], [0, '0'], [high, num(high)]], 'keliling (%)', 'jumlah A (h/e)');
    kit.line(X(0), Y(0), X(100), Y(0), '#64748b', 1, '3 3');
    if (at > 0) kit.path(curve(sums.slice(0, at + 1).map((s, i) => [(100 * i) / 90, s] as [number, number])), COLORS.potential, 2.4);
    kit.circle(X((100 * at) / 90), Y(sums[at]), 4, '#ffffff', '#0f172a');
    legend(kit, 0, 'hijau: bertambah', COLORS.potential);
    legend(kit, 1, 'jingga: berkurang', COLORS.warn);
    const done = u >= 1;
    const total = around ? v.flux : 0;
    const status = !v.flux ? 'Tanpa fluks: potensialnya nol di gambar ini' : !done ? 'Menjumlahkan A sepanjang lingkaran' : around ? 'Jumlahnya tepat sama dengan fluks di dalam lingkaran' : 'Bertambah dan berkurang sama banyak: jumlahnya nol';
    texts(kit, 'Jumlah A satu putaran', `${num(sums[at])} h/e`, around ? 'Lingkaran mengelilingi magnet' : 'Lingkaran berada di samping magnet', status, 'Ukuran berskala: jari-jari magnet 25 nm.', done && v.flux ? COLORS.good : COLORS.idle, COLORS.potential);
    const near = around ? v.radius : 45;
    return {
      formulaHtml: `∮ A·dl = Φ<sub>di dalam</sub> = <b>${num(total)} h/e</b>`,
      items: [
        { label: around ? 'A di lingkaran' : 'A di titik terdekat', value: num(potential(v.flux, near * 1e-9) * 1e9, 1), unit: '× 10⁻⁹ T m' },
        { label: 'Medan magnet di lingkaran', value: '0', unit: 'T' },
        { label: 'Fluks di dalam lingkaran', value: num(total), unit: 'h/e' },
      ],
      note: 'Di luar magnet yang sangat panjang, A = Φ/(2πr): makin jauh makin kecil, tetapi kelilingnya makin panjang.',
    };
  };

  const field = (v: Values, time: number): Readout => {
    const steps = v.flux * clamp(time / (END - 2));
    const open = v.kind === 'open';
    const pattern = open ? (u: number) => bentPattern(u, steps) : (u: number) => hiddenPattern(u, steps);
    const reach = 5;
    source(view);
    plate(view);
    const { plate: wall, screen, slit, half } = PLACE;
    if (open) {
      view.box([wall + 24, 0, 0], [30, 40, 60], COLORS.magnet, { opacity: 0.3, bias: 30 });
      if (steps) for (const z of [-20, 0, 20]) view.arrow([wall + 24, -14 * Math.sign(steps), z], [wall + 24, 14 * Math.sign(steps), z], '#ffffff', 2.6, { bias: 60 });
    } else magnet(view, wall + 16, steps);
    const bend = open ? -(steps / reach) * half : 0;
    for (const [z, color] of [[slit, COLORS.one], [-slit, COLORS.two]] as [number, string][]) {
      view.line([[PLACE.source, 0, 0], [wall, 0, z]], color, 1.8, { bias: -4 });
      view.line([[wall, 0, z], [wall + 24, 0, z * 0.8], [screen, 0, bend]], color, 1.8, { bias: -4 });
    }
    paintedScreen(view, pattern, reach);
    view.label([wall + 20, -34, 0], 'k-muted', open ? 'medan di kedua jalan' : 'medan terkurung', { dy: 18, dx: 14, fill: COLORS.field });
    view.label([screen, 34, 0], 'k-muted', 'layar', { dy: -18 });
    view.paint(kit.layer);
    const { X, Y, curve } = graph(kit, [-reach, reach], [0, 1.05], [[-4, '−4'], [0, '0'], [4, '4']], [[0, '0'], [1, '100']], 'tempat (jarak garis)', 'terang (%)');
    const xs = span(-reach, reach, 200);
    kit.path(curve(xs.map((x) => [x, envelope(open ? x + steps : x)] as [number, number])), COLORS.warn, 1.6);
    kit.path(curve(xs.map((x) => [x, pattern(x)] as [number, number])), COLORS.electron, 1.8);
    kit.line(X(0), Y(0), X(0), Y(1.05), '#64748b', 1, '3 3');
    legend(kit, 0, 'jingga: batas terang', COLORS.warn);
    legend(kit, 1, 'biru: garis-garisnya', COLORS.electron);
    const side = steps > 0 ? 'kiri' : 'kanan';
    const status = Math.abs(steps) < 0.005 ? 'Belum ada fluks: pola masih di tengah' : open ? 'Garis dan batas terangnya bergeser bersama' : 'Hanya garis yang bergeser, batas terangnya tetap';
    texts(kit, open ? 'Medan biasa di jalur elektron' : 'Medan tersembunyi', `Φ = ${num(steps)} h/e`, open ? 'Setiap elektron dibelokkan gaya magnet' : 'Tidak ada gaya magnet pada elektron', status, 'Fluks dinaikkan perlahan. Sudut belok sangat dilebihkan.', Math.abs(steps) < 0.005 ? COLORS.idle : COLORS.good, COLORS.field);
    return {
      formulaHtml: `geser garis = Φ / (h/e) = <b>${num(Math.abs(steps))} jarak garis</b>`,
      items: [
        { label: 'Garis bergeser', value: num(Math.abs(steps)), unit: Math.abs(steps) < 0.005 ? 'jarak garis' : `jarak garis ke ${side}` },
        { label: 'Batas terang bergeser', value: open ? num(Math.abs(steps)) : '0', unit: 'jarak garis' },
        { label: 'Rata-rata belokan elektron', value: open ? (Math.abs(steps) < 0.005 ? 'tidak ada' : `ke ${side}`) : 'tidak ada' },
      ],
      note: `Kedua percobaan memakai fluks yang sama di antara jalan jingga dan biru. Satu h/e kira-kira fluks jarum besi contoh dengan jari-jari 25 nm dan medan ${num(NEEDLE.field, 1)} T (${formatSci(roundFlux(NEEDLE.field, NEEDLE.radius), 2)} Wb).`,
    };
  };

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    if (topic !== v.topic) {
      topic = v.topic;
      orbit.reset();
      const apparatus = v.topic === 'field';
      start = apparatus ? { yaw: 0.82, pitch: 0.36 } : { yaw: 0.2, pitch: 0.8 };
      Object.assign(camera, start);
    }
    return v.topic === 'clock' ? clock(v, time) : v.topic === 'loop' ? loop(v, time) : field(v, time);
  };
  let start = { yaw: 0.2, pitch: 0.8 };
  const { scene, redraw } = runner<Values>({ topic: 'clock', flux: 0.5, radius: 60, place: 'around', kind: 'hidden' }, () => END, () => END, draw, () => { orbit.reset(); Object.assign(camera, start); }, kit.destroy);
  return scene;
}
