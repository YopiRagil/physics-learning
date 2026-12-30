// Lanjut level: sphere above a plate on a soft lever, a plate on a spring that snaps in, and a plate that stays stuck.
import { balance, slide, softest, sphereCorrection, sphereForce, strength, PLATE } from '../../../core/physics/casimir';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { both, clamp, COLORS, END, film, graph, legend, short, si, spring, texts, type Frame } from './view';

interface Values {
  topic: 'sphere' | 'spring' | 'stick';
  gap: number; // nm
  radius: number; // µm
  rest: number; // nm
  stiffness: number; // N/m
  side: number; // µm
  rough: number; // nm
}

function sphere({ kit, view, v, time }: Frame<Values>): Readout {
  const gap = v.gap * (2 - clamp(time / (END - 1)));
  const force = sphereForce(gap * 1e-9, v.radius * 1e-6);
  const full = sphereForce(v.gap * 1e-9, v.radius * 1e-6);
  const error = 100 * sphereCorrection(gap * 1e-9, v.radius * 1e-6);
  const ball = 14 + (v.radius / 200) * 20;
  const lift = 4 + (gap / (2 * v.gap)) * 22;
  const plate = -46;
  const mid = plate + lift + ball;
  const bend = 9 * (force / full);
  view.box([-6, plate - 4, 0], [170, 8, 76], '#b08d3c', { bias: -300 });
  view.box([-96, mid + ball + 5 + bend, 0], [16, 22, 34], COLORS.frame, { bias: -50 });
  const lever = Array.from({ length: 11 }, (_, i): Vec3 => { const s = i / 10; return [-92 + 96 * s, mid + ball + 2 + bend * (1 - (3 * s * s - s ** 3) / 2), 0]; });
  for (let i = 0; i < 10; i += 1) view.face([[lever[i][0], lever[i][1], -9], [lever[i + 1][0], lever[i + 1][1], -9], [lever[i + 1][0], lever[i + 1][1], 9], [lever[i][0], lever[i][1], 9]], '#94a3b8', { bias: 60 });
  view.ball([4, mid, 0], ball, '#eab308', { bias: 30 });
  view.arrow([4 + ball + 16, mid + 16, 0], [4 + ball + 16, mid + 2 - 16 * (force / full), 0], COLORS.pull, 5, { bias: 90 });
  view.label([-46, plate + 8, 38], 'k-muted', `celah ${formatNumber(gap, 0)} nm`, { fill: '#7dd3fc' });
  view.label([-6, plate - 8, 38], 'k-muted', 'pelat datar', { dy: 16 });
  view.paint(kit.layer);

  const [, unit] = si(full, 'N');
  const scale = full / Number.parseFloat(si(full, 'N')[0].replace(/\./g, '').replace(',', '.'));
  const { curve, dot } = graph(kit, [0, 2 * v.gap], [0, 1], [[0, '0'], [v.gap, short(v.gap)], [2 * v.gap, short(2 * v.gap)]], [[0, '0'], [1, short(full / scale)]], 'celah (nm)', `gaya (${unit})`);
  kit.path(curve(Array.from({ length: 41 }, (_, i) => { const g = v.gap * (1 + i / 40); return [g, (v.gap / g) ** 3]; })), COLORS.pull, 2.4);
  dot(gap, force / full);
  legend(kit, 0, 'pangkat tiga');

  const status = error < 1 ? `Celah jauh lebih kecil daripada bola: koreksi ${error < 0.1 ? 'di bawah 0,1' : formatNumber(error, 2)}%` : error < 5 ? `Rumus cukup baik: koreksi sekitar ${formatNumber(error, 1)}%` : `Rumus mulai kasar: koreksi sekitar ${formatNumber(error, 1)}%`;
  texts(kit, 'Bola di atas pelat', both(force, 'N'), `bola berjari-jari ${v.radius} µm pada tuas lentur`, status, 'Celah dan lengkungan tuas sangat dilebihkan.', error < 1 ? COLORS.good : error < 5 ? COLORS.idle : COLORS.warn);
  return {
    formulaHtml: `F = π³ ħ c R / (360 a³) = <b>${both(force, 'N')}</b>`,
    items: [
      { label: 'Celah', value: formatNumber(gap, 0), unit: 'nm' },
      { label: 'Gaya tarik', value: si(force, 'N')[0], unit: si(force, 'N')[1] },
      { label: 'Celah dibanding jari-jari', value: formatNumber((100 * gap) / (v.radius * 1000), 2), unit: '%' },
    ],
    note: 'Bola dan pelat dianggap cermin sempurna dekat suhu nol mutlak. Lapisan emas sungguhan menarik lebih lemah, terutama bila celahnya tidak jauh lebih besar daripada 136 nm.',
  };
}

