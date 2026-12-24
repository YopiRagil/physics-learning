// Dasar level: each law compares a closed surface or a closed loop with the source inside it.
import { CORE_AREA, total, type Law } from '../../../core/physics/maxwell';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  law: string;
  place: string;
  strength: number; // nC, relative, T/s or A
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
interface Info { name: string; x: string; y: string; unit: string; scale: number; electric: boolean; formula: string; yes: string; no: string; source: (s: string) => string }
const LAWS: Record<Law, Info> = {
  gauss: { name: 'Muatan membuat E', x: 'besar muatan (nC)', y: 'fluks listrik', unit: 'V·m', scale: 1, electric: true, formula: '∮ E · dA = Q / ε<sub>0</sub>', yes: 'Garis medan listrik berujung pada muatan di dalamnya', no: 'Setiap garis yang masuk keluar lagi: jumlahnya nol', source: (s) => `muatan ${s} nC` },
  magnet: { name: 'Tidak ada kutub tunggal', x: 'kuat magnet', y: 'fluks magnet', unit: 'Wb', scale: 1, electric: false, formula: '∮ B · dA', yes: '', no: '', source: () => '' },
  faraday: { name: 'B yang berubah membuat E', x: 'perubahan B (T/s)', y: 'tegangan putar', unit: 'mV', scale: 1000, electric: true, formula: '∮ E · dl = −ΔΦ<sub>B</sub> / Δt', yes: 'Medan listriknya melingkar, tanpa muatan sama sekali', no: 'Searah dan berlawanan saling menghapus: jumlahnya nol', source: (s) => `B berubah ${s} T/s` },
  ampere: { name: 'Arus membuat B', x: 'arus (A)', y: 'jumlah keliling B', unit: 'µT·m', scale: 1e6, electric: false, formula: '∮ B · dl = μ<sub>0</sub> I', yes: 'Medan magnet melingkari arus yang dilingkupinya', no: 'Searah dan berlawanan saling menghapus: jumlahnya nol', source: (s) => `arus ${s} A` },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.4, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Sebuah sumber dan permukaan atau lintasan tertutup, dengan garis medan yang keluar, masuk, atau melingkar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { law: 'gauss', place: 'inside', strength: 3 };
  let time = 0;

  const draw = (): Readout => {
    const law = v.law as Law;
    const inside = v.place === 'inside';
    const s = v.strength;
    const sum = total(law, s, inside);
    const info = LAWS[law];
    const flux = law === 'gauss' || law === 'magnet';
    let out = 0;
    let back = 0;

    kit.clear();
    const src = inside ? 0 : -42;
    const mid = inside ? 0 : 44;
    const R = !inside ? 38 : flux ? 54 : 46;
    // counts and marks every place where a field line passes the closed surface
    const cross = (line: Vec3[]) => {
      for (let i = 1; i < line.length; i += 1) {
        const [a, b] = [line[i - 1], line[i]];
        const [da, db] = [a, b].map((p) => Math.hypot(p[0] - mid, p[1], p[2]) - R);
        if (da < 0 === db < 0) continue;
        const leaves = da < 0;
        if (leaves) out += 1; else back += 1;
        view.ball(b, 2.4, leaves ? COLORS.along : COLORS.against, { bias: 60 });
      }
    };
    const flowing = (line: Vec3[], color: string, seed: number) => {
      if (line.length < 3) return;
      const k = Math.floor(((time * 0.25 + seed) % 1) * (line.length - 1));
      view.ball(line[k], 1.7, color, { bias: 40 });
    };
    if (flux) {
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 4;
        view.line(Array.from({ length: 41 }, (_, k): Vec3 => { const b = (k * Math.PI) / 20; return [mid + R * Math.cos(b) * Math.cos(a), R * Math.sin(b), R * Math.cos(b) * Math.sin(a)]; }), COLORS.surface, 1, { opacity: 0.6, bias: -100 });
      }
      for (const y of [-0.5, 0, 0.5]) { const r = R * Math.sqrt(1 - y * y); view.line(Array.from({ length: 41 }, (_, k): Vec3 => [mid + r * Math.cos((k * Math.PI) / 20), y * R, r * Math.sin((k * Math.PI) / 20)]), COLORS.surface, 1, { opacity: 0.6, bias: -100 }); }
    }
    if (law === 'gauss') {
      const count = 8 * Math.abs(s);
      for (let i = 0; i < count; i += 1) {
        const up = 1 - (2 * (i + 0.5)) / count;
        const flat = Math.sqrt(1 - up * up);
        const turn = i * 2.39996;
        const way: Vec3 = [flat * Math.cos(turn), up, flat * Math.sin(turn)];
        let line = Array.from({ length: 64 }, (_, k): Vec3 => { const r = 9 + k * 2.05; return [src + way[0] * r, way[1] * r, way[2] * r]; }).filter(([x, y, z]) => Math.abs(x) < 96 && Math.abs(y) < 74 && Math.abs(z) < 80 && (inside ? Math.hypot(x, y, z) < 80 : true));
        if (s < 0) line = line.reverse();
        view.line(line, COLORS.electric, 1, { opacity: 0.6, bias: -20 });
        cross(line);
        flowing(line, '#fef3c7', (i * 0.37) % 1);
      }
      if (s !== 0) view.ball([src, 0, 0], 8, s > 0 ? COLORS.positive : COLORS.negative, { bias: 30 });
      if (s !== 0) view.label([src, 0, 0], 'k-strong', s > 0 ? '+' : '−', { dy: 5, fill: '#ffffff' });
    } else if (law === 'magnet') {
      const top = s >= 0 ? 1 : -1;
      view.box([src, 8, 0], [11, 16, 11], top > 0 ? COLORS.positive : COLORS.negative, { bias: 10 });
      view.box([src, -8, 0], [11, 16, 11], top > 0 ? COLORS.negative : COLORS.positive, { bias: 10 });
      view.label([src, 9, 6], 'k-strong', top > 0 ? 'U' : 'S', { dy: 4, fill: '#ffffff' });
      view.label([src, -9, 6], 'k-strong', top > 0 ? 'S' : 'U', { dy: 4, fill: '#ffffff' });
      const turns = 2 + 2 * Math.abs(s);
      for (let i = 0; i < turns; i += 1) for (const size of [38, 74]) {
        const a = (2 * Math.PI * (i + 0.25)) / turns;
        // field line of a small magnet, closed through the bar itself
        let line = Array.from({ length: 81 }, (_, k): Vec3 => { const t = 0.32 + (k * (Math.PI - 0.64)) / 80; const r = size * Math.sin(t) ** 2; return [src + r * Math.sin(t) * Math.cos(a), r * Math.cos(t) * 1.35 + 10 * Math.cos(t), r * Math.sin(t) * Math.sin(a)]; });
        line = [...line, line[0]];
        if (top < 0) line = line.reverse();
        if (s === 0) continue;
        view.line(line, COLORS.magnetic, 1.1, { opacity: 0.65, bias: -20 });
        cross(line);
        flowing(line, '#e0f2fe', (i * 0.37 + size * 0.01) % 1);
      }
    } else {
      const way = law === 'ampere' ? Math.sign(s) : -Math.sign(s); // +1 is counterclockwise from above
      const color = law === 'ampere' ? COLORS.magnetic : COLORS.electric;
      const spot = (cx: number, r: number, a: number): Vec3 => [cx + r * Math.cos(a), 0, -r * Math.sin(a)];
      const circle = (cx: number, r: number) => Array.from({ length: 49 }, (_, k) => spot(cx, r, (k * Math.PI) / 24));
      if (law === 'ampere') {
        view.cylinder([src, -62, 0], 3.4, 124, COLORS.wire, { bias: 0 });
        for (let i = 0; i < 6; i += 1) { const p = (((time * 14 * Math.sign(s) + i * 20) % 120) + 120) % 120; if (s !== 0) view.ball([src, -60 + p, 4], 3, '#fde047', { bias: 60 }); }
      } else {
        view.cylinder([src, 34, 0], 19, 15, COLORS.metal, { bias: 20 });
        view.cylinder([src, -49, 0], 19, 15, COLORS.metal, { bias: -20 });
        const grow = s === 0 ? 0.6 : 0.25 + 0.75 * ((time * 0.35) % 1);
        for (const [x, z] of [[0, 0], [11, 0], [-11, 0], [0, 11], [0, -11]]) view.arrow([src + x, s < 0 ? 30 : -32, z], [src + x, (s < 0 ? 30 : -32) + Math.sign(s || 1) * (10 + 52 * grow), z], COLORS.magnetic, 2 + 1.6 * grow, { bias: 10 });
      }
      if (s !== 0) for (const r of [26, 52]) {
        view.line(circle(src, r), color, 1.1, { opacity: 0.55, bias: -10 });
        for (let i = 0; i < 6; i += 1) view.ball(spot(src, r, way * time * (42 / r) + (i * Math.PI) / 3), 2, color, { bias: 20 });
      }
      view.line(circle(mid, R), COLORS.surface, 2.4, { bias: 5 });
      // the field along the loop: with it or against it
      if (s !== 0) for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6 + 0.26;
        const p = spot(mid, R, a);
        const [dx, dz] = [p[0] - src, p[2]];
        const far = dx * dx + dz * dz;
        const pull = ((dz * -Math.sin(a) + dx * -Math.cos(a) * -1) / far) * way * 42; // tangent (-sin a, -cos a) times the field (dz, -dx)
        const long = Math.max(-1.4, Math.min(1.4, pull)) * 15;
        if (pull > 0) out += 1; else back += 1;
        if (Math.abs(long) < 1.5) continue;
        view.arrow([p[0] + (long / 2) * Math.sin(a), 0, p[2] + (long / 2) * Math.cos(a)], [p[0] - (long / 2) * Math.sin(a), 0, p[2] - (long / 2) * Math.cos(a)], long > 0 ? COLORS.along : COLORS.against, 3, { bias: 50 });
      }
    }
    view.paint(kit.layer);

    const size = Math.abs(sum) * info.scale;
    const digits = size >= 100 ? 0 : 2;
    const top = niceMax(Math.max(Math.abs(total(law, 5, true)) * info.scale, 1));
    const { X, Y } = axes(kit, GRAPH, 5, top, info.x, info.y);
    kit.line(X(0), Y(0), X(5), Y(Math.abs(total(law, 5, inside)) * info.scale), info.electric ? COLORS.electric : COLORS.magnetic, 2);
    kit.circle(X(Math.abs(s)), Y(size), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, flux ? `keluar ${out}, masuk ${back}` : `searah ${out}, berlawanan ${back}`, 'k-muted', 'middle');

    const shown = `${formatNumber(sum * info.scale, digits)} ${info.unit}`.replace('-', '−');
    kit.text(12, 18, info.name, 'k-strong');
    kit.text(388, 18, `jumlah ${shown}`, 'k-strong', 'end', sum === 0 && law !== 'magnet' ? COLORS.warn : COLORS.good);
    kit.text(12, 34, law === 'magnet' ? `magnet berkekuatan ${Math.abs(s)}${s < 0 ? ', dibalik' : ''}` : info.source(formatNumber(s, 0).replace('-', '−')), 'k-text');
    kit.text(200, 272, s === 0 ? 'Tanpa sumber, tidak ada medan yang ditimbulkan' : law === 'magnet' ? 'Yang keluar selalu sama dengan yang masuk' : inside ? info.yes : info.no, 'k-strong', 'middle', s !== 0 && (inside || law === 'magnet') ? COLORS.good : COLORS.warn);
    kit.text(200, 288, flux ? 'Hijau: garis keluar. Jingga: garis masuk.' : 'Ungu: lintasan. Hijau: medan searah, jingga: berlawanan.', 'k-muted', 'middle');
    return {
      formulaHtml: `${info.formula} = <b>${shown}</b>`,
      items: [
        { label: flux ? 'Letak sumber' : 'Letak sumber terhadap lintasan', value: inside ? 'di dalam' : 'di luar', unit: '' },
        { label: info.y, value: formatNumber(sum * info.scale, digits).replace('-', '−'), unit: info.unit },
      ],
      note: law === 'faraday' ? `Luas daerah yang medannya berubah ${formatNumber(CORE_AREA * 1e4, 0)} cm² (contoh). Pertumbuhan medan B di gambar diulang-ulang. Tanda minus: arah medan listrik melawan perubahan itu.` : law === 'magnet' ? 'Garis medan memakai pola magnet kecil. Banyaknya garis hanya untuk membandingkan, bukan jumlah sebenarnya.' : law === 'gauss' ? 'Banyaknya garis dipilih sebanding dengan muatan. Muatannya dianggap diam di ruang hampa.' : 'Kawatnya dianggap sangat panjang dan arusnya tetap. Bila medan listrik ikut berubah, hukum ini perlu satu suku lagi (lihat tingkat Menengah).',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
