// Dasar level: a lamp, a prism and a screen. A hot wire gives every colour, a glowing gas gives bright lines, and a cooler gas in
// front of the wire leaves dark lines at the same places.
import { compare, GASES, linesOf, SECRETS, type GasId } from '../../../core/physics/spectroscopy';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, fraction, GRAPH, hash, stage, TUBE, waveColor } from './view';

interface Values {
  source: 'wire' | 'glow' | 'front' | 'secret';
  gas: GasId;
  number: number;
}

const END = 7; // s
const [FIRST, LAST] = [400, 720]; // nm on the screen
const [LAMP, CELL, SLIT, SCREEN] = [-98, -64, -36, 84]; // x of the parts
const DOTS = 70;

/** Height on the screen: a prism bends short waves more, and spreads them wider. */
const height = (nm: number) => { const s = (w: number) => 1 / (w * w); return 44 - (96 * (s(nm) - s(LAST))) / (s(FIRST) - s(LAST)); };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 130, cy: 146, scale: 1, yaw: 0.5, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Cahaya lampu melewati celah dan prisma, lalu warnanya terpisah di layar', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.1, 0.7] });
  let v: Values = { source: 'glow', gas: 'h', number: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? END;
    kit.clear();
    const gases: GasId[] = v.source === 'secret' ? SECRETS[v.number - 1] : [v.gas];
    const lines = linesOf(gases);
    const wire = v.source === 'wire' || v.source === 'front';
    const dark = v.source === 'front' ? lines : [];
    const seen = Math.min(1, Math.max(0, (time - 1.4) / 2.5));

    // bench, lamp, gas cell, slit, prism, screen
    view.box([-6, -64, 0], [216, 6, 74], '#1e293b', { bias: -400 });
    const color = v.source === 'secret' ? '#94a3b8' : wire ? COLORS.hot : TUBE[v.gas];
    view.cylinder([LAMP, -61, 0], 9, 36, '#475569');
    if (wire) { view.ball([LAMP, 0, 0], 17, '#fef3c7', { bias: -4, opacity: 0.35 }); view.line([[LAMP - 6, -25, 0], [LAMP - 6, -4, 0], [LAMP - 2, 6, 0], [LAMP + 2, -4, 0], [LAMP + 6, 6, 0], [LAMP + 6, -25, 0]], COLORS.hot, 2.6); }
    else { view.cylinder([LAMP, -25, 0], 7, 50, color, { opacity: 0.35 }); view.cylinder([LAMP, -22, 0], 3.5, 44, color, { bias: 4 }); }
    if (v.source === 'front') { view.box([CELL, -36, 0], [22, 50, 26], '#475569', { bias: -20 }); view.box([CELL, 4, 0], [24, 30, 28], COLORS.glass, { opacity: 0.35, bias: 30 }); }
    view.box([SLIT, -40, 0], [3, 42, 40], COLORS.metal);
    view.box([SLIT, 30, 0], [3, 54, 40], COLORS.metal);
    view.prism([[-20, -26], [24, -26], [2, 22]], 0, 34, COLORS.glass, { opacity: 0.55, bias: 10 });
    view.box([SCREEN + 3, -2, 0], [4, 116, 62], COLORS.screen, { bias: -30 });

    // the spectrum on the screen
    const stripe = (nm: number, half: number, fill: string, opacity: number, bias: number) => {
      const y = height(nm);
      view.face([[SCREEN, y - half, -26], [SCREEN, y + half, -26], [SCREEN, y + half, 26], [SCREEN, y - half, 26]], fill, { opacity, bias, stroke: 'none' });
    };
    if (seen > 0) {
      if (wire) for (let i = 0; i < 64; i += 1) { const nm = FIRST + (i + 0.5) * 5; stripe(nm, Math.abs(height(nm + 2.5) - height(nm - 2.5)) / 2 + 0.4, waveColor(nm), seen, 20); }
      for (const nm of dark) stripe(nm, 0.9, '#050a14', seen, 30);
      if (!wire) for (const nm of lines) stripe(nm, 1.1, waveColor(nm), seen, 30);
    }

    // rays and travelling dots of light
    const beam: Vec3 = [LAMP + 8, 0, 0];
    view.line([beam, [2, 0, 0]], color, 2, { opacity: 0.5, bias: 40 });
    const rays = wire ? [430, 480, 530, 590, 660] : lines;
    for (const nm of rays) view.line([[4, 0, 0], [SCREEN, height(nm), 0]], waveColor(nm), 1.2, { opacity: 0.5, bias: 40 });
    for (let k = 0; k < DOTS; k += 1) {
      const u = time / 1.6 - fraction(k * 0.618) * 1.2 - Math.floor(k / 20) * 0.95;
      if (played === null || u < 0 || u > 1) continue;
      const pick = hash(k);
      const stopped = v.source === 'front' && k % 4 === 0;
      const nm = wire ? (stopped ? lines[Math.floor(pick * lines.length)] : FIRST + pick * (LAST - FIRST)) : lines[Math.floor(pick * lines.length)];
      const x = beam[0] + u * (SCREEN - beam[0]);
      let place: Vec3 = [x, x < 4 ? 0 : (height(nm) * (x - 4)) / (SCREEN - 4), 0];
      if (stopped && x > CELL) { const s = Math.min(1, (x - CELL) / 60); const angle = hash(k + 99) * 2 * Math.PI; place = [CELL + 30 * s * Math.cos(angle) * 0.6, 4 + 42 * s * Math.sin(angle), 30 * s * Math.cos(angle)]; }
      view.ball(place, 2.4, waveColor(nm), { bias: 90 });
    }
    view.label([LAMP, -64, 30], 'k-muted', wire ? 'kawat panas' : 'tabung gas', { dy: 14 });
    if (v.source === 'front') view.label([CELL, 22, 0], 'k-muted', 'gas', { dy: -8 });
    view.label([2, -26, 17], 'k-muted', 'prisma', { dy: 14 });
    view.label([SCREEN, 58, 0], 'k-muted', 'layar', { dy: -6 });
    view.paint(kit.layer);

    // flat strips to compare
    const X = (nm: number) => GRAPH.x + ((nm - FIRST) / (LAST - FIRST)) * GRAPH.width;
    const strip = (y: number, rainbow: boolean, bright: number[], black: number[]) => {
      kit.rect(GRAPH.x, y, GRAPH.width, 30, '#0b1220', 'var(--c-stage-muted)', 0);
      if (rainbow) for (let i = 0; i < 54; i += 1) kit.rect(GRAPH.x + i * 2, y, 2.3, 30, waveColor(FIRST + ((i + 0.5) / 54) * (LAST - FIRST)), 'none', 0);
      for (const nm of bright) kit.rect(X(nm) - 0.8, y, 1.6, 30, waveColor(nm), 'none', 0);
      for (const nm of black) kit.rect(X(nm) - 0.8, y, 1.6, 30, '#050a14', 'none', 0);
    };
    const reference = GASES[v.gas];
    kit.text(256, 58, 'di layar', 'k-muted');
    strip(66, wire && seen > 0, wire || seen <= 0 ? [] : lines, seen > 0 ? dark : []);
    kit.text(256, 122, `pembanding: ${reference.name}`, 'k-muted');
    strip(130, false, reference.lines, []);
    for (const nm of [400, 560, 720]) kit.text(X(nm), 176, String(nm), 'k-muted', 'middle');
    kit.text(330, 190, 'panjang gelombang (nm)', 'k-muted', 'middle');

    const verdict = compare(lines, reference.lines);
    const [title, right, small, status, good] = v.source === 'wire' ? ['Kawat panas', 'semua warna', 'benda padat yang berpijar', 'Pelangi utuh: tidak ada garis khusus', true]
      : v.source === 'glow' ? [`Gas ${reference.name} menyala`, `${lines.length} garis terang`, 'gas tipis yang berpijar', lines.length > 2 ? 'Hanya warna tertentu: garis terang yang terpisah' : 'Dua garis kuning yang hampir berimpit', true]
        : v.source === 'front' ? [`Gas ${reference.name} di depan kawat panas`, `${lines.length} garis gelap`, 'gasnya lebih dingin daripada kawat', 'Garis gelap jatuh di tempat garis terangnya', true]
          : [`Gas rahasia nomor ${v.number}`, `${lines.length} garis terang`, `dibandingkan dengan ${reference.name}`,
            verdict === 'same' ? `Semua garis cocok: ini ${reference.name}` : verdict === 'part' ? `Garis ${reference.name} ada, tetapi masih ada garis lain` : `Garis ${reference.name} tidak semuanya ada: bukan ${reference.name}`, verdict === 'same'];
    kit.text(12, 18, title as string, 'k-strong');
    kit.text(388, 18, right as string, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, small as string, 'k-text');
    kit.text(200, 272, seen <= 0 ? 'Cahaya menuju prisma' : status as string, 'k-strong', 'middle', good || seen <= 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Terang semua garis digambar sama. Warna di layar hanya pendekatan.', 'k-muted', 'middle');
    const list = (nms: number[]) => nms.map((nm) => formatNumber(nm, 0)).join(', ');
    return {
      formulaHtml: wire && v.source === 'wire' ? 'benda padat panas → <b>pelangi utuh</b>' : v.source === 'front' ? 'pelangi − warna yang diserap gas = <b>garis gelap</b>' : 'gas tipis menyala → <b>garis terang</b>',
      items: [
        { label: v.source === 'front' ? 'Garis gelap' : 'Garis terang', value: v.source === 'wire' ? 'tidak ada' : list(lines), unit: v.source === 'wire' ? undefined : 'nm' },
        { label: `Garis ${reference.name}`, value: list(reference.lines), unit: 'nm' },
      ],
      note: 'Hanya garis kuat atom netral antara 400 dan 720 nm yang digambar. Panjang gelombang di udara menurut tabel NIST.',
      done: played !== null && played >= END,
    };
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
