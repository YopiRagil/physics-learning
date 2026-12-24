// Menengah level: a stellar core collapsing with its angular momentum, a drop of one metre, and the fastest possible spin.
import {
  CORE_RADIUS, crossing, dropSpeed, dropTime, EARTH, equatorSpeed, limitPeriod, loosePath, neutronStar, shrunkPeriod, starDensity, starGravity, WHITE_DWARF, type Spinner,
} from '../../../core/physics/pulsar';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axis, COLORS, curve, direction, duration, frame, stage, star } from './view';

interface Values {
  topic: 'collapse' | 'gravity' | 'limit';
  mass: number; // solar masses
  radius: number; // km
  start: number; // minutes, period before the collapse
  body: 'neutron' | 'dwarf' | 'earth';
  rate: number; // % of the break-up rate
}

const END = { collapse: 7, gravity: 5, limit: 8 };
const FALL = 3; // s of film for the fall on the neutron star
const DROP = 1; // m
const TURN = 1.4; // rad/s, drawn turning at the limiting rate
const RELEASE = 1.5; // s
const DRAWN = 50; // drawn radius in the spin picture
const STEP = 0.02;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 148, scale: 1, yaw: 0.25, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Inti bintang yang runtuh, bola yang jatuh satu meter, atau batu di khatulistiwa bintang yang berputar cepat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.9] });
  let v: Values = { topic: 'collapse', mass: 1.4, radius: 12, start: 60, body: 'neutron', rate: 60 };
  let loose: [number, number][] = [];
  let played: number | null = null;

  const drawCollapse = (t: number): Omit<Readout, 'done'> => {
    const share = Math.min(1, Math.max(0, (t - 1) / 4));
    const last = v.radius * 1000;
    const r = CORE_RADIUS * (last / CORE_RADIUS) ** share;
    const first = v.start * 60;
    const period = shrunkPeriod(first, r / CORE_RADIUS);
    const final = shrunkPeriod(first, last / CORE_RADIUS);
    kit.clear();
    axis(view, 92);
    // drawn turning: slow before, quick after; the real change is far larger
    star(view, camera, 80 - 62 * share, 0.5 * t + 1.4 * Math.max(0, t - 1) ** 1.5);
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [10, 5000], [1e-3, 1e4], [[10, '10'], [200, '200'], [3000, '3.000']], [[1e-3, '1 ms'], [1, '1 s'], [1000, '10³ s']], 'jari-jari (km)', 'satu putaran', true);
    kit.line(X(3000), Y(first), X(v.radius), Y(final), COLORS.path, 2);
    kit.circle(X(r / 1000), Y(period), 4, COLORS.warn, '#0f172a');
    kit.text(326, 240, 'skala logaritma', 'k-muted', 'middle');

    kit.text(12, 18, 'Inti bintang yang runtuh', 'k-strong');
    kit.text(388, 18, `putaran ${duration(period)}`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `jari-jari ${formatNumber(r / 1000, r < 1e5 ? 1 : 0)} km`, 'k-text');
    const status = share >= 1 ? `Dari ${formatNumber(v.start, 0)} menit menjadi ${duration(final)} sekali putar` : share > 0 ? 'Runtuh: momentum sudutnya tetap' : 'Sebelum runtuh: putarannya lambat';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Ukuran dan laju putar digambar tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `P₂ = P₁ (R₂/R₁)² = ${formatNumber(first, 0)} s × (${formatNumber(v.radius, 1)}/3.000)² = <b>${duration(final)}</b>`,
      items: [
        { label: 'Laju putar menjadi', value: formatNumber(first / final, 0), unit: '× semula' },
        { label: 'Putaran tiap detik', value: formatNumber(1 / final, 1) },
        { label: 'Laju khatulistiwa', value: formatNumber(equatorSpeed(last, final) / 1000, 0), unit: 'km/s' },
      ],
      note: 'Inti semula 3.000 km dan periodenya hanya contoh. Pada runtuhan sungguhan sebagian momentum sudut terbawa pergi, jadi hasilnya bisa lebih lambat.',
    };
  };

  const drawGravity = (t: number): Omit<Readout, 'done'> => {
    const body = neutronStar(v.mass, v.radius);
    const g = starGravity(body.gm, body.radius);
    const fall = dropTime(g, DROP);
    const real = (Math.min(t, FALL) / FALL) * fall;
    const height = t >= FALL ? 0 : DROP - 0.5 * g * real * real;
    const density = starDensity(v.mass, body.radius);
    const base = -50;
    const tall = 100;
    kit.clear();
    const place = (x: number, h: number, color: string, ground: string, name: string) => {
      view.box([x, base - 6, 0], [78, 12, 60], ground, { bias: -200 });
      view.line([[x - 30, base, -20], [x - 30, base + tall + 8, -20]], '#94a3b8', 1.5, { bias: -100 });
      for (const part of [0, 0.5, 1]) view.line([[x - 30, base + part * tall, -20], [x - 22, base + part * tall, -20]], '#94a3b8', 1.2, { bias: -100 });
      view.ball([x, base + 7 + h * tall, 0], 7, color);
      view.label([x, base - 12, 30], 'k-text', name, { dy: 16 });
    };
    place(-50, height, COLORS.warn, '#6d8fd6', 'bintang neutron');
    place(50, DROP - 0.5 * 9.8 * real * real, COLORS.earth, '#4d7c0f', 'Bumi');
    view.label([-80, base + tall, -20], 'k-muted', '1 m', { dy: -14 });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [10, 14], [0, 3], [[10, '10'], [12, '12'], [14, '14']], [[1.5, '1,5'], [3, '3']], 'jari-jari (km)', 'g (10¹² m/s²)');
    kit.path(curve(Array.from({ length: 21 }, (_, i) => 10 + i / 5).map((km) => [X(km), Y(starGravity(body.gm, km * 1000) / 1e12)])), COLORS.path, 2);
    kit.circle(X(v.radius), Y(g / 1e12), 4, COLORS.warn, '#0f172a');
    kit.text(326, 240, `massa ${formatNumber(v.mass, 1)} Matahari`, 'k-muted', 'middle');

    kit.text(12, 18, 'Jatuh dari tinggi 1 m', 'k-strong');
    kit.text(388, 18, `g = ${formatSci(g, 2)} m/s²`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `waktu ${formatNumber(real * 1e6, 2)} µs`, 'k-text');
    kit.text(200, 272, t >= FALL ? 'Bola kiri sudah sampai, bola di Bumi belum tampak bergerak' : 'Bola kiri jatuh, bola di Bumi hampir tidak bergerak', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Film ini diperlambat jutaan kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `g = GM/R² = <b>${formatSci(g, 2)} m/s²</b>, ρ = M/(⁴⁄₃πR³) = <b>${formatSci(density, 2)} kg/m³</b>`,
      items: [
        { label: 'Laju saat sampai', value: formatNumber(dropSpeed(g, DROP) / 1000, 0), unit: 'km/s' },
        { label: 'Massa 1 cm³', value: formatNumber(density * 1e-6 / 1e9, 0), unit: 'juta ton' },
        { label: 'Cahaya melintasi bintang', value: formatNumber(crossing(body.radius) * 1e6, 0), unit: 'µs' },
      ],
      note: 'Dihitung dengan hukum Newton. Di permukaan bintang neutron, relativitas umum menambah g sekitar 10 sampai 60 persen, bergantung pada massa dan jari-jarinya.',
    };
  };

  const drawLimit = (t: number): Omit<Readout, 'done'> => {
    const body: Spinner = v.body === 'neutron' ? neutronStar(v.mass, v.radius) : v.body === 'dwarf' ? WHITE_DWARF : EARTH;
    const f = v.rate / 100;
    const limit = limitPeriod(body);
    const period = limit / f;
    const speed = equatorSpeed(body.radius, period);
    const need = f * f;
    const over = f > 1.0001;
    const turn = TURN * f * t;
    const free = over && t > RELEASE;
    let stone = direction(Math.PI / 2, turn, DRAWN + 5);
    kit.clear();
    axis(view, 78);
    star(view, camera, DRAWN, turn, v.body === 'earth' ? '#3b82a0' : v.body === 'dwarf' ? '#94a3b8' : COLORS.star);
    if (free) {
      const from = TURN * f * RELEASE;
      const count = Math.min(loose.length - 1, Math.round((TURN * (t - RELEASE)) / STEP));
      const at = ([x, y]: [number, number]) => direction(Math.PI / 2, from + Math.atan2(y, x), Math.hypot(x, y) * (DRAWN + 5));
      const far = loose.findIndex(([x, y]) => Math.hypot(x, y) > 1.9); // edge of the picture
      const trail = loose.slice(0, (far < 0 ? count : Math.min(far, count)) + 1);
      view.line(trail.map(at), COLORS.warn, 1.6, { dash: '4 3' });
      stone = at(trail[trail.length - 1]);
      view.ball(stone, 5, COLORS.stone);
    } else {
      view.ball(stone, 5, COLORS.stone);
      const inward = (length: number, up: number): [Vec3, Vec3] => {
        const a = direction(Math.PI / 2, turn, DRAWN + 14 + length);
        const b = direction(Math.PI / 2, turn, DRAWN + 14);
        return [[a[0], up, a[2]], [b[0], up, b[2]]];
      };
      view.arrow(...inward(30, 12), COLORS.pull, 3, { bias: 40 });
      view.arrow(...inward(30 * need, -12), COLORS.need, 3, { bias: 40 });
    }
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, 140], [0, 2], [[50, '50'], [100, '100']], [[1, '1'], [2, '2']], 'laju putar (% batas)', 'gaya perlu / gravitasi');
    kit.line(X(0), Y(1), X(140), Y(1), COLORS.pull, 1.4, '4 3');
    kit.path(curve(Array.from({ length: 29 }, (_, i) => 5 * i).map((x) => [X(x), Y((x / 100) ** 2)])), COLORS.need, 2);
    kit.circle(X(v.rate), Y(need), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'biru: gravitasi', 'k-muted', 'middle', COLORS.pull);
    kit.text(326, 253, 'jingga: gaya yang perlu', 'k-muted', 'middle', COLORS.need);

    kit.text(12, 18, body.name, 'k-strong');
    kit.text(388, 18, `satu putaran ${duration(period)}`, 'k-strong', 'end', over ? COLORS.warn : COLORS.path);
    kit.text(12, 34, `paling cepat ${duration(limit)}`, 'k-text');
    const status = over ? (free ? 'Lewat batas: batu terlepas dari khatulistiwa' : 'Lewat batas: gravitasi tidak cukup kuat') : v.rate === 100 ? 'Tepat di batas: gravitasi pas menahan batu' : 'Gravitasi masih cukup untuk menahan batu';
    kit.text(200, 272, status, 'k-strong', 'middle', over ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Bola putih: batu di khatulistiwa. Putaran tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `P<sub>min</sub> = 2π √(R³/GM) = <b>${duration(limit)}</b>`,
      items: [
        { label: 'Gaya yang perlu dibanding gravitasi', value: formatNumber(need, 2), unit: 'kali' },
        { label: 'Laju khatulistiwa', value: speed > 3e6 ? formatNumber((100 * speed) / SPEED_OF_LIGHT, 1) : formatNumber(speed / 1000, speed < 1e5 ? 1 : 0), unit: speed > 3e6 ? '% laju cahaya' : 'km/s' },
        { label: 'Cahaya melintasi benda', value: duration(crossing(body.radius)) },
      ],
      note: 'Rumus ini untuk bola kaku dan hukum Newton. Bintang sungguhan menggembung di khatulistiwa, jadi batas periodenya lebih panjang dari ini.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const t = played ?? end;
    return { ...(v.topic === 'collapse' ? drawCollapse(t) : v.topic === 'gravity' ? drawGravity(t) : drawLimit(t)), done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
      loose = v.rate > 100 ? loosePath(v.rate / 100, STEP, 500) : [];
      played = null;
      return draw();
    },
    tick(dt) {
      const end = END[v.topic];
      if (played === null || played >= end) played = 0;
      played = Math.min(end, played + dt);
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
