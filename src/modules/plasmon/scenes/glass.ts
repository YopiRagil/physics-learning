// Dasar level: white light meets a gold sheet, water with gold or silver particles, or the glass of a cup. Dots of light pass, are
// swallowed or are thrown back, in the measured shares; the screen takes the colour of what arrives.
import { count, MEDIA, passed, peak, seen, sheet, sphere, total, type Metal } from '../../../core/physics/plasmon';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, fraction, hash, hex, stage, texts, waveAxes, waveColor } from './view';

interface Values {
  object: 'gold' | 'silver' | 'sheet' | 'cup';
  mass: number; // mg per litre
  thick: number; // mm
  lamp: 'behind' | 'front';
}

const END = 8; // s
const WAVES = [420, 460, 500, 540, 580, 620, 660];
const RADIUS = { gold: 10, silver: 30, cup: 35 }; // nm
const PATH = 0.01; // m of water
const DENSE = 0.4; // example: optical depth of the cup glass at its peak, per mm

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.4, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Cahaya putih mengenai lembaran emas, air berisi butiran nano, atau kaca piala, lalu sisanya jatuh di layar', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.1, 0.8] });
  let v: Values = { object: 'gold', mass: 40, thick: 5, lamp: 'behind' };
  let played: number | null = null;
  const cupTop = (() => { const f = (nm: number) => total(sphere('alloy', nm, MEDIA.glass.n, RADIUS.cup)); return f(peak(f, 380, 740)); })();

  /** Shares of one wavelength that pass straight on, and that are thrown aside. */
  const shares = (nm: number): { pass: number; thrown: number } => {
    if (v.object === 'sheet') return { pass: 0, thrown: sheet('gold', nm) };
    const metal: Metal = v.object === 'cup' ? 'alloy' : v.object;
    const s = sphere(metal, nm, v.object === 'cup' ? MEDIA.glass.n : MEDIA.water.n, RADIUS[v.object]);
    const pass = v.object === 'cup' ? Math.exp((-DENSE * v.thick * total(s)) / cupTop) : passed(count(v.object, v.mass, RADIUS[v.object]), total(s), PATH);
    return { pass, thrown: ((1 - pass) * s.scattered) / total(s) };
  };

  const draw = (): Readout => {
    const time = played ?? 3.3;
    kit.clear();
    const back = v.object === 'sheet' || (v.object === 'cup' && v.lamp === 'front');
    const arrives = (nm: number) => (back ? shares(nm).thrown : shares(nm).pass);
    const rgb = seen(arrives, back && v.object === 'cup');
    const color = hex(rgb);
    const through = hex(seen((nm) => shares(nm).pass));

    view.box([-4, -58, 0], [216, 6, 84], '#1e293b', { bias: -400 });
    const lampAt: Vec3 = back ? [-94, -24, 0] : [-94, 0, 0];
    view.cylinder([lampAt[0], -55, 0], 5, lampAt[1] + 47, '#475569', { bias: -30 });
    view.ball(lampAt, 11, '#fef9c3', { bias: 5 });
    // the thing in the middle
    if (v.object === 'sheet') view.box([4, 0, 0], [5, 86, 62], COLORS.gold, { bias: 10 });
    else if (v.object === 'cup') {
      view.cylinder([4, -55, 0], 15, 5, back ? color : through, { opacity: 0.9, bias: -10 });
      view.cylinder([4, -50, 0], 4, 14, back ? color : through, { opacity: 0.9, bias: -8 });
      view.cylinder([4, -36, 0], 30, 74, back ? color : through, { opacity: 0.72, bias: 0, top: '#1e293b' });
    } else {
      view.box([4, -2, 0], [52, 106, 56], through, { opacity: 0.62, bias: -6 });
      for (let k = 0; k < Math.round(v.mass / 2); k += 1) view.ball([4 + 46 * (hash(k) - 0.5), -2 + 96 * (hash(k + 50) - 0.5), 48 * (hash(k + 90) - 0.5)], v.object === 'gold' ? 1.5 : 2.6, v.object === 'gold' ? COLORS.gold : COLORS.silver, { bias: 25 });
    }
    // the screen
    if (back) { view.box([-70, 47, 0], [48, 3, 58], '#64748b', { bias: 20 }); view.face([[-94, 45, -29], [-46, 45, -29], [-46, 45, 29], [-94, 45, 29]], color, { bias: 22 }); view.box([-70, 45, 29], [48, 8, 1], color, { bias: 30 }); }
    else { view.box([96, 0, 0], [4, 96, 64], '#64748b', { bias: -30 }); view.face([[93.5, -48, -32], [93.5, 48, -32], [93.5, 48, 32], [93.5, -48, 32]], color, { bias: 20 }); }

    // dots of light
    WAVES.forEach((nm, i) => {
      const { pass, thrown } = shares(nm);
      for (let k = 0; k < 5; k += 1) {
        const id = i * 5 + k;
        const phase = time * 0.42 + hash(id + 7) + k / 5;
        const u = fraction(phase);
        const fate = hash(id * 3.7 + Math.floor(phase) * 17.3);
        const from: Vec3 = [lampAt[0] + 11, lampAt[1] + (hash(id) - 0.5) * 8, 0];
        const deep = v.object === 'sheet' ? 1 : 4 + (hash(id + 31) - 0.5) * 40;
        const height = (i - 3) * (back ? 6 : 11);
        const side = (hash(id + 61) - 0.5) * 34;
        const meet: Vec3 = [deep, height, side];
        const end: Vec3 = back ? [-70 + (hash(id + 71) - 0.5) * 34, 44, side] : [93, height * 1.25, side * 1.2];
        const along = (a: Vec3, b: Vec3, s: number): Vec3 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
        const dot = (at: Vec3, bias = 90) => view.ball(at, 2.7, waveColor(nm), { bias });
        if (u < 0.5) { dot(along(from, meet, u * 2)); continue; }
        const s = u * 2 - 1;
        if (fate < pass) dot(along(meet, back ? [92, height, side] : end, s));
        else if (fate < pass + thrown) dot(back ? along(meet, end, s) : along(meet, [meet[0] + (hash(id + 81) - 0.5) * 60, hash(id + 91) > 0.5 ? 62 : -50, side * 2.4], s));
        else if (s < 0.25) view.ball(meet, 3.4 * (1 - s * 3), COLORS.heat, { bias: 80, opacity: 0.8 });
      }
    });
    view.label([lampAt[0], lampAt[1], 0], 'k-muted', 'lampu', { dy: back ? 26 : -16 });
    view.label(back ? [-70, 49, 0] : [96, 48, 0], 'k-muted', 'layar', { dy: back ? -14 : -12 });
    view.paint(kit.layer);

    const { curve } = waveAxes(kit, 400, 700, 1, [[0, '0'], [0.5, '50'], [1, '100']], v.object === 'sheet' ? 'dipantulkan (%)' : back ? 'dilempar balik (%)' : 'lolos (%)', [400, 550, 700]);
    kit.path(curve(arrives, 5), '#ffffff', 2.2);
    kit.text(330, 240, back ? 'yang sampai ke layar' : 'tinggi: warna itu lolos', 'k-muted', 'middle');

    const spread = (Math.max(...rgb) - Math.min(...rgb)) / 255;
    const percent = (nm: number) => `${formatNumber(100 * arrives(nm), 0)}%`;
    const peakAt = (metal: Metal, n: number, a: number) => formatNumber(peak((nm) => total(sphere(metal, nm, n, a)), 380, 700), 0);
    const pale = v.mass === 0 ? 'Tidak ada butiran: air tetap bening' : null;
    if (v.object === 'sheet') texts(kit, 'Lembaran emas padat', 'tampak kuning', `biru 450 nm kembali ${percent(450)}, merah 650 nm ${percent(650)}`, 'Biru banyak ditelan, kuning dan merah dipantulkan', 'Jingga redup: cahaya yang berubah jadi panas. Laju cahaya gambaran.', true);
    else if (v.object === 'gold') texts(kit, 'Butiran emas 20 nm di air', v.mass === 0 ? 'bening' : spread < 0.3 ? 'tampak merah muda' : 'tampak merah', `${v.mass} mg emas tiap liter, tebal 1 cm`, pale ?? 'Hijau paling banyak ditelan, merah lolos', v.mass === 0 ? 'Laju cahaya hanya gambaran.' : 'Jingga redup: cahaya yang berubah jadi panas. Ukuran butir dilebihkan.', true, COLORS.plus);
    else if (v.object === 'silver') texts(kit, 'Butiran perak 60 nm di air', v.mass === 0 ? 'bening' : 'tampak kuning', `${v.mass} mg perak tiap liter, tebal 1 cm`, pale ?? 'Ungu dan biru tertahan, sisanya tampak kuning', v.mass === 0 ? 'Laju cahaya hanya gambaran.' : 'Sebagian besar dilempar ke samping. Ukuran butir dilebihkan.', true);
    else texts(kit, 'Piala emas dan perak', back ? 'tampak hijau' : spread < 0.3 ? 'tampak merah muda' : 'tampak merah', `kaca ${v.thick} mm, lampu di ${back ? 'depan' : 'belakang'}`, back ? 'Yang dilempar balik terutama hijau' : v.thick <= 2 ? 'Hijau berkurang sedikit, yang lolos agak merah' : 'Hijau tertahan, yang lolos terutama merah', back ? 'Warna di layar dicerahkan. Kepekatan butiran contoh.' : 'Kepekatan butiran contoh. Laju cahaya hanya gambaran.', true, back ? COLORS.good : COLORS.plus);
    const deepest = v.object === 'gold' ? peakAt('gold', MEDIA.water.n, RADIUS.gold) : v.object === 'silver' ? peakAt('silver', MEDIA.water.n, RADIUS.silver) : v.object === 'cup' ? peakAt('alloy', MEDIA.glass.n, RADIUS.cup) : null;
    return {
      formulaHtml: back ? 'warna yang dilihat = <b>warna yang dipantulkan atau dilempar balik</b>' : 'warna yang dilihat = cahaya putih − <b>warna yang tertahan</b>',
      items: [
        { label: 'Biru (450 nm) sampai ke layar', value: formatNumber(100 * arrives(450), 0), unit: '%' },
        { label: 'Hijau (520 nm) sampai ke layar', value: formatNumber(100 * arrives(520), 0), unit: '%' },
        { label: 'Merah (650 nm) sampai ke layar', value: formatNumber(100 * arrives(650), 0), unit: '%' },
        ...(deepest && !(v.mass === 0 && v.object !== 'cup') ? [{ label: 'Paling tertahan di', value: deepest, unit: 'nm' }] : []),
      ],
      note: v.object === 'cup' ? 'Butiran 70 nm berisi 70% perak dan 30% emas. Sifat campurannya hanya ditaksir dari rata-rata kedua logam, dan kepekatannya dipilih sebagai contoh. Semua cahaya yang dilempar dianggap sampai ke layar.'
        : 'Dihitung dari indeks bias emas dan perak hasil pengukuran Johnson dan Christy (1972). Warna di layar hanya pendekatan.',
      done: played !== null && played >= END,
    };
  };

  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
