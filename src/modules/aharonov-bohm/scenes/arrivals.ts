// Dasar level: electrons land one by one behind two slits; a hidden magnet between the paths moves the stripes.
import { envelope, hiddenPattern, landings, middle, stripeGap } from '../../../core/physics/aharonov-bohm';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { arc, clamp, COLORS, graph, legend, magnet, num, part, PLACE, plate, runner, source, span, stage, texts } from './view';

interface Values {
  slits: 'both' | 'left' | 'right';
  power: number; // % of the flux that moves the pattern by one stripe
  count: number;
}

const END = 12; // s on screen
const REACH = 3; // stripe gaps to either side
const BINS = 36;
const FLIGHT = 1.5; // s on screen

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.82, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Elektron ditembakkan satu per satu melewati dua celah, dengan magnet tersembunyi di antara kedua jalan', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.22, pitch: [0.2, 0.7] });
  let cache: { key: string; list: ReturnType<typeof landings> } = { key: '', list: [] };

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    const both = v.slits === 'both';
    const steps = v.power / 100;
    const pattern = both ? (u: number) => hiddenPattern(u, steps) : envelope;
    const key = `${v.slits} ${v.power} ${v.count}`;
    if (cache.key !== key) cache = { key, list: landings(v.count, REACH, pattern) };
    const landed = Math.max(1, Math.min(v.count, Math.round(v.count * (time / END) ** 2.2)));
    const { source: from, plate: wall, screen, slit, half, tall } = PLACE;

    source(view);
    plate(view, [v.slits !== 'right', v.slits !== 'left']);
    magnet(view, wall + 16, steps);
    view.face([[screen, -tall, -half], [screen, tall, -half], [screen, tall, half], [screen, -tall, half]], COLORS.screen, { bias: -300, stroke: '#64748b' });
    // one electron out of many: a small packet up to the plate, then waves from every open slit
    const flight = part(time / FLIGHT);
    if (flight < 0.4) view.ball([from + (wall - from) * (flight / 0.4), 0, 0], 3.4, COLORS.electron, { bias: 10 });
    else for (const z of v.slits === 'both' ? [-slit, slit] : [v.slits === 'left' ? -slit : slit]) {
      const front = ((flight - 0.4) / 0.6) * (screen - wall);
      for (const back of [0, 9, 18]) if (front - back > 4) view.line(arc(wall, z, front - back, -0.42, 0.42), COLORS.electron, 1.5, { opacity: 0.85 - back * 0.03, bias: -20 });
    }
    view.label([wall, tall, -8], 'k-muted', 'dua celah', { dy: -8 });
    view.label([from, -8, 0], 'k-muted', 'sumber', { dy: 16 });
    view.label([wall + 16, -30, 0], 'k-muted', v.power ? 'magnet tersembunyi' : 'magnet mati', { dy: 22, dx: 14, fill: COLORS.field });
    view.label([screen, tall, 0], 'k-muted', 'layar', { dy: -10 });
    view.paint(kit.layer);
    const dots = cache.list.slice(0, landed).map(({ u, height }) => {
      const p = view.at([screen, height * (tall - 2), (u / REACH) * (half - 1)]);
      return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h1.3v1.3h-1.3z`;
    });
    kit.path(dots.join(''), 'none', 0, '#a5f3fc');

    const bins = new Array<number>(BINS).fill(0);
    for (const { u } of cache.list.slice(0, landed)) bins[Math.min(BINS - 1, Math.floor(((u + REACH) / (2 * REACH)) * BINS))] += 1;
    const sums = span(-REACH, REACH, 120).map(pattern).reduce((a, b) => a + b, 0) / 121;
    const expected = (u: number) => (pattern(u) / sums) * (landed / BINS); // electrons per bin
    const top = Math.max(expected(both ? -steps : 0), 1, ...bins) * 1.02;
    const { X, Y, curve } = graph(kit, [-REACH, REACH], [0, top], [[-2, '−2'], [0, '0'], [2, '2']], [[0, '0']], 'tempat (jarak garis)', 'banyak elektron');
    const wide = X(0) - X(-(2 * REACH) / BINS);
    kit.path(bins.map((n, i) => (n ? `M${(X(-REACH) + i * wide + 0.3).toFixed(1)} ${Y(0)}V${Y(n).toFixed(1)}h${(wide - 0.6).toFixed(1)}V${Y(0)}z` : '')).join(''), 'none', 0, '#0e7490');
    if (landed >= 50) kit.path(curve(span(-REACH, REACH, 120).map((u) => [u, expected(u)] as [number, number])), COLORS.mark, 1.6);
    kit.line(X(0), Y(0), X(0), Y(top), '#64748b', 1, '3 3');
    legend(kit, 0, 'biru: yang sudah jatuh');
    if (landed >= 50) legend(kit, 1, 'kuning: hitungan', COLORS.mark);

    const centre = middle(steps);
    const status = !both ? 'Satu celah saja: tidak ada garis, magnet tidak berpengaruh' : landed < 50 ? 'Titiknya masih terlihat acak' : v.power === 0 ? 'Garis paling terang ada di tengah' : v.power === 100 ? 'Bergeser tepat satu garis: polanya kembali sama' : v.power === 50 ? 'Bergeser setengah garis: tengahnya kini gelap' : `Garis bergeser ${num(steps, 1)} jarak garis ke kiri`;
    texts(kit, both ? 'Dua celah terbuka' : `Hanya celah ${v.slits === 'left' ? 'kiri' : 'kanan'}`, `${formatNumber(landed, 0)} elektron`, v.power ? `Magnet ${v.power}% dari satu langkah` : 'Magnet dimatikan', status, 'Ukuran tidak berskala. Hanya sebagian kecil elektron yang digambar terbang.', !both || landed < 50 ? COLORS.idle : COLORS.good, COLORS.electron);
    return {
      formulaHtml: both ? `pergeseran = ${v.power}% × satu jarak garis = <b>${num(steps, 1)} jarak garis</b>` : 'satu celah: <b>tidak ada garis</b> yang bisa digeser',
      items: [
        { label: 'Elektron di layar', value: formatNumber(landed, 0) },
        { label: 'Terang di tengah', value: both ? formatNumber(100 * centre, 0) : '100', unit: both ? '% garis paling terang' : '% puncak' },
        { label: 'Jarak dua garis', value: both ? formatNumber(stripeGap() * 1000, 3) : 'tidak ada', unit: both ? 'mm' : '' },
      ],
      note: 'Contoh: elektron 600 volt, jarak celah 272 nm, layar 1 m di belakangnya. Magnet dianggap ideal, jadi medannya nol di kedua jalan. Tempat jatuh diacak dengan urutan yang selalu sama.',
    };
  };
  const { scene, redraw } = runner<Values>({ slits: 'both', power: 0, count: 1500 }, () => END, () => END, draw, () => orbit.reset(), kit.destroy);
  return scene;
}
