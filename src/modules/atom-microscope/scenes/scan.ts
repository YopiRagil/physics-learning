// Dasar level: a round tip feels a surface of round atoms line by line and a map is coloured from the heights; and why light cannot do it.
import { ATOM_RADIUS, atoms, HALF, LAYER, NOISE, ripple, SPACING, touchHeight, type Surface } from '../../../core/physics/atom-microscope';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, needle, part, runner, span, stage } from './view';

interface Values {
  topic: 'scan' | 'light';
  surface: Surface;
  tip: number; // nm
  wave: number; // nm
}

const NM = 1e-9;
const PM = 1e-12;
const STEP = 22; // drawn distance between atoms
const SCALE = STEP / SPACING; // px per m
const PIXELS = 28;
const SCAN_TIME = 9; // s for the whole map
const HOLD = 2;
const IMAGE = { x: 280, y: 62, size: 106.4 };
const PALETTE = ['#172554', '#1e3a8a', '#1d4ed8', '#0369a1', '#0e7490', '#0f766e', '#15803d', '#4d7c0f', '#a16207', '#d97706', '#fbbf24', '#fef08a'];
const NAMES: Record<Surface, string> = { flat: 'permukaan rata', extra: 'satu atom tambahan', hole: 'satu atom hilang', step: 'undakan satu lapis' };
const ZOOM = { from: 1200, to: 3, time: 8 }; // nm, nm, s

