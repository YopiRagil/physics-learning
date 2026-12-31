// Dasar level: two uncharged mirrors pulled together, and the pull compared with sheets of office paper.
import { GRAVITY, pressure, sheets } from '../../../core/physics/casimir';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { both, clamp, COLORS, END, film, graph, legend, short, si, texts, type Frame } from './view';

interface Values {
  topic: 'near' | 'paper';
  gap: number; // nm
  side: number; // cm
}

const PANE = 74; // px, side of a drawn mirror
const LAYERS = 17; // most sheets drawn one by one

function near({ kit, view, v, time }: Frame<Values>): Readout {
  const gap = v.gap * (2 - clamp(time / (END - 1))); // nm, closes from twice the chosen gap
  const p = pressure(gap * 1e-9);
  const force = p * (v.side / 100) ** 2;
  const times = (2 * v.gap / gap) ** 4;
  const half = 4 + (gap / (2 * v.gap)) * 34; // px, half of the drawn gap
  const length = 14 + 36 * (times / 16) ** 0.5;
  view.box([0, -52, 0], [220, 5, 96], COLORS.frame, { bias: -300 });
  for (const s of [-1, 1]) {
    view.box([s * (half + 4), -8, 0], [8, PANE, PANE], COLORS.mirror, { bias: s * 10 });
    view.box([s * (half + 4), -47.5, 0], [16, 5, 40], '#64748b', { bias: -20 });
    view.arrow([s * (half + 12 + length), -8, 0], [s * (half + 11), -8, 0], COLORS.pull, 6, { bias: 60 });
  }
  view.line([[-half, 38, 0], [half, 38, 0]], COLORS.wave, 2, { bias: 80 });
  for (const s of [-1, 1]) view.line([[s * half, 32, 0], [s * half, 44, 0]], COLORS.wave, 1.5, { bias: 80 });
  view.label([0, 44, 0], 'k-text', `celah ${formatNumber(gap, 0)} nm`, { dy: -6, fill: '#7dd3fc' });
  view.label([0, -52, 48], 'k-muted', 'ruang hampa, cermin tidak bermuatan', { dy: 18 });
  view.paint(kit.layer);

  const top = pressure(v.gap * 1e-9);
  const { curve, dot } = graph(kit, [0, 2 * v.gap], [0, 1], [[0, '0'], [v.gap, short(v.gap)], [2 * v.gap, short(2 * v.gap)]], [[0, '0'], [0.5, '8×'], [1, '16×']], 'celah (nm)', 'kuat tarikan');
  kit.path(curve(Array.from({ length: 41 }, (_, i) => { const g = v.gap * (1 + i / 40); return [g, (v.gap / g) ** 4]; })), COLORS.pull, 2.4);
  dot(gap, p / top);
  legend(kit, 0, '1× = tarikan di awal');

  const closed = times > 15.9;
  texts(kit, 'Mendekatkan dua cermin', both(p, 'Pa'), `cermin ${v.side} × ${v.side} cm, tarikan ${both(force, 'N')}`, closed ? 'Celah tinggal setengah, tarikan 16 kali lebih kuat' : times < 1.05 ? 'Tarikan masih lemah' : `Tarikan sudah ${formatNumber(times, 1)} kali semula`, 'Celah sangat dilebihkan. Panjang panah tidak sebanding dengan gaya.', closed ? COLORS.good : COLORS.idle);
  const [value, unit] = si(force, 'N');
  const [mass, gram] = si((force / GRAVITY) * 1000, 'g');
  return {
    formulaHtml: `tarikan = tekanan × luas = ${both(p, 'Pa')} × ${v.side * v.side} cm² = <b>${value} ${unit}</b>`,
    items: [
      { label: 'Celah', value: formatNumber(gap, 0), unit: 'nm' },
      { label: 'Tarikan tiap luas', value: si(p, 'Pa')[0], unit: si(p, 'Pa')[1] },
      { label: 'Setara berat benda', value: mass, unit: gram },
    ],
    note: 'Untuk cermin sempurna yang rata dan sejajar, dekat suhu nol mutlak. Logam sungguhan menarik lebih lemah, terutama pada celah sempit. Laju mendekatnya hanya gambaran.',
  };
}

