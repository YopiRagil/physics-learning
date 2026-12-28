// Menengah level: the 1919 comparison of two photographs, and how the bending depends on the mass and on the distance of the ray.
import { ARCSEC, AU, crossing, DEFLECTORS, deflection, newtonDeflection, R_SUN, SUN_ANGLE } from '../../../core/physics/gravitational-lens';
import { formatNumber } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, headline, niceMax, onPath, pathOf, stage } from './view';

interface Values {
  topic: 'plate' | 'rays';
  theory: 'einstein' | 'newton';
  star: number; // solar radii
  body: keyof typeof DEFLECTORS;
  ray: number; // radii of the body
}

const UNIT = 13; // px of one solar radius on the photograph
const PUSH = 2; // solar radii by which a star at the edge would be drawn moved (Einstein value)
const FILM = 4; // s from one photograph to the other and back
// Made-up stars: distance in solar radii and direction in degrees.
const FIELD: [number, number][] = [[2, 75], [2.6, 215], [3.2, 140], [3.4, 300], [4.1, 40], [4.4, 180], [4.9, 255], [5.4, 110], [5.6, 335]];
const YELLOW = 5; // direction of the chosen star, degrees
const ENLARGED = Math.round((PUSH * SUN_ANGLE) / (deflection(DEFLECTORS.sun.gm, R_SUN) / ARCSEC) / 100) * 100;

const [LEFT, BODY, RIGHT] = [-112, -46, 112];
const BALL = 15; // px of the radius of the body
const FOCUS = 44; // px behind the body where the rays of the edge cross
const LIGHT_YEAR = 9.4607e15;

