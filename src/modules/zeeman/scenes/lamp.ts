// Dasar level: a cadmium lamp between magnet poles seen through a spectroscope, and a slit that scans a sunspot.
import { CADMIUM, IRON, shift, spotField } from '../../../core/physics/zeeman';
import type { Camera, Vec3 } from '../../../core/view3d';
import { clocked, COLORS, ease, END, eyepiece, legend, num, PANEL, stage, texts } from './view';

interface Values {
  topic: 'lamp' | 'spot';
  field: number; // T, lamp
  tool: 'sharp' | 'plain';
  spot: number; // T, centre of the sunspot
}

const WIDTH = { sharp: 5, plain: 30 }; // pm, example width of a line in the spectroscope
const SUN_WIDTH = 10; // pm, example width of the iron line
const SPOT = { x: 0, z: 0, r: 30 }; // px

export function createScene(host: HTMLElement) {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.5, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Lampu di antara kutub magnet dilihat dengan spektroskop, atau celah yang melewati bintik Matahari', camera);

  const lamp = (v: Values, time: number, playing: boolean) => {
    // up in 4 s, hold, then off again
    const share = !playing ? 1 : time < 4 ? ease(time / 4) : time < 7 ? 1 : 1 - ease((time - 7) / 2);
    const field = v.field * share;
    const moved = shift(CADMIUM, field) * 1000; // pm
    const width = WIDTH[v.tool];

    view.box([0, -46, 0], [176, 14, 40], '#475569', { bias: -200 });
    for (const side of [-1, 1]) {
      view.box([side * 80, -12, 0], [16, 56, 40], '#475569', { bias: -90 + 20 * side });
      for (let k = 0; k < 4; k += 1) view.box([side * (48 + 6.5 * k), 0, 0], [5, 34, 34], '#b45309', { bias: 2 * side * k });
      view.box([side * 36, 0, 0], [18, 24, 24], side < 0 ? '#dc2626' : '#2563eb', { bias: 6 });
      view.label([side * 36, 0, 12], 'k-strong', side < 0 ? 'U' : 'S', { dy: 4 });
    }
    if (field > 0.01) for (const y of [-7, 0, 7]) view.arrow([-26, y, -8], [26, y, -8], COLORS.field, 1.2 + 2.2 * (field / 3), { bias: 4, opacity: 0.35 + 0.65 * (field / 3) });
    view.cylinder([0, -16, 0], 9, 32, '#7f1d1d', { opacity: 0.55, bias: 12 });
    view.ball([0, 0, 0], 7.5, '#ff5a4a', { bias: 30 });
    view.label([0, 40, 0], 'k-muted', 'lampu kadmium', { dy: -10 });
    // light to the spectroscope, across the field
    const flow = playing ? time * 3 : 0;
    for (let k = 0; k < 7; k += 1) { const s = 14 + (((k + flow) % 7) / 7) * 62; view.line([[0, 0, s], [0, 0, s + 5]], '#ff5a4a', 2.4, { bias: 40 }); }
    view.box([0, 0, 92], [18, 18, 32], '#64748b', { bias: 60 });
    view.box([0, 0, 112], [12, 12, 10], '#334155', { bias: 70 });
    view.label([0, 0, 100], 'k-muted', 'spektroskop', { dy: 32 });
    view.paint(kit.layer);

    const red = '#ff4d3d';
    const X = eyepiece(kit, [{ at: -moved, weight: 0.5, color: red }, { at: 0, weight: 1, color: red }, { at: moved, weight: 0.5, color: red }], width, 80, [[-60, '−60'], [0, '0'], [60, '60']], 'pergeseran (pm)', 'di lubang intip', field < 0.01 ? 2 : Math.max(1, 1 + Math.exp(-4 * Math.LN2 * (moved / width) ** 2)));
    if (moved >= width) kit.line(X(0), PANEL.eye + PANEL.eyeHeight + 5, X(moved), PANEL.eye + PANEL.eyeHeight + 5, COLORS.same, 2);
    legend(kit, 0, `lebar garis ${width} pm`);
    legend(kit, 1, '1 pm = 0,001 nm');

    const split = moved >= width;
    const off = field < 0.005;
    const status = off ? 'Tanpa medan: hanya satu garis' : split ? `Satu garis menjadi tiga, berjarak ${num(moved, 1)} pm` : 'Garisnya melebar, belum tampak terpisah';
    const phase = !playing ? 'medan menyala' : time < 4 ? 'medan dinaikkan' : time < 7 ? 'medan tetap' : time < 9 ? 'medan diturunkan' : 'medan mati';
    texts(kit, 'Lampu di antara dua kutub magnet', `${num(field, 2)} T`, v.field === 0 ? 'medan mati' : phase, status, 'Jarak antargaris di lubang intip sangat diperbesar.', off ? COLORS.idle : split ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `jarak garis = 19,35 pm × medan = 19,35 × ${num(field, 2)} = <b>${num(moved, 1)} pm</b>`,
      items: [
        { label: 'Medan magnet', value: num(field, 2), unit: 'T' },
        { label: 'Jarak ke garis tengah', value: num(moved, 1), unit: 'pm' },
        { label: 'Lebar garis di alat', value: width, unit: 'pm' },
      ],
      note: 'Garis merah kadmium 643,8 nm, dilihat dari samping medan. Lebar garis adalah contoh. Garis disebut terpisah bila jaraknya paling sedikit sama dengan lebarnya.',
    };
  };

  const spot = (v: Values, time: number, playing: boolean) => {
    const slit = playing ? -78 + (156 * time) / END : SPOT.x; // px
    const here = spotField(v.spot, Math.abs(slit) / SPOT.r);
    const moved = shift(IRON.wavelength, here, IRON.g) * 1000;

    view.box([0, -8, 0], [190, 12, 130], '#c2410c', { bias: -400 });
    for (let k = 0; k < 40; k += 1) {
      const [x, z] = [-86 + ((k * 47) % 173), -56 + ((k * 71) % 113)];
      if (Math.hypot(x, z) < 34) continue;
      view.face([[x - 7, -1.8, z], [x - 2, -1.8, z - 6], [x + 6, -1.8, z - 3], [x + 5, -1.8, z + 5], [x - 3, -1.8, z + 6]], k % 2 ? '#a83a10' : '#f97316', { bias: -300 });
    }
    const disc = (r: number, y: number): Vec3[] => Array.from({ length: 24 }, (_, i) => [r * Math.cos((i * Math.PI) / 12), y, r * Math.sin((i * Math.PI) / 12)] as const);
    view.face(disc(SPOT.r, -1.6), '#7c2d12', { bias: -200 });
    view.face(disc(SPOT.r * 0.55, -1.4), '#1c0a05', { bias: -190 });
    if (v.spot > 0) for (const [x, z] of [[0, 0], [-16, -8], [16, -8], [-14, 12], [14, 12]]) {
      const b = spotField(v.spot, Math.hypot(x, z) / SPOT.r);
      view.arrow([x, 0, z], [x * 1.9, 12 + 130 * b, z * 1.9], COLORS.field, 2.4, { bias: 20, opacity: 0.85 });
    }
    view.face([[slit - 1.6, 0, -62], [slit + 1.6, 0, -62], [slit + 1.6, 0, 62], [slit - 1.6, 0, 62]], '#f8fafc', { bias: 10, opacity: 0.9 });
    view.label([slit, 0, 62], 'k-muted', 'celah', { dy: 20 });
    view.paint(kit.layer);

    // the spectrum along the slit: dark iron line on bright light
    const { x, width: w } = PANEL;
    const [top, height, span] = [62, 128, 32];
    const X = (pm: number) => x + w * (0.5 + pm / (2 * span));
    kit.text(x + w / 2, 54, 'cahaya sepanjang celah', 'k-muted', 'middle');
    kit.rect(x, top, w, height, '#fdba74', '#475569', 2);
    const dark = Math.exp(-((slit / 24) ** 2));
    if (dark > 0.02) kit.path(`M ${x} ${top + height * 0.36} H ${x + w} V ${top + height * 0.64} H ${x} Z`, 'none', 0, `rgba(124,45,18,${(0.55 * dark).toFixed(2)})`);
    const line = (side: number) => Array.from({ length: 33 }, (_, i) => {
      const u = -2 + i / 8; // spot radii along the slit
      const b = spotField(v.spot, Math.hypot(u, slit / SPOT.r));
      return `${i ? 'L' : 'M'} ${X(side * shift(IRON.wavelength, b, IRON.g) * 1000).toFixed(1)} ${(top + (height * i) / 32).toFixed(1)}`;
    }).join(' ');
    const px = (SUN_WIDTH / (2 * span)) * w;
    for (const side of [-1, 1, 0]) kit.path(line(side), `rgba(15,23,42,${side ? 0.45 : 0.7})`, px * 0.6);
    for (const [pm, text] of [[-20, '−20'], [0, '0'], [20, '20']] as const) kit.text(X(pm), top + height + 13, text, 'k-muted', 'middle');
    kit.text(x + w / 2, top + height + 24, 'pergeseran (pm)', 'k-muted', 'middle');
    legend(kit, 1, 'garis gelap besi', '#fdba74');

    const split = moved >= SUN_WIDTH;
    const none = moved < 0.05;
    texts(kit, 'Celah melewati bintik Matahari', `${num(here, 2)} T`, 'medan di titik tengah celah', none ? 'Tidak ada medan: garisnya tidak berubah' : split ? `Terbelah: bergeser ${num(moved, 1)} pm ke dua sisi` : `Hanya melebar: geserannya ${num(moved, 1)} pm`, 'Ukuran bintik, panah medan, dan geserannya tidak seskala.', none ? COLORS.idle : split ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `medan = geseran ÷ 46,4 pm per tesla = ${num(moved, 1)} ÷ 46,4 = <b>${num(here, 2)} T</b>`,
      items: [
        { label: 'Medan di celah', value: num(here, 2), unit: 'T' },
        { label: 'Geseran garis luar', value: num(moved, 1), unit: 'pm' },
        { label: 'Dibanding medan Bumi (50 µT)', value: num(Number((here / 5e-5).toPrecision(2)), 0), unit: 'kali' },
      ],
      note: 'Garis besi 630,25 nm. Bentuk medan bintik dan lebar garis 10 pm adalah contoh. Bintiknya dianggap terlihat dari samping medannya, jadi garis tengah tetap ada.',
    };
  };

  return clocked<Values>(kit, svg, camera, { topic: 'lamp', field: 1.5, tool: 'sharp', spot: 0.3 }, () => 5, (v, time, playing) => (v.topic === 'spot' ? spot : lamp)(v, time, playing), { yaw: 0.25, pitch: [0.25, 0.85] });
}
