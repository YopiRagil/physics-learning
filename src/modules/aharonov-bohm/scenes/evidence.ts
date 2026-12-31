// Lanjut level: the shielded ring magnet of 1986, a small metal ring whose resistance oscillates, and the freedom to choose A.
import { lockedFlux, NIOBIUM_CRITICAL, RIPPLE, ringPeriod, swept } from '../../../core/physics/aharonov-bohm';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, graph, legend, num, part, runner, span, stage, texts } from './view';

interface Values {
  topic: 'toroid' | 'ring' | 'gauge';
  flux: number; // h/e, frozen in the ring magnet or enclosed by the two paths
  cold: 'cold' | 'warm';
  diameter: number; // nm
  field: number; // mT
  choice: number; // turns added by another choice of A
}

const ENDS = { toroid: 12, ring: 10, gauge: 8 };
const VIEWS = { toroid: { yaw: 0.72, pitch: 0.28 }, ring: { yaw: 0.3, pitch: 0.75 }, gauge: { yaw: 0.2, pitch: 0.8 } };
const turns = (x: number) => num(x);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, ...VIEWS.toroid };
  const { kit, view, svg } = stage(host, 'Magnet cincin berselubung superkonduktor, cincin logam kecil, dan dua jalan dengan potensial yang bisa dipilih', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.25, pitch: [0.15, 1.1] });
  let topic = 'toroid';

  /** Ring-shaped tube whose axis is along x (`upright`) or along y. */
  const tube = (big: number, small: number, color: string, upright: boolean) => {
    const [n, m] = [26, 8];
    const point = (a: number, b: number): Vec3 => { const r = big + small * Math.cos(b); const h = small * Math.sin(b); return upright ? [h, r * Math.cos(a), r * Math.sin(a)] : [r * Math.cos(a), h, r * Math.sin(a)]; };
    const base = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
    for (let i = 0; i < n; i += 1) for (let k = 0; k < m; k += 1) {
      const [a0, a1, b0, b1] = [i, i + 1, k, k + 1].map((v, j) => (2 * Math.PI * v) / (j < 2 ? n : m));
      const [a, b] = [(a0 + a1) / 2, (b0 + b1) / 2];
      const [c, s] = [Math.cos(b), Math.sin(b)];
      const normal: Vec3 = upright ? [s, c * Math.cos(a), c * Math.sin(a)] : [c * Math.cos(a), s, c * Math.sin(a)];
      const near = (normal[2] * Math.cos(camera.yaw) - normal[0] * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + normal[1] * Math.sin(camera.pitch);
      if (near < -0.15) continue;
      const light = 0.5 + 0.6 * clamp(0.5 * near + 0.5 * normal[1]);
      view.face([point(a0, b0), point(a1, b0), point(a1, b1), point(a0, b1)], `rgb(${base.map((q) => Math.min(255, Math.round(q * light))).join(',')})`);
    }
  };

  const toroid = (v: Values, time: number): Readout => {
    const cold = v.cold === 'cold';
    const total = cold ? lockedFlux(v.flux) : v.flux;
    const offset = part(total + 1e-9); // of one wavelength
    const [big, small, outer] = [36, 12, 62];
    tube(big, small, cold ? COLORS.shield : '#a16207', true);
    const gap = 44; // px, drawn wavelength
    for (let k = -3; k < 3; k += 1) {
      const x = -118 + ((k + 3) * gap + part(time * 0.4) * gap);
      if (x > 108) continue;
      const after = x > 10;
      const sheet = (at: number) => [[at, -outer, -outer], [at, outer, -outer], [at, outer, outer], [at, -outer, outer], [at, -outer, -outer]] as Vec3[];
      view.line(sheet(x), COLORS.two, 1.6, { opacity: 0.8 });
      const disc = (at: number) => span(0, 2 * Math.PI, 24).map((a) => [at, 22 * Math.cos(a), 22 * Math.sin(a)] as Vec3);
      const inner = after ? x - offset * gap : x;
      if (!after || inner > 10) { view.face(disc(inner), COLORS.one, { opacity: after ? 0.5 : 0.22 }); view.line(disc(inner), COLORS.one, 1.4, { opacity: 0.9 }); }
    }
    view.paint(kit.layer);
    kit.text(12, 50, 'gelombang datang dari kiri', 'k-muted');
    kit.text(126, 254, 'magnet cincin ada di tengah', 'k-muted', 'middle', COLORS.field);

    // interference picture: straight stripes, moved by the phase inside the hole
    const [px, py, w] = [284, 66, 100];
    const [mx, my] = [px + w / 2, py + w / 2];
    const step = 14;
    kit.rect(px, py, w, w, '#082f49');
    const bars = (low: number, high: number, left: (y: number) => number, right: (y: number) => number, move: number, color: string) => {
      let d = '';
      for (let k = -6; k <= 6; k += 1) {
        const y = my + (k + move) * step;
        const [y0, y1] = [Math.max(low, y - step / 4), Math.min(high, y + step / 4)];
        if (y1 <= y0) continue;
        const ys = span(y0, y1, 3);
        d += `${ys.map((q, i) => `${i ? 'L' : 'M'}${left(q).toFixed(1)} ${q.toFixed(1)}`).join('')}${[...ys].reverse().map((q) => `L${right(q).toFixed(1)} ${q.toFixed(1)}`).join('')}z`;
      }
      kit.path(d, 'none', 0, color);
    };
    bars(py, py + w, () => px, () => px + w, 0, '#7dd3fc');
    kit.circle(mx, my, 32, '#020617');
    kit.circle(mx, my, 19, '#451a03');
    const reach = (y: number) => Math.sqrt(Math.max(0, 19 ** 2 - (y - my) ** 2));
    bars(my - 19, my + 19, (y) => mx - reach(y), (y) => mx + reach(y), -offset, '#fdba74');
    kit.text(mx, py + w + 16, 'gambar pola', 'k-muted', 'middle');
    kit.text(mx, py + w + 34, 'biru: lewat luar', 'k-muted', 'middle', COLORS.two);
    kit.text(mx, py + w + 47, 'jingga: lewat lubang', 'k-muted', 'middle', COLORS.one);
    kit.text(mx, py + w + 60, 'hitam: bayangan cincin', 'k-muted', 'middle');

    const same = offset < 0.005 || offset > 0.995;
    const half = Math.abs(offset - 0.5) < 0.005;
    const status = same ? 'Garis di lubang segaris dengan garis di luar' : half ? 'Garis di lubang bergeser tepat setengah: beda fase π' : `Garis di lubang bergeser ${turns(offset)} jarak garis`;
    texts(kit, 'Magnet cincin yang terselubung', cold ? '5 K' : '300 K', cold ? 'Selubung niobium menjadi superkonduktor' : 'Selubung niobium masih logam biasa', status, 'Panjang gelombang dan jaraknya tidak berskala.', same ? COLORS.idle : COLORS.good, cold ? COLORS.two : COLORS.warn);
    return {
      formulaHtml: `beda fase = 2π × Φ/(h/e) = 2π × ${turns(total)} → sisa <b>${same ? '0' : half ? 'π' : `${turns(2 * offset)}π`}</b>`,
      items: [
        { label: 'Fluks magnetnya sendiri', value: turns(v.flux), unit: 'h/e' },
        { label: 'Tambahan arus superkonduktor', value: cold ? turns(total - v.flux) : 'tidak ada', unit: cold ? 'h/e' : '' },
        { label: 'Fluks seluruhnya', value: turns(total), unit: 'h/e' },
      ],
      note: `Niobium menjadi superkonduktor di bawah ${formatNumber(NIOBIUM_CRITICAL, 1)} K. Fluks yang dikurungnya selalu kelipatan h/2e, jadi beda fasenya hanya bisa 0 atau π. Arah geseran tergantung arah medan.`,
    };
  };

  const ring = (v: Values, time: number): Readout => {
    const radius = (v.diameter / 2) * 1e-9;
    const period = ringPeriod(radius) * 1000; // mT
    const now = v.field * clamp(time / (ENDS.ring - 1.5));
    const count = now / period;
    const r = 20 + (v.diameter - 400) * 0.045;
    tube(r, 5, '#fbbf24', false);
    for (const side of [-1, 1]) view.box([side * (r + 32), 0, 0], [60, 9, 10], '#fbbf24', { bias: side * 2 });
    const lines = 1 + Math.round((now / 50) * 6);
    if (now > 0.01) for (let k = 0; k < lines; k += 1) {
      const a = k * 2.4;
      const q = (r - 9) * Math.sqrt((k + 0.4) / 7);
      view.arrow([q * Math.cos(a), -34, q * Math.sin(a)], [q * Math.cos(a), 38, q * Math.sin(a)], COLORS.field, 2.4, { bias: 4 });
    }
    for (let k = 0; k < 3; k += 1) {
      const u = part(time * 0.25 + k / 3);
      const x = -96 + 192 * u;
      if (Math.abs(x) > r) view.ball([x, 7, 0], 3.2, COLORS.electron, { bias: 30 });
      else { const z = Math.sqrt(r * r - x * x); view.ball([x, 7, z], 3.2, COLORS.one, { bias: 30, opacity: 0.9 }); view.ball([x, 7, -z], 3.2, COLORS.two, { bias: 30, opacity: 0.9 }); }
    }
    view.label([0, 5, r], 'k-muted', `diameter ${v.diameter} nm`, { dy: 26, fill: '#fcd34d' });
    view.label([-70, 6, 0], 'k-muted', 'arus masuk', { dy: -12 });
    view.paint(kit.layer);
    const { X, Y, curve } = graph(kit, [0, v.field], [-1.15, 1.15], [[0, '0'], [v.field, formatNumber(v.field, 0)]], [[-1, '−1'], [0, '0'], [1, '1']], 'medan (mT)', 'hambatan (riak)');
    kit.line(X(0), Y(0), X(v.field), Y(0), '#64748b', 1, '3 3');
    const wave = (b: number) => Math.cos((2 * Math.PI * b) / period);
    const samples = Math.max(40, Math.ceil((v.field / period) * 24));
    kit.path(curve(span(0, v.field, samples).map((b) => [b, wave(b)] as [number, number])), '#475569', 1.2);
    if (now > 0) kit.path(curve(span(0, now, samples).map((b) => [b, wave(b)] as [number, number])), COLORS.mark, 2);
    kit.circle(X(now), Y(wave(now)), 4, '#ffffff', '#0f172a');
    legend(kit, 0, `1 = sekitar ${formatNumber(RIPPLE * 100, 1)}% dari`);
    legend(kit, 1, 'hambatan cincin');
    const waves = Math.floor(count + 1e-9);
    texts(kit, 'Cincin logam yang sangat kecil', `${formatNumber(now, 1)} mT`, `Satu gelombang tiap ${formatNumber(period, 2)} mT`, waves < 1 ? 'Belum genap satu gelombang' : `Sudah ${waves} gelombang: ${waves} kali h/e di dalam cincin`, 'Elektron bergerak acak, di sini hanya arah rata-ratanya.', waves < 1 ? COLORS.idle : COLORS.good, COLORS.field);
    return {
      formulaHtml: `ΔB = (h/e) / (π r²) = <b>${formatNumber(period, 2)} mT</b>`,
      items: [
        { label: 'Luas di dalam cincin', value: formatNumber(Math.PI * (radius * 1e6) ** 2, 3), unit: 'µm²' },
        { label: 'Fluks di dalam cincin', value: formatNumber(count), unit: 'h/e' },
        { label: `Gelombang sampai ${formatNumber(v.field, 0)} mT`, value: formatNumber(v.field / period, 1) },
      ],
      note: 'Harus sangat dingin agar elektron tidak kehilangan irama fasenya. Di cincin sungguhan medan juga mengenai kawatnya, jadi riaknya kurang rapi. Riak di sini dianggap mulai dari puncak.',
    };
  };

  const gauge = (v: Values, time: number): Readout => {
    const u = clamp(time / (ENDS.gauge - 1.5));
    // Another choice adds the gradient of this function (in turns); it depends only on the place.
    const extra = (x: number, z: number) => v.choice * (0.5 * ((x + 100) / 200) + 0.35 * Math.sin((Math.PI * (x + 100)) / 200) * (z / 46));
    const slope = (x: number, z: number): [number, number] => { const h = 0.5; return [(extra(x + h, z) - extra(x - h, z)) / (2 * h), (extra(x, z + h) - extra(x, z - h)) / (2 * h)]; };
    view.cylinder([0, -26, 0], 8, 52, COLORS.magnet, { bias: 6, top: '#ddd6fe' });
    if (v.flux) view.arrow([0, 28, 0], [0, 52, 0], '#ffffff', 3, { bias: 60 });
    for (const x of [-84, -56, -28, 0, 28, 56, 84]) for (const z of [-62, -31, 0, 31, 62]) {
      const r2 = x * x + z * z;
      if (r2 < 400) continue;
      const [gx, gz] = slope(x, z);
      const ax = (v.flux * z) / (2 * Math.PI * r2) - gx; // turns per px, in the direction of A
      const az = (-v.flux * x) / (2 * Math.PI * r2) - gz;
      const long = Math.hypot(ax, az) * 1600;
      if (long < 1.5) continue;
      const k = (1600 * Math.min(1, 24 / long)) / 2;
      view.arrow([x - ax * k, -24, z - az * k], [x + ax * k, -24, z + az * k], COLORS.potential, 2.2, { bias: -120, opacity: 0.75 });
    }
    const sums = ([1, -1] as const).map((side) => {
      const path = span(0, 1, 60).map((s) => { const a = Math.PI * (1 - s); return [100 * Math.cos(a), side * 46 * Math.sin(a)] as [number, number]; });
      const turn = swept(path);
      const at = u * 60;
      const i = Math.min(59, Math.floor(at));
      const mix = (a: number, b: number) => a + (b - a) * (at - i);
      const color = side === 1 ? COLORS.one : COLORS.two;
      view.line(path.map(([x, z]) => [x, 0, z] as Vec3), color, 2, { bias: 5 * side });
      view.ball([mix(path[i][0], path[i + 1][0]), 0, mix(path[i][1], path[i + 1][1])], 5, color, { bias: 30 });
      return path.map(([x, z], n) => -(v.flux * turn[n]) / (2 * Math.PI) + extra(x, z) - extra(-100, 0));
    });
    view.label([-104, 0, 0], 'k-muted', 'berangkat', { dy: -10 });
    view.label([104, 0, 0], 'k-muted', 'bertemu', { dy: -10 });
    if (v.flux || v.choice) view.label([0, -24, 76], 'k-muted', 'panah hijau: potensial A', { dy: 12, fill: COLORS.potential });
    view.paint(kit.layer);
    const high = Math.max(0.5, Math.ceil(2 * Math.max(...sums.flat().map(Math.abs))) / 2);
    const { X, Y, curve } = graph(kit, [0, 100], [-high, high], [[0, '0'], [100, '100']], [[-high, num(-high, 1)], [0, '0'], [high, num(high, 1)]], 'perjalanan (%)', 'fase (putaran)');
    kit.line(X(0), Y(0), X(100), Y(0), '#64748b', 1, '3 3');
    const at = Math.round(u * 60);
    sums.forEach((list, k) => {
      const color = k ? COLORS.two : COLORS.one;
      kit.path(curve(list.map((s, i) => [(100 * i) / 60, s] as [number, number])), '#475569', 1.1);
      if (at) kit.path(curve(list.slice(0, at + 1).map((s, i) => [(100 * i) / 60, s] as [number, number])), color, 2.2);
      kit.circle(X((100 * at) / 60), Y(list[at]), 3.5, color, '#0f172a');
    });
    const [one, two] = sums.map((list) => list[60]);
    legend(kit, 0, 'garis: tiap jalan');
    legend(kit, 1, `beda akhir ${num(two - one)}`, COLORS.mark);
    texts(kit, 'Memilih potensial yang lain', `Φ = ${num(v.flux)} h/e`, v.choice ? `Pilihan lain: ditambah ${num(v.choice, 1)}` : 'Pilihan baku: A melingkar', u < 1 ? 'Fase tiap jalan bergantung pada pilihan A' : `Saat bertemu, bedanya tetap ${num(two - one)} putaran`, 'Medan magnet di luar silinder tetap nol untuk semua pilihan.', u < 1 ? COLORS.idle : COLORS.good, COLORS.field);
    return {
      formulaHtml: `beda = ${num(two)} − (${num(one)}) = <b>${num(two - one)} putaran</b>`,
      items: [
        { label: 'Fase jalan jingga', value: num(one), unit: 'putaran' },
        { label: 'Fase jalan biru', value: num(two), unit: 'putaran' },
        { label: 'Beda fase', value: num(two - one), unit: 'putaran' },
      ],
      note: 'Pilihan lain berarti A diganti A + ∇χ. Kedua jalan mulai dan berakhir di tempat yang sama, jadi tambahannya sama besar dan saling menghapus.',
    };
  };

  const draw = (v: Values, time: number): Readout => {
    kit.clear();
    if (topic !== v.topic) { topic = v.topic; Object.assign(camera, VIEWS[v.topic]); }
    return v.topic === 'toroid' ? toroid(v, time) : v.topic === 'ring' ? ring(v, time) : gauge(v, time);
  };
  const { scene, redraw } = runner<Values>({ topic: 'toroid', flux: 0.7, cold: 'cold', diameter: 825, field: 40, choice: 1 }, (v) => ENDS[v.topic], (v) => ENDS[v.topic], draw, () => { orbit.reset(); Object.assign(camera, VIEWS[topic as Values['topic']]); }, kit.destroy);
  return scene;
}