const two = (x: number) => formatNumber(x, x >= 10 ? 1 : 2);
/** Angle in arcsec, or in thousandths of it when small. */
const angleText = (rad: number, whole: number): [string, string] => (whole / ARCSEC >= 0.1 ? [two(rad / ARCSEC), '″'] : [two((1000 * rad) / ARCSEC), ' mas']);
const farText = (m: number): [string, string] => (m > 0.5 * LIGHT_YEAR ? [formatNumber(m / LIGHT_YEAR, 2), 'tahun cahaya'] : [formatNumber(m / AU, m > 100 * AU ? 0 : 1), 'SA']);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bintang yang bergeser di sekitar Matahari saat gerhana, atau sinar sejajar yang dibelokkan sebuah benda', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 1] });
  let v: Values = { topic: 'plate', theory: 'einstein', star: 2, body: 'sun', ray: 1 };
  let played: number | null = null;

  const drawPlate = (): Readout => {
    const einstein = v.theory === 'einstein';
    const law = (r: number) => (einstein ? deflection : newtonDeflection)(DEFLECTORS.sun.gm, r * R_SUN) / ARCSEC;
    const share = played === null ? 1 : (1 - Math.cos((2 * Math.PI * played) / FILM)) / 2;
    const push = (r: number) => ((einstein ? 1 : 0.5) * PUSH) / r;
    const at = (r: number, degrees: number, z = 2): Vec3 => [UNIT * r * Math.cos((degrees * Math.PI) / 180), UNIT * r * Math.sin((degrees * Math.PI) / 180), z];
    const edge = 7 * UNIT;
    kit.clear();
    view.face([[-edge, -edge * 0.9, 0], [edge, -edge * 0.9, 0], [edge, edge * 0.9, 0], [-edge, edge * 0.9, 0]], '#111c33', { bias: -300, stroke: '#64748b' });
    // the dark Moon in front of the Sun, with the glow of the corona around it; absent on the night photograph
    const disc = (r: number, z: number) => Array.from({ length: 28 }, (_, i) => at(r, (360 * i) / 28, z));
    if (share > 0.03) {
      view.face(disc(1.35, 0.5), '#e2e8f0', { bias: -200, opacity: 0.35 * share, stroke: 'none' });
      view.face(disc(1, 1), '#020617', { bias: -150, stroke: '#e2e8f0', opacity: share });
    }
    const star = (r: number, degrees: number, color: string, size: number) => {
      const [from, to] = [at(r, degrees), at(r + share * push(r), degrees)];
      if (share > 0.03) view.line([from, to], color, 1.6, { opacity: 0.7 });
      view.ball(from, 1.6, COLORS.dim, { bias: 20 });
      view.ball(to, size, color, { bias: 60 });
    };
    for (const [r, degrees] of FIELD) star(r, degrees, '#e0f2fe', 2.6);
    star(v.star, YELLOW, COLORS.ray, 4);
    view.paint(kit.layer);
    kit.text(12, 50, 'abu-abu: letak pada foto malam', 'k-muted');

    const { X, Y } = axes(kit, GRAPH, 6, 2, 'jarak dari pusat (R☉)', 'geseran (″)');
    const curve = (k: number) => pathOf(Array.from({ length: 41 }, (_, i) => 1 + i / 8).map((r) => [X(r), Y((k * deflection(DEFLECTORS.sun.gm, r * R_SUN)) / ARCSEC)] as [number, number]));
    kit.path(curve(1), COLORS.good, einstein ? 2.4 : 1.2);
    kit.path(curve(0.5), COLORS.newton, einstein ? 1.2 : 2.4);
    kit.circle(X(v.star), Y(law(v.star)), 4, COLORS.ray, '#0f172a');
    kit.text(326, 240, 'hijau: Einstein', 'k-text', 'middle', COLORS.good);
    kit.text(326, 254, 'jingga: Newton', 'k-text', 'middle', COLORS.newton);
    const eclipse = share > 0.5;
    headline(kit, 'Dua foto dari bintang yang sama', `kuning ${formatNumber(law(v.star), 2)}″`, `ramalan ${einstein ? 'Einstein' : 'Newton'}, bintang kuning di ${formatNumber(v.star, 1)} R☉`,
      eclipse ? 'Saat gerhana: semua bintang bergeser menjauh' : 'Malam hari: Matahari tidak ada di arah ini', eclipse ? COLORS.good : COLORS.dim, `Geseran digambar sekitar ${formatNumber(ENLARGED, 0)} kali lebih besar. Bintang contoh.`);
    return {
      formulaHtml: `α = ${einstein ? '4' : '2'} G M / (c² b) = <b>${formatNumber(law(v.star), 2)}″</b>`,
      items: [
        { label: 'Ramalan Einstein di tepi Matahari', value: formatNumber(deflection(DEFLECTORS.sun.gm, R_SUN) / ARCSEC, 2), unit: '″' },
        { label: 'Hitungan dengan gravitasi Newton di tepi', value: formatNumber(newtonDeflection(DEFLECTORS.sun.gm, R_SUN) / ARCSEC, 2), unit: '″' },
      ],
      note: 'Lingkaran gelap adalah Bulan yang menutup Matahari, dikelilingi cahaya korona. R☉ = jari-jari Matahari.',
    };
  };

  const drawRays = (): Readout => {
    const body = DEFLECTORS[v.body];
    const edge = deflection(body.gm, body.radius);
    const angle = deflection(body.gm, v.ray * body.radius);
    const [value, unit] = angleText(angle, edge);
    const [far, farUnit] = farText(crossing(body.gm, v.ray * body.radius));
    kit.clear();
    view.line([[LEFT, 0, 0], [RIGHT, 0, 0]], COLORS.dim, 1, { dash: '3 4', bias: -300 });
    const way = (b: number, y: number, z: number): Vec3[] => {
      const h = b * BALL;
      const cross = BODY + FOCUS * b * b;
      const end = Math.min(RIGHT, cross + 24);
      const left = h * (1 - (end - BODY) / (cross - BODY));
      return [[LEFT, h * y, h * z], [BODY, h * y, h * z], [end, left * y, left * z]];
    };
    const send = (path: Vec3[], color: string, size: number, count: number) => {
      for (let k = 0; k < count; k += 1) view.ball(onPath(path, ((played ?? 0) / 4 + (k + 0.3) / count) % 1), size, color, { bias: 120 });
    };
    for (const b of [1, 1.5, 2, 3]) {
      for (const [y, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if ((b === v.ray && y === 1) || (z !== 0 && b !== 1)) continue;
        view.line(way(b, y, z), '#64748b', 1, { opacity: 0.9 });
        if (z === 0) send(way(b, y, z), '#cbd5e1', 1.6, 2);
      }
    }
    const mine = way(v.ray, 1, 0);
    view.line(mine, COLORS.ray, 2.2, { bias: 100 });
    send(mine, '#fef9c3', 2.8, 3);
    if (BODY + FOCUS * v.ray ** 2 <= RIGHT) view.ball([BODY + FOCUS * v.ray ** 2, 0, 0], 3.4, COLORS.true, { bias: 160 });
    litBall(view, camera, [BODY, 0, 0], BALL, v.body === 'sun' || v.body === 'dwarf' ? 'glow' : 'lamp', body.color);
    view.label([BODY, -BALL, 0], 'k-text', body.name, { dy: 66 });
    view.paint(kit.layer);

    const top = angleText(edge, edge);
    const wide = niceMax(edge / ARCSEC >= 0.1 ? edge / ARCSEC : (1000 * edge) / ARCSEC);
    const { X, Y } = axes(kit, GRAPH, 4, wide, 'jarak lewat (jari-jari)', `belokan (${top[1].trim()})`);
    const size = edge / ARCSEC >= 0.1 ? edge / ARCSEC : (1000 * edge) / ARCSEC;
    kit.path(pathOf(Array.from({ length: 31 }, (_, i) => 1 + i / 10).map((b) => [X(b), Y(size / b)] as [number, number])), COLORS.good, 2.2);
    kit.circle(X(v.ray), Y(size / v.ray), 4, COLORS.ray, '#0f172a');
    kit.text(326, 240, 'merah muda: tempat', 'k-text', 'middle', COLORS.true);
    kit.text(326, 254, 'sinar bertemu', 'k-text', 'middle', COLORS.true);
    headline(kit, `Sinar di dekat ${v.body === 'dwarf' ? 'katai putih' : body.name}`, `belok ${value}${unit}`, `lewat ${formatNumber(v.ray, 1)} jari-jari dari pusatnya`,
      v.ray === 1 ? 'Sinar di tepi paling belok dan bertemu paling dekat' : 'Lebih jauh dari pusat: beloknya kecil, bertemunya jauh', COLORS.good, 'Sudutnya digambar jauh lebih besar. Ukuran benda disamakan.');
    return {
      formulaHtml: `α = 4 G M / (c² b) = <b>${value}${unit}</b>`,
      items: [
        { label: 'Sinar kuning bertemu poros sejauh', value: far, unit: farUnit },
        { label: 'Massa', value: formatNumber(body.gm / DEFLECTORS[v.body === 'earth' || v.body === 'jupiter' ? 'earth' : 'sun'].gm, 1), unit: v.body === 'earth' || v.body === 'jupiter' ? 'kali massa Bumi' : 'M☉' },
      ],
      note: '1 mas = seperseribu detik busur. 1 SA = jarak Bumi ke Matahari. Rumus ini untuk medan lemah: jarak lewat jauh lebih besar daripada 2GM/c².',
    };
  };

  const draw = (): Readout => (v.topic === 'plate' ? drawPlate() : drawRays());

  return {
    update(next) {
      v = next;
      played = null;
      return draw();
    },
    tick(dt) {
      played = (played ?? 0) + dt;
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