const chance = (n: number) => part(Math.sin(n * 12.9898 + 3.1) * 43758.5453);
const place = (index: number) => index / 4 - HALF - 0.5; // in spacings; four readings per atom, some exactly on top and in the hollows

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 184, scale: 1, yaw: 0.32, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Jarum sangat runcing meraba permukaan atom baris demi baris, lalu komputer mewarnai peta ketinggiannya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.2, 0.75] });

  // the map is computed once per setting
  let key = '';
  let sites = atoms('flat');
  let map: number[] = [];
  const measure = (v: Values) => {
    if (key === `${v.surface} ${v.tip}`) return;
    key = `${v.surface} ${v.tip}`;
    sites = atoms(v.surface);
    map = Array.from({ length: PIXELS * PIXELS }, (_, n) => touchHeight(sites, place(n % PIXELS), place(Math.floor(n / PIXELS)), v.tip * NM));
  };

  const scan = (v: Values, t: number): Readout => {
    measure(v);
    const count = Math.min(PIXELS * PIXELS, Math.floor(((t % (SCAN_TIME + HOLD)) / SCAN_TIME) * PIXELS * PIXELS) + 1);
    const at = count - 1;
    const [row, column] = [Math.floor(at / PIXELS), at % PIXELS];
    const height = map[at];
    const point = (n: number): Vec3 => [place(n % PIXELS) * STEP, map[n] * SCALE + 0.8, place(Math.floor(n / PIXELS)) * STEP];
    view.box([0, -ATOM_RADIUS * SCALE - LAYER * SCALE - 6, 0], [7 * STEP + 4, 8, 7 * STEP + 4], COLORS.slab, { bias: -400 });
    for (const [x, z, layer] of sites) {
      const special = layer > 0;
      view.ball([x * STEP, (layer * LAYER - ATOM_RADIUS) * SCALE, z * STEP], ATOM_RADIUS * SCALE, special ? COLORS.extra : layer < 0 ? COLORS.under : COLORS.atom, { bias: layer * 12 });
    }
    view.line(Array.from({ length: column + 1 }, (_, i) => point(row * PIXELS + i)), COLORS.mark, 1.8, { bias: 30 });
    const apex: Vec3 = [place(column) * STEP, height * SCALE, place(row) * STEP];
    needle(view, camera, apex, v.tip * NM * SCALE, 62, 26, COLORS.tip, 8);
    view.label([apex[0], apex[1] + 62, apex[2]], 'k-muted', 'jarum', { dy: -7 });
    view.paint(kit.layer);

    // map in false colours, one path per colour
    const [low, high] = [Math.min(...map), Math.max(...map)];
    const range = Math.max(high - low, 3 * NOISE);
    const cells = PALETTE.map(() => '');
    const size = IMAGE.size / PIXELS;
    const colorOf = (n: number) => Math.round(clamp((map[n] - low + (chance(n) - 0.5) * NOISE) / range) * (PALETTE.length - 1));
    for (let n = 0; n < count;) { // neighbours of one colour in a row become one bar
      const color = colorOf(n);
      let end = n + 1;
      while (end < count && end % PIXELS && colorOf(end) === color) end += 1;
      const wide = ((end - n) * size).toFixed(1);
      cells[color] += `M ${(IMAGE.x + (n % PIXELS) * size).toFixed(1)} ${(IMAGE.y + Math.floor(n / PIXELS) * size).toFixed(1)} h ${wide} v ${size} h -${wide} z `;
      n = end;
    }
    cells.forEach((d, i) => { if (d) kit.path(d, PALETTE[i], 0.4, PALETTE[i]); });
    kit.path(`M ${IMAGE.x} ${IMAGE.y} h ${IMAGE.size} v ${IMAGE.size} h ${-IMAGE.size} z`, 'var(--c-stage-muted)', 1);
    kit.text(IMAGE.x + IMAGE.size / 2, 54, 'peta di komputer', 'k-muted', 'middle');
    PALETTE.forEach((color, i) => kit.rect(IMAGE.x + (i * IMAGE.size) / 12, 176, IMAGE.size / 12 + 0.3, 7, color, 'none', 0));
    kit.text(IMAGE.x, 196, 'rendah', 'k-muted');
    kit.text(IMAGE.x + IMAGE.size, 196, 'tinggi', 'k-muted', 'end');
    kit.text(IMAGE.x + IMAGE.size / 2, 212, `beda warna: ${formatNumber(range / PM, 0)} pm`, 'k-muted', 'middle');
    kit.text(IMAGE.x + IMAGE.size / 2, 228, `lebar peta: ${formatNumber((7 * SPACING) / NM, 2)} nm`, 'k-muted', 'middle');

    const dip = ripple(v.tip * NM);
    const clear = dip >= NOISE;
    const hollow = v.surface === 'hole' ? -touchHeight(sites, 0, 0, v.tip * NM) : 0;
    const special = { flat: '', extra: ', atom tambahan juga', step: ', undakan juga', hole: ', lubang juga' }[v.surface];
    const still = { flat: '', extra: ', atom tambahan terbaca', step: ', undakan terbaca', hole: hollow >= NOISE ? ', lubang terbaca' : ', lubang tidak terbaca' }[v.surface];
    kit.text(12, 18, 'Meraba permukaan', 'k-strong');
    kit.text(388, 18, `baris ${row + 1} dari ${PIXELS}`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `${NAMES[v.surface]}, jari-jari ujung ${formatNumber(v.tip, 1)} nm`, 'k-text');
    kit.text(200, 272, clear ? `Atom satu per satu terbaca${special}` : `Jarum tumpul: atom-atom menyatu${still}`, 'k-strong', 'middle', clear ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Warna peta hanya penanda tinggi (warna palsu), bukan warna atom.', 'k-muted', 'middle');
    return {
      formulaHtml: 'tinggi peta = <b>tinggi ujung jarum</b> saat menyentuh atom',
      items: [
        { label: 'Tinggi jarum sekarang', value: (height / PM).toFixed(0).replace('-', '−').replace(/^−0$/, '0'), unit: 'pm' },
        { label: 'Jarum turun di antara atom', value: formatNumber(dip / PM, 1), unit: 'pm' },
        ...(v.surface === 'hole' ? [{ label: 'Jarum turun di lubang', value: formatNumber(hollow / PM, 1), unit: 'pm' }] : []),
        { label: 'Beda terkecil yang terbaca', value: formatNumber(NOISE / PM, 0), unit: 'pm' },
      ],
      note: '1 pm = seperseribu nm. Atom dan ujung jarum dianggap bola keras. Tinggi 0 adalah puncak atom lapisan rata. Derau 10 pm nilai contoh.',
    };
  };

  const light = (v: Values, t: number): Readout => {
    const zoom = clamp(t / ZOOM.time);
    const width = ZOOM.from * (ZOOM.to / ZOOM.from) ** zoom; // nm across the slab
    const wide = 184;
    const px = wide / width; // px per nm
    const spacing = SPACING / NM;
    const shown = width <= 3.6;
    view.box([0, -18, 0], [wide, 16, 72], COLORS.slab, { bias: -400 });
    if (shown) {
      const step = spacing * px;
      const [nx, nz] = [Math.floor(wide / 2 / step - 0.5), Math.floor(36 / step - 0.4)];
      for (let i = -nx; i <= nx; i += 1) for (let j = -nz; j <= nz; j += 1) view.ball([i * step, -10 + step * 0.4, j * step], step / 2, COLORS.atom, {});
    }
    const phase = 2 * Math.PI * (t * 0.35);
    for (const z of [-24, 0, 24]) {
      view.line(span(-wide / 2, wide / 2, 72).map((x): Vec3 => [x, 46 + 20 * Math.sin((2 * Math.PI * x) / (v.wave * px) - phase), z]), COLORS.light, 2.2, { opacity: z ? 0.5 : 1, bias: 60 });
    }
    // scale bar: 1, 2 or 5 times a power of ten, at most half the width
    const power = 10 ** Math.floor(Math.log10(width / 2));
    const bar = ([5, 2, 1].find((k) => k * power <= width / 2) ?? 1) * power;
    const y = -30;
    view.line([[-wide / 2, y, 36], [-wide / 2 + bar * px, y, 36]], COLORS.mark, 3, { bias: 100 });
    view.label([-wide / 2 + (bar * px) / 2, y, 36], 'k-text', `${formatNumber(bar, 1)} nm`, { dy: 13 });
    view.label([0, 84, 0], 'k-muted', `gelombang cahaya ${formatNumber(v.wave, 0)} nm`, { dy: -4 });
    view.paint(kit.layer);

    // ruler with tenfold steps
    const [rx, top, bottom] = [322, 62, 222];
    const Y = (nm: number) => bottom - ((Math.log10(nm) + 1) / 4) * (bottom - top);
    kit.line(rx, top, rx, bottom, 'var(--c-stage-muted)', 1.5);
    for (const [nm, text] of [[0.1, '0,1'], [1, '1'], [10, '10'], [100, '100'], [1000, '1.000']] as [number, string][]) {
      kit.line(rx - 3, Y(nm), rx + 3, Y(nm), 'var(--c-stage-muted)', 1);
      if (nm === 10 || nm === 1000) kit.text(rx + 8, Y(nm) + 3.5, `${text} nm`, 'k-muted');
    }
    const mark = (nm: number, side: -1 | 1, name: string, color: string) => {
      kit.circle(rx, Y(nm), 4, color);
      kit.text(rx + side * 8, Y(nm) + (nm > 100 ? 0 : -2), name, 'k-text', side < 0 ? 'end' : 'start', color);
      kit.text(rx + side * 8, Y(nm) + (nm > 100 ? 12 : 10), `${formatNumber(nm, 2)} nm`, 'k-text', side < 0 ? 'end' : 'start', color);
    };
    mark(v.wave, -1, 'cahaya', COLORS.light);
    mark(v.wave / 2, 1, 'batas', COLORS.back);
    mark(v.tip, -1, 'ujung jarum', COLORS.tip);
    mark(spacing, 1, 'atom', COLORS.go);
    kit.text(rx, 46, 'ukuran', 'k-muted', 'middle');

    const many = v.wave / spacing;
    kit.text(12, 18, 'Mengapa bukan cahaya?', 'k-strong');
    kit.text(388, 18, `1 gelombang = ${formatNumber(many, 0)} atom`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, shown ? 'atom terlihat, tetapi gelombangnya tampak hampir datar' : 'atomnya masih terlalu kecil untuk digambar', 'k-text');
    kit.text(200, 272, `Gelombang cahaya ${formatNumber(many, 0)} kali lebih panjang dari jarak antaratom`, 'k-strong', 'middle', COLORS.warn);
    kit.text(200, 288, `Lebar gambar ${formatNumber(width, width < 10 ? 1 : 0)} nm. Tinggi gelombang tidak menurut skala.`, 'k-muted', 'middle');
    return {
      formulaHtml: `λ / a = ${formatNumber(v.wave, 0)} nm / ${formatNumber(spacing, 2)} nm = <b>${formatNumber(many, 0)}</b>`,
      items: [
        { label: 'Panjang gelombang', value: formatNumber(v.wave, 0), unit: 'nm' },
        { label: 'Batas mikroskop cahaya biasa', value: `sekitar ${formatNumber(v.wave / 2, 0)}`, unit: 'nm' },
        { label: 'Jarak antaratom', value: formatNumber(spacing, 2), unit: 'nm' },
      ],
      note: 'Batas mikroskop cahaya biasa kira-kira setengah panjang gelombang. Gerak gelombang sangat diperlambat. Skala di kanan naik sepuluh kali tiap garis.',
    };
  };

  const run = runner<Values>(
    { topic: 'scan', surface: 'extra', tip: 0.2, wave: 550 },
    (v) => (v.topic === 'scan' ? SCAN_TIME * 0.72 : ZOOM.time),
    (v, t) => { kit.clear(); return v.topic === 'scan' ? scan(v, t) : light(v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