function paper({ kit, view, v, time }: Frame<Values>): Readout {
  const gap = v.gap * 1e-9;
  const n = sheets(gap);
  const whole = Math.floor(n);
  const each = Math.max(1, Math.ceil(whole / LAYERS)); // sheets per drawn layer
  const layers = Math.floor(whole / each);
  const u = clamp(time / (END - 1));
  const shown = Math.min(layers, Math.floor(u * layers + 1e-9));
  const held = u >= 1 ? whole : shown * each;
  const space = 5 + 12 * (v.gap / 1000);
  for (const x of [-62, 62]) view.box([x, 2, -20], [6, 108, 6], COLORS.frame, { bias: -200 });
  view.box([0, 58, -8], [130, 6, 40], COLORS.frame, { bias: -100 });
  view.box([0, 51, 0], [PANE, 8, PANE], COLORS.mirror, { bias: 100 });
  view.box([0, 43 - space, 0], [PANE, 8, PANE], COLORS.mirror, { bias: 0 });
  const under = 39 - space;
  for (let i = 0; i < shown; i += 1) view.box([0, under - 2.2 - i * 3.6, 0], [PANE, 1.6, PANE], i % 2 ? '#cbd5e1' : COLORS.paper, { bias: -20 - i });
  if (whole === 0) {
    const fall = u * u * 62;
    view.box([0, under - 3 - fall, 0], [PANE, 1.6, PANE], COLORS.paper, { bias: -30 });
  }
  view.label([PANE / 2, 47 - space / 2, PANE / 2], 'k-muted', `${formatNumber(v.gap, 0)} nm`, { dx: 30, dy: 2, fill: '#7dd3fc' });
  view.box([0, -54, 0], [150, 4, 90], '#334155', { bias: -400 });
  view.paint(kit.layer);

  const log = (x: number) => Math.log10(sheets(x * 1e-9));
  const { X, Y, curve, dot } = graph(kit, [0, 1000], [-3, 3], [[0, '0'], [500, '500'], [1000, '1.000']], [[-3, '0,001'], [0, '1'], [3, '1.000']], 'celah (nm)', 'lembar kertas');
  kit.line(X(0), Y(0), X(1000), Y(0), '#64748b', 1, '3 3');
  kit.path(curve(Array.from({ length: 60 }, (_, i) => { const g = 45 + (i * 955) / 59; return [g, log(g)]; })), COLORS.pull, 2.4);
  dot(v.gap, log(v.gap));
  legend(kit, 0, each > 1 ? `1 lapis = ${each} lembar` : 'skala tegak berlipat');

  const force = pressure(gap) * (v.side / 100) ** 2;
  const status = whole === 0 ? 'Selembar kertas pun terlalu berat untuk ditahan' : u < 1 ? `Sudah ${held} lembar, masih tertahan` : `Paling banyak ${whole} lembar kertas yang tertahan`;
  texts(kit, 'Ditimbang dengan kertas', `${short(n)} lembar`, `kertas ${v.side} × ${v.side} cm, seluas cerminnya`, status, 'Berat cermin tidak dihitung. Celah dan tebal kertas dilebihkan.', whole ? COLORS.good : COLORS.warn);
  const [value, unit] = si(force, 'N');
  return {
    formulaHtml: `lembar = tekanan ÷ berat selembar tiap luas = ${both(pressure(gap), 'Pa')} ÷ 0,785 Pa = <b>${short(n)}</b>`,
    items: [
      { label: 'Celah', value: formatNumber(v.gap, 0), unit: 'nm' },
      { label: 'Tarikan seluruh cermin', value, unit },
      { label: 'Kertas yang setara', value: short(n), unit: 'lembar' },
    ],
    note: 'Kertas biasa 80 gram tiap meter persegi. Bila cerminnya lebih luas, kertasnya juga lebih luas, jadi banyaknya lembar tetap. Cermin dianggap sempurna; cermin logam sungguhan menahan lebih sedikit.',
  };
}

export function createScene(host: HTMLElement): Scene<Values> {
  return film<Values>(host, 'Dua cermin di ruang hampa yang tertarik satu sama lain, atau cermin yang menahan lembaran kertas', { cx: 128, cy: 150, scale: 1, yaw: 0.45, pitch: 0.3 }, { topic: 'near', gap: 200, side: 1 }, (frame) => (frame.v.topic === 'near' ? near(frame) : paper(frame)));
}
