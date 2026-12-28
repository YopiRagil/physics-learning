// Lanjut level: the light profile above the wafer through focus, two interleaved exposures, a row of EUV mirrors, and the noise of
// counted photons at a line edge.
import { aerial, braggPeriod, DOSE, edgeSpread, FINAL_HALF, GAP_TOLERANCE, gaps, kOne, LIGHTS, lightLeft, MIRROR, noise, PATCH, photonEnergy, photons, printed, threshold, type Aim } from '../../../core/physics/lithography';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, fraction, GRAPH, hash, niceMax, stage } from './view';

interface Values {
  topic: 'aerial' | 'double' | 'mirrors' | 'noise';
  half: number; // nm
  aim: Aim;
  defocus: number; // nm
  dose: number; // mJ/cm2
  overlay: number; // nm
  mirrors: number;
}

const END = 6; // s
const SWEEP = 150; // nm
const WET = LIGHTS.wet;
const EUV = LIGHTS.euv;
const NA = 1.35;
const TOP = 1.4; // light scale, open mask = 1
const ROUGH = 4; // edges are drawn this much rougher

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.35, pitch: 0.45 };
  const { kit, view, svg } = stage(host, 'Terang bayangan di berbagai ketinggian, dua cetakan berselang, deretan cermin EUV, atau butir foton di tepi garis', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.15, 1] });
  let v: Values = { topic: 'aerial', half: 76, aim: 'straight', defocus: 0, dose: 30, overlay: 0, mirrors: 10 };
  let played: number | null = null;

  const top = (title: string, right: string, line: string, color = COLORS.light) => {
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, right, 'k-strong', 'end', color);
    kit.text(12, 34, line, 'k-text');
  };
  const status = (text: string, good: boolean, caption: string) => {
    kit.text(200, 272, text, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, caption, 'k-muted', 'middle');
  };

  const profile = (time: number): Readout => {
    const defocus = played === null ? v.defocus : -SWEEP + (2 * SWEEP * time) / END;
    const light = (x: number, z: number) => aerial(x, v.half, WET.nm, NA, WET.n, v.aim, z);
    const { contrast, width } = printed(v.half, WET.nm, NA, WET.n, v.aim, defocus, v.dose);
    const limit = threshold(v.dose);
    const [wide, deep, floor, tall] = [96, 34, -26, 54];
    const place = (u: number, value: number, z: number): Vec3 => [u * wide, floor + tall * Math.min(TOP, value), (z / SWEEP) * deep];
    // light over x (three periods) for a row of heights of the wafer
    for (let j = 0; j <= 6; j += 1) {
      const z = -SWEEP + (j * 2 * SWEEP) / 6;
      view.line(Array.from({ length: 49 }, (_, i) => { const u = -1 + i / 24; return place(u, light(u * 3 * v.half, z), z); }), COLORS.light, 1, { opacity: 0.5, bias: 10 });
    }
    view.face([place(-1, limit, -SWEEP), place(1, limit, -SWEEP), place(1, limit, SWEEP), place(-1, limit, SWEEP)], '#ffffff', { opacity: 0.12, bias: 5, stroke: 'none' });
    view.line(Array.from({ length: 73 }, (_, i) => { const u = -1 + i / 36; return place(u, light(u * 3 * v.half, defocus), defocus); }), '#ffffff', 2.4, { bias: 60 });
    view.line([place(-1, 0, -SWEEP), place(-1, 0, SWEEP), place(1, 0, SWEEP)], COLORS.idle, 1, { opacity: 0.6 });
    // printed lines below
    view.box([0, -61, 0], [204, 8, 68], COLORS.wafer, { bias: -200 });
    const bar = (width / (6 * v.half)) * 2 * wide;
    if (width >= 2 * v.half) view.box([0, -53, 0], [2 * wide, 8, 60], COLORS.resist, { bias: -100 });
    else if (width > 0) for (const k of [-1, -1 / 3, 1 / 3, 1]) {
      const [a, b] = [Math.max(-wide, k * wide - bar / 2), Math.min(wide, k * wide + bar / 2)];
      view.box([(a + b) / 2, -53, 0], [b - a, 8, 60], COLORS.resist, { bias: -100 });
    }
    view.paint(kit.layer);

    const X = (x: number) => GRAPH.x + ((x + 1.5 * v.half) / (3 * v.half)) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - Math.min(TOP, value) / TOP);
    kit.text(256, 54, 'terang (topeng terbuka = 1)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const mark of [0.5, 1]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
    if (width > 0) { const w = width >= 2 * v.half ? 3 * v.half : width; kit.rect(X(-w / 2), Y(0) - 5, X(w / 2) - X(-w / 2), 5, COLORS.resist, 'none', 0); }
    kit.path(Array.from({ length: 81 }, (_, i) => { const x = -1.5 * v.half + (i / 80) * 3 * v.half; return `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(light(x + v.half, defocus)).toFixed(1)}`; }).join(' '), '#ffffff', 2.2);
    if (limit < TOP) kit.line(GRAPH.x, Y(limit), GRAPH.x + GRAPH.width, Y(limit), COLORS.warn, 1.2, '4 3');
    kit.text(330, 212, 'tempat di wafer', 'k-muted', 'middle');
    kit.text(330, 228, 'putus-putus: batas larut', 'k-muted', 'middle');
    kit.text(330, 241, 'jingga: garis yang tinggal', 'k-muted', 'middle');

    const k1 = kOne(v.half, WET.nm, NA);
    const good = contrast > 0.05 && Math.abs(width - v.half) <= 0.1 * v.half;
    const text = contrast <= 0.05 ? 'Cahaya rata: tidak ada pola yang tercetak'
      : width >= 2 * v.half ? 'Tidak ada celah yang terbuka'
        : width <= 0 ? 'Garis hilang seluruhnya'
          : good ? 'Lebar garis dalam batas ±10%' : width > v.half ? 'Garis terlalu lebar' : 'Garis terlalu tipis';
    const shown = width >= 2 * v.half ? 'menyatu' : width <= 0 ? 'hilang' : formatNumber(width, 0);
    top(`Kontras ${formatNumber(contrast * 100, 0)}%`, `garis ${shown}${width > 0 && width < 2 * v.half ? ' nm' : ''}`, `diminta ${v.half} nm, k₁ = ${formatFixed(k1, 2)}, meleset ${defocus < -0.5 ? '−' : ''}${formatNumber(Math.abs(defocus), 0)} nm`, COLORS.resist);
    status(text, good, 'Putih: di wafer. Ungu: pada ketinggian lain, ±150 nm.');
    return {
      formulaHtml: 'I(x) = |a₀ + a₁ e<sup>iφ₁</sup> + a₋₁ e<sup>iφ₋₁</sup> + …|², hanya orde yang masuk lensa',
      items: [
        { label: 'Kontras', value: formatNumber(contrast * 100, 0), unit: '%' },
        { label: 'Lebar garis yang jadi', value: shown, unit: width > 0 && width < 2 * v.half ? 'nm' : undefined },
        { label: 'Batas larut', value: formatFixed(limit, 2) },
      ],
      note: '193 nm lewat air, NA 1,35. Cahaya miring disetel tepat untuk jarak garis ini. Polarisasi, tebal lapisan, dan penyebaran di dalam lapisan peka tidak dihitung.',
    };
  };

  const twice = (time: number): Readout => {
    const phase = played === null ? 1 : clamp(time / (END - 1));
    const first = clamp(phase * 2);
    const second = clamp(phase * 2 - 1);
    const [near, far] = gaps(v.overlay);
    const U = 26 / FINAL_HALF; // drawn units per nm
    view.box([0, -52, 0], [212, 10, 76], COLORS.wafer, { bias: -200 });
    const width = FINAL_HALF * U;
    const row = (offset: number, color: string, part: number, count: number[]) => {
      if (part <= 0) return;
      for (const k of count) view.box([k * 4 * width + offset, -47 + 11 * part, 0], [width, 22 * part, 70], color);
      if (part < 1) for (const k of count) for (const s of [-1, 1]) view.line([[k * 4 * width + offset + (s * width) / 2, 60, 0], [k * 4 * width + offset + (s * width) / 2, -47 + 22 * part, 0]], color, 1.2, { opacity: 0.6, bias: 60 });
      if (part < 1) for (const k of count) for (let i = 0; i < 3; i += 1) view.ball([k * 4 * width + offset, 56 - 80 * fraction(time * 0.8 + i / 3), 0], 2.3, color, { bias: 80 });
    };
    // first lines stand at -2w and +2w, second ones between them
    row(-width * 2, COLORS.film, first, [0, 1]);
    row(v.overlay * U, COLORS.second, second, [0]);
    if (second >= 1) {
      const right = 2 * width;
      const a = v.overlay * U;
      view.line([[-1.5 * width, -20, 36], [a - width / 2, -20, 36]], COLORS.idle, 1.4, { bias: 90 });
      view.line([[a + width / 2, -20, 36], [right - width / 2, -20, 36]], COLORS.idle, 1.4, { bias: 90 });
      view.label([(-1.5 * width + a - width / 2) / 2, -20, 36], 'k-text', `${far}`, { dy: -5 });
      view.label([(a + width / 2 + right - width / 2) / 2, -20, 36], 'k-text', `${near}`, { dy: -5 });
    }
    view.label([-2 * width, -23, 0], 'k-muted', 'cetak 1', { dy: -20 });
    if (second > 0) view.label([v.overlay * U, -23, 0], 'k-muted', 'cetak 2', { dy: -32 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 12, 40, 'meleset (nm)', 'lebar celah (nm)');
    kit.rect(X(0), Y(FINAL_HALF + GAP_TOLERANCE), GRAPH.width, Y(FINAL_HALF - GAP_TOLERANCE) - Y(FINAL_HALF + GAP_TOLERANCE), 'rgba(74,222,128,0.18)', 'none', 0);
    kit.line(X(0), Y(gaps(0)[0]), X(12), Y(gaps(12)[0]), COLORS.warn, 2);
    kit.line(X(0), Y(gaps(0)[1]), X(12), Y(gaps(12)[1]), COLORS.film, 2);
    for (const g of [near, far]) kit.circle(X(v.overlay), Y(g), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'hijau: masih boleh', 'k-muted', 'middle');
    const single = kOne(FINAL_HALF, WET.nm, NA);
    const each = kOne(2 * FINAL_HALF, WET.nm, NA);
    const good = v.overlay <= GAP_TOLERANCE;
    top('Dua cetakan berselang', `celah ${near} dan ${far} nm`, `sekali cetak k₁ = ${formatFixed(single, 2)}, dua kali k₁ = ${formatFixed(each, 2)}`, good ? COLORS.good : COLORS.warn);
    status(!v.overlay ? 'Cetakan kedua tepat di tengah' : good ? 'Meleset sedikit, celahnya masih dalam batas' : 'Terlalu meleset: satu celah terlalu sempit', good, 'Garis 20 nm. Batas ±4 nm di sini contoh.');
    return {
      formulaHtml: `k₁ tiap cetakan = 40 × 1,35 / 193 = <b>${formatFixed(each, 2)}</b> ≥ 0,25`,
      items: [
        { label: 'Celah sempit', value: near, unit: 'nm' },
        { label: 'Celah lebar', value: far, unit: 'nm' },
        { label: 'k₁ bila sekali cetak', value: formatFixed(single, 2) },
      ],
      note: 'Tiap cetakan memuat garis berselang satu, jadi jarak antargarisnya dua kali lebih longgar. Garisnya ditipiskan menjadi 20 nm lewat pengaturan cahaya dan etsa.',
    };
  };

  const mirrors = (time: number): Readout => {
    const left = lightLeft(v.mirrors);
    const count = v.mirrors;
    const spot = (i: number): Vec3 => [-88 + (176 * i) / (count - 1), i % 2 ? 40 : -34, 0];
    const path: Vec3[] = [[-112, 34, 0], ...Array.from({ length: count }, (_, i) => spot(i))];
    const last = path[path.length - 1];
    const end: Vec3 = [last[0] + 18, last[1] > 0 ? -34 : 40, 0];
    path.push(end);
    for (let i = 0; i < count; i += 1) {
      const [x, y] = spot(i);
      const out = y > 0 ? 1 : -1;
      const size = Math.min(13, 150 / count);
      for (let k = 0; k < 3; k += 1) view.box([x, y + out * (2.5 + k * 3), 0], [size, 2.6, 34], k % 2 ? '#94a3b8' : '#3b82f6', { bias: k === 0 ? 2 : 0 });
    }
    for (let i = 0; i + 1 < path.length; i += 1) view.line([path[i], path[i + 1]], COLORS.light, Math.max(0.4, 9 * lightLeft(i)), { opacity: 0.85, bias: 40 });
    const total = 100;
    if (played !== null) for (let k = 0; k < total; k += 1) {
      const u = time * 3.4 - fraction(k * 0.618) * 6;
      if (u < 0) continue;
      // evenly spread survivors: photon k is lost at the first mirror where the share left falls below its rank
      const rank = ((k * 37) % total + 0.5) / total;
      const lost = Math.floor(Math.log(rank) / Math.log(MIRROR)) + 1;
      if (u >= path.length - 1 || u >= lost) continue;
      const j = Math.floor(u);
      const [a, b] = [path[j], path[j + 1]];
      view.ball([a[0] + (b[0] - a[0]) * (u - j), a[1] + (b[1] - a[1]) * (u - j), 14 * (hash(k) - 0.5)], 2, '#ede9fe', { bias: 90 });
    }
    view.box([end[0], end[1] + (end[1] > 0 ? 4 : -4), 0], [20, 6, 34], COLORS.wafer);
    view.label([end[0], end[1], 0], 'k-muted', 'wafer', { dy: end[1] > 0 ? -22 : 34 });
    view.label([-112, 34, 0], 'k-muted', 'sumber', { dy: -10 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 14, 100, 'jumlah cermin', 'cahaya tersisa (%)');
    for (let i = 0; i <= 14; i += 1) kit.line(X(i), Y(0), X(i), Y(100 * lightLeft(i)), i === count ? '#ffffff' : i < count ? COLORS.light : '#475569', i === count ? 4 : 3);
    const percent = 100 * left;
    const share = formatNumber(percent, percent < 10 ? 1 : 0);
    kit.text(330, 240, `putih: ${count} cermin`, 'k-muted', 'middle');
    top(`${count} cermin, masing-masing 70%`, `sampai ${share}%`, 'EUV 13,5 nm di ruang hampa');
    status(`Dari 100 foton, kira-kira ${share} sampai ke wafer`, true, 'Tebal berkas sebanding dengan cahaya yang tersisa. Sudutnya tidak.');
    return {
      formulaHtml: `sisa = 0,70<sup>${count}</sup> = <b>${share}%</b>`,
      items: [
        { label: 'Cahaya sampai ke wafer', value: share, unit: '%' },
        { label: 'Tebal sepasang lapisan (Bragg)', value: formatNumber(braggPeriod(EUV.nm), 2), unit: 'nm' },
        { label: 'Energi satu foton', value: formatNumber(photonEnergy(EUV.nm) / 1.602176634e-19, 0), unit: 'eV' },
      ],
      note: 'Pantulan 70% nilai contoh untuk cermin berlapis. Topeng EUV juga cermin dan ikut dihitung. Jumlah cermin berbeda antarmesin.',
    };
  };

  const grains = (time: number): Readout => {
    const share = played === null ? 1 : clamp(time / (END - 1), 0.02);
    const sets = [{ light: WET, name: '193 nm', x: -54 }, { light: EUV, name: 'EUV 13,5 nm', x: 54 }].map((s) => { const n = photons(v.dose, s.light.nm); return { ...s, n, relative: noise(n), spread: edgeSpread(noise(n)) }; });
    view.box([0, -34, 0], [214, 6, 108], COLORS.wafer, { bias: -300 });
    const unit = 3; // drawn units per nm
    for (const [side, s] of sets.entries()) {
      // resist line with rough edges, 16 nm wide
      const steps = 16;
      const edge = (e: number, i: number) => (e ? 1 : -1) * 8 * unit + ROUGH * s.spread * unit * 1.5 * (hash(e * 97 + i + 11) + hash(e * 53 + i * 3 + 7) - 1); // sum of two even spreads, sd 0.61
      for (let i = 0; i < steps; i += 1) {
        const [z0, z1] = [-48 + (96 * i) / steps, -48 + (96 * (i + 1)) / steps];
        const at = (e: number, j: number): number => s.x + edge(e, j);
        view.face([[at(0, i), -20, z0], [at(1, i), -20, z0], [at(1, i + 1), -20, z1], [at(0, i + 1), -20, z1]], COLORS.resist, { bias: 0 });
        view.face([[at(1, i), -20, z0], [at(1, i + 1), -20, z1], [at(1, i + 1), -31, z1], [at(1, i), -31, z0]], '#b45309', { bias: -10 });
        view.face([[at(0, i), -20, z0], [at(0, i + 1), -20, z1], [at(0, i + 1), -31, z1], [at(0, i), -31, z0]], '#b45309', { bias: -10 });
      }
      const dots = Math.max(1, Math.round((s.n / 10) * share));
      for (let k = 0; k < Math.min(400, dots); k += 1) { // one dot for ten photons in 5 nm x 5 nm, spread over the two gaps
        const outer = hash(k * 2 + side * 1000) - 0.5;
        const x = s.x + Math.sign(outer) * (30 + Math.abs(outer) * 36);
        view.ball([x, -29, -47 + 94 * hash(k * 5 + 300 + side)], side ? 2.4 : 1.3, side ? '#f0abfc' : COLORS.light, { bias: 30 });
      }
      if (played !== null && share < 1) for (let k = 0; k < (side ? 3 : 14); k += 1) view.ball([s.x + (hash(k + 5) < 0.5 ? -1 : 1) * (32 + 12 * hash(k + 70)), 60 - 88 * fraction(time * 0.8 + hash(k)), -40 + 80 * hash(k + 31)], side ? 2.6 : 1.4, side ? '#f0abfc' : COLORS.light, { bias: 100 });
      view.label([s.x, -20, -48], 'k-text', s.name, { dy: -14 });
    }
    view.paint(kit.layer);
    const [deep, euv] = sets;
    const { X, Y } = axes(kit, GRAPH, 80, niceMax(100 * noise(photons(10, EUV.nm))), 'dosis (mJ/cm²)', 'derau 1/√N (%)');
    for (const [s, color] of [[deep, COLORS.light], [euv, '#f0abfc']] as const) {
      kit.path(Array.from({ length: 36 }, (_, i) => { const d = 10 + 2 * i; return `${i ? 'L' : 'M'} ${X(d).toFixed(1)} ${Y(100 * noise(photons(d, s.light.nm))).toFixed(1)}`; }).join(' '), color, 2);
      kit.circle(X(v.dose), Y(100 * s.relative), 4, color, '#0f172a');
    }
    kit.text(330, 240, 'atas: EUV, bawah: 193 nm', 'k-muted', 'middle');
    const percent = 100 * euv.relative;
    top(`Dosis ${v.dose} mJ/cm²`, `derau EUV ${formatNumber(percent, 1)}%`, `foton terserap tiap ${PATCH} × ${PATCH} nm: EUV ${formatNumber(euv.n, 0)}, 193 nm ${formatNumber(deep.n, 0)}`, '#f0abfc');
    status(percent <= 10 ? 'Derau EUV paling banyak 10%: tepi lebih rata' : 'Foton EUV sedikit: tepi garis bergerigi', percent <= 10, `Satu titik = 10 foton. Gerigi digambar ${ROUGH} kali lebih besar.`);
    return {
      formulaHtml: `ΔN / N = 1 / √N = 1 / √${formatNumber(euv.n, 0)} = <b>${formatNumber(percent, 1)}%</b>`,
      items: [
        { label: 'Derau 193 nm', value: formatNumber(100 * deep.relative, 1), unit: '%' },
        { label: 'Derau EUV', value: formatNumber(percent, 1), unit: '%' },
        { label: 'Goyangan tepi EUV', value: formatFixed(euv.spread, 2), unit: 'nm' },
      ],
      note: 'Contoh: lapisan peka menyerap 20% foton, garis dan celah 16 nm. Garis yang sama digambar untuk 193 nm supaya deraunya bisa dibandingkan, padahal 193 nm tidak bisa mencetaknya sekaligus.',
    };
  };

  const draw = (): Readout => {
    const time = played ?? 0;
    kit.clear();
    const readout = v.topic === 'aerial' ? profile(time) : v.topic === 'double' ? twice(time) : v.topic === 'mirrors' ? mirrors(time) : grains(time);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