function plateOnSpring({ kit, view, v, time }: Frame<Values>): Readout {
  const stick = v.topic === 'stick';
  const area = (v.side * 1e-6) ** 2;
  const rest = v.rest * 1e-9;
  const q = strength(area, v.stiffness, rest);
  const contact = v.rough / v.rest;
  const path = slide(q, stick ? contact : 1, contact);
  const held = q / contact ** 4 >= 1 - contact; // the pull beats the spring at contact
  const total = path[path.length - 1][0];
  const at = clamp(time / (END - 1)) * total;
  let i = path.findIndex(([s]) => s >= at);
  if (i < 0) i = path.length - 1;
  const [b, a] = [path[i], path[Math.max(0, i - 1)]];
  const g = stick && held ? contact : b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (at - a[0])) / (b[0] - a[0]);
  const calm = balance(q);
  const limit = softest(area, rest);
  const over = time >= END - 1;
  const gap = g * v.rest;
  const pull = (PLATE * area) / (gap * 1e-9) ** 4;
  const back = v.stiffness * (rest - gap * 1e-9);

  const base = -42;
  const level = base + 4 + g * 54;
  const touching = g <= contact + 1e-9;
  view.box([0, base, 0], [120, 8, 80], '#b08d3c', { bias: -300 });
  for (const x of [-36, -12, 12, 36]) view.box([x, base + 4 + (contact * 54) / 2, 26], [5, contact * 54, 5], '#8a6d2c', { bias: -100 });
  view.box([0, level + 4, 0], [104, 8, 70], COLORS.mirror, { bias: 0 });
  view.box([0, 66, 0], [120, 6, 26], COLORS.frame, { bias: 100 });
  for (const x of [-34, 34]) spring(view, [x, 0, 0], level + 8, 63, COLORS.spring, 90);
  view.line([[70, base + 4, 0], [70, level, 0]], COLORS.wave, 2, { bias: 100 });
  view.label([70, (base + 4 + level) / 2, 0], 'k-text', `${formatNumber(gap, 0)} nm`, { dx: 5, dy: 4, anchor: 'start', fill: '#7dd3fc' });
  view.label([0, base - 4, 40], 'k-muted', 'pelat diam dengan tonjolan', { dy: 16 });
  const ratio = pull / Math.max(back, 1e-18);
  if (stick && held) {
    // the plate cannot move, so the film shows the two forces growing to their sizes (the larger one is 40 px)
    const grow = clamp(time / 4);
    view.arrow([-74, level + 2, 0], [-74, level + 2 + (40 * grow) / ratio, 0], COLORS.spring, 4, { bias: 120 });
    view.arrow([-74, level - 2, 0], [-74, level - 2 - 40 * grow, 0], COLORS.pull, 4, { bias: 120 });
  }
  view.paint(kit.layer);

  const { curve, dot, X, Y } = graph(kit, [0, v.rest], [0, 1], [[0, '0'], [v.rest, String(v.rest)]], [[0, '0'], [1, '1']], 'celah (nm)', 'gaya ÷ (k d)');
  kit.path(curve([[0, 1], [v.rest, 0]]), COLORS.spring, 2);
  const from = Math.max(contact, q ** 0.25);
  if (from < 1) kit.path(curve(Array.from({ length: 41 }, (_, k) => { const s = from + ((1 - from) * k) / 40; return [s * v.rest, q / s ** 4]; })), COLORS.pull, 2.2);
  else kit.path(curve([[contact * v.rest, 1], [v.rest, 1]]), COLORS.pull, 2.2);
  kit.line(X(v.rough), Y(0), X(v.rough), Y(1), '#64748b', 1, '3 3');
  dot(gap, 1 - g);
  legend(kit, 0, 'hijau: pegas', '#86efac');
  legend(kit, 1, 'kuning: tarikan', COLORS.pull);

  let status: string;
  let color: string = COLORS.idle;
  if (stick) {
    if (held) [status, color] = [calm === null ? 'Tetap menempel: pegas ini kalah di semua celah' : `Tetap menempel: tarikan ${formatNumber(ratio, ratio < 10 ? 2 : 0)} kali gaya pegas`, COLORS.bad];
    else if (over) [status, color] = [`Terlepas dan berhenti pada celah ${formatNumber((calm ?? 1) * v.rest, 0)} nm`, COLORS.good];
    else status = 'Pegas menarik pelat sampai lepas';
  } else if (calm === null) {
    if (touching) [status, color] = ['Pegas kalah: pelat tertarik sampai menempel', COLORS.bad];
    else [status, color] = [g < 0.8 ? 'Sudah lewat seperlima jarak: tidak bisa kembali' : 'Tarikan lebih kuat daripada pegas', COLORS.warn];
  } else if (over) [status, color] = [`Pegas menahan pelat pada celah ${formatNumber(calm * v.rest, 0)} nm`, COLORS.good];
  else status = 'Pelat turun pelan menuju titik seimbang';

  texts(kit, stick ? 'Menempel lalu dilepas' : 'Pelat yang ditahan pegas', `k ${formatNumber(v.stiffness, 2)} N/m`, `pelat ${v.side} × ${v.side} µm, celah bebas ${v.rest} nm`, status, 'Gerak diredam kuat, waktunya disesuaikan. Celah dilebihkan.', color);
  return {
    formulaHtml: `k terkecil yang menahan = (5⁵/4⁴) × π² ħ c A / (240 d⁵) = <b>${short(limit)} N/m</b>`,
    items: [
      { label: 'Tarikan sekarang', value: si(pull, 'N')[0], unit: si(pull, 'N')[1] },
      { label: 'Gaya pegas sekarang', value: back > 1e-15 ? si(back, 'N')[0] : '0', unit: back > 1e-15 ? si(back, 'N')[1] : 'N' },
      { label: 'Celah', value: formatNumber(gap, 0), unit: 'nm' },
    ],
    note: 'Rumus cermin sempurna dipakai di semua celah. Di bawah sekitar 136 nm tarikan logam sungguhan jauh lebih lemah daripada hitungan ini. Listrik statis, lapisan air, dan ikatan permukaan tidak dihitung.',
  };
}

export function createScene(host: HTMLElement): Scene<Values> {
  return film<Values>(host, 'Bola pada tuas lentur di atas pelat, atau pelat pada pegas yang tertarik ke pelat diam', { cx: 122, cy: 156, scale: 1, yaw: 0.35, pitch: 0.28 }, { topic: 'sphere', gap: 200, radius: 100, rest: 200, stiffness: 1, side: 100, rough: 50 }, (frame) => (frame.v.topic === 'sphere' ? sphere(frame) : plateOnSpring(frame)));
}
