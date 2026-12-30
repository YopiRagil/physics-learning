// Dasar level: electron pairs cross a thin insulator without a voltage up to a critical current; the limit against thickness.
import { criticalCurrent, EXAMPLE, meanVoltage } from '../../../core/physics/josephson';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, END, graph, legend, marker, pair, stage, texts, timed } from './view';

interface Values {
  topic: 'current' | 'thickness';
  bridge: 'thin' | 'metal' | 'thick';
  current: number; // µA
  thickness: number; // nm
}

const EDGE = 104; // px, outer end of the blocks
const TOP = 150; // µA, right end of the current axis
const RISE = 5; // s, the current climbs to its set value
const micro = (amps: number) => { const u = amps * 1e6; return u < 0.001 ? 'kurang dari 0,001' : formatNumber(u, u < 1 ? 2 : u < 20 ? 1 : 0); };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 152, scale: 1, yaw: 0.35, pitch: 0.45 };
  const { kit, view, svg } = stage(host, 'Dua balok superkonduktor yang dipisahkan lapisan tipis, dengan pasangan elektron yang menyeberang', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.2, 0.9] });

  const blocks = (half: number, fill: string, gapText: string) => {
    const size = EDGE - half;
    for (const [side, color] of [[-1, COLORS.left], [1, COLORS.right]] as const) view.box([side * (half + size / 2), 0, 0], [size, 18, 60], color, { bias: -120 });
    view.box([0, 0, 0], [2 * half, 18, 60], fill, { bias: -110 });
    view.label([10, -9, 30], 'k-muted', gapText, { dy: 26 });
    view.label([-EDGE + 34, -9, 30], 'k-muted', 'superkonduktor', { dy: 30, dx: -6 });
  };

  const current = (v: Values, time: number): Readout => {
    const thin = v.bridge === 'thin';
    const metal = v.bridge === 'metal';
    const climb = clamp(time / RISE);
    const wanted = v.current * climb; // µA
    const limit = metal ? 0 : thin ? criticalCurrent(1) * 1e6 : criticalCurrent(5) * 1e6;
    const volts = v.bridge === 'thick' ? 0 : meanVoltage(wanted * 1e-6, limit * 1e-6) * 1e6; // µV
    const loose = volts / EXAMPLE.resistance; // µA carried by single electrons
    const paired = v.bridge === 'thick' ? 0 : wanted - loose;
    // distance run so far, with the current climbing during the first seconds
    const run = 0.62 * (time < RISE ? (v.current * time * time) / (2 * RISE) : v.current * (time - RISE / 2));
    const share = wanted > 0 ? loose / wanted : 0;
    blocks(9, metal ? '#b45309' : COLORS.barrier, metal ? 'kawat biasa' : thin ? 'isolator 1 nm' : 'isolator 5 nm');
    const place = (k: number, amount: number) => ((((k / 7 + (run * amount) / 210) % 1) + 1) % 1) * 2 * EDGE - EDGE;
    if (v.bridge === 'thick') {
      for (let k = 0; k < 4; k += 1) for (const side of [-1, 1]) pair(view, [side * (24 + 21 * k + 3 * Math.sin(3 * time + k)), 15, side * 8 - 6], 40);
    } else {
      if (!metal) for (let k = 0; k < 7; k += 1) { const x = place(k, 1 - share); pair(view, [x, 15, -14], 40, Math.abs(x) < 10 ? 0.55 : 1); }
      if (loose > 0.5) for (let k = 0; k < 7; k += 1) view.ball([place(k + 0.5, share), 14, 16], 3.4, COLORS.single, { bias: 60 });
    }
    view.arrow([-46, 40, 0], [46, 40, 0], paired + loose > 0 ? COLORS.idle : '#475569', 3, { bias: 200 });
    view.label([0, 40, 0], 'k-text', v.bridge === 'thick' ? 'arus 0' : `arus ${formatNumber(wanted, 0)} µA`, { dy: -9 });
    view.paint(kit.layer);
    kit.text(12, 252, metal ? 'merah: elektron tunggal' : 'biru: pasangan, merah: elektron tunggal', 'k-muted');

    const { X, Y, curve } = graph(kit, [0, TOP], [0, 300], [[0, '0'], [75, '75'], [TOP, '150']], [[0, '0'], [150, '150'], [300, '300']], 'arus (µA)', 'tegangan (µV)');
    kit.path(curve([[0, 0], [TOP, 300]]), metal ? COLORS.single : '#475569', metal ? 2.4 : 1.2);
    if (v.bridge !== 'thick') {
      if (thin) kit.path(curve(Array.from({ length: 61 }, (_, i) => { const x = i <= 10 ? i * 10 : 100 + i - 10; return [x, meanVoltage(x * 1e-6, 1e-4) * 1e6] as [number, number]; })), COLORS.left, 2.4);
      marker(kit, X(wanted), Y(volts));
      legend(kit, 0, thin ? 'biru: sambungan' : 'garis lurus: V = I R');
      if (thin) legend(kit, 1, 'abu-abu: kawat 2 Ω');
    } else legend(kit, 0, 'abu-abu: kawat 2 Ω');

    const status = v.bridge === 'thick' ? 'Terlalu tebal: pasangan tidak bisa menyeberang'
      : wanted < 0.5 ? 'Belum ada arus'
        : metal ? 'Kawat biasa: ada arus, pasti ada tegangan'
          : volts > 0 ? 'Melewati batas: tegangan muncul' : 'Arus lewat isolator, tegangannya nol';
    texts(kit, 'Menaikkan arus', v.bridge === 'thick' ? 'tidak ada arus' : `V = ${formatNumber(volts, 0)} µV`, metal ? 'dua superkonduktor, kawat 2 Ω di tengah' : thin ? 'batas arus sambungan ini 100 µA' : 'arus yang bisa lewat praktis nol', status, 'Tebal lapisan dilebihkan. Laju bola hanya menandai arusnya.', v.bridge === 'thin' && volts === 0 && wanted >= 0.5 ? COLORS.good : wanted < 0.5 ? COLORS.idle : COLORS.warn);
    return {
      formulaHtml: metal ? `V = I R = ${formatNumber(wanted, 0)} µA × 2 Ω = <b>${formatNumber(volts, 0)} µV</b>` : thin ? (volts > 0 ? `V = R √(I² − I<sub>c</sub>²) = <b>${formatNumber(volts, 0)} µV</b>` : 'I ≤ I<sub>c</sub>, jadi <b>V = 0</b>') : 'lapisan 5 nm: <b>I = 0</b>',
      items: v.bridge === 'thick' ? [{ label: 'Arus', value: '0', unit: 'µA' }] : [
        { label: 'Dibawa pasangan', value: formatNumber(paired, 0), unit: 'µA' },
        { label: 'Dibawa elektron tunggal', value: formatNumber(loose, 0), unit: 'µA' },
        { label: 'Panas yang timbul', value: formatNumber(wanted * volts * 1e-3, 1), unit: 'nW' },
      ],
      note: 'Sambungan contoh: batas 100 µA pada tebal 1 nm, dengan hambatan 2 Ω di sampingnya. Saat diputar, arus naik dari 0 ke nilai yang dipilih dalam 5 detik. Di atas batas, pembagian arus adalah rata-rata.',
    };
  };

  const thickness = (v: Values, time: number): Readout => {
    const d = v.thickness;
    const limit = criticalCurrent(d);
    const half = 20 * d; // px, the gap is drawn 40 px per nm
    blocks(half, COLORS.barrier, `isolator ${formatNumber(d, 2)} nm`);
    // tails: far gentler than the real fall, so both stay visible
    const tail = (side: -1 | 1): Vec3[] => Array.from({ length: 45 }, (_, i): Vec3 => {
      const x = -EDGE + (2 * EDGE * i) / 44;
      const inside = side < 0 ? x + half : half - x;
      const height = 26 * Math.exp(-Math.max(0, inside) / 13);
      return [x, 12 + height * (0.9 + 0.1 * Math.sin(3 * time + (side < 0 ? 0 : 0.7))), 0];
    });
    for (const [side, color] of [[-1, COLORS.left], [1, COLORS.right]] as const) {
      const line = tail(side);
      view.face([...line, [EDGE, 10, 0], [-EDGE, 10, 0]], color, { bias: 80, opacity: 0.28, stroke: 'none' });
      view.line(line, color, 2.4, { bias: 90 });
    }
    view.paint(kit.layer);
    kit.text(12, 252, 'garis biru: gelombang kiri, hijau: kanan', 'k-muted');

    const log = (amps: number) => Math.log10(amps * 1e6);
    const { X, Y, curve } = graph(kit, [1, 1.6], [-1, 3], [[1, '1'], [1.3, '1,3'], [1.6, '1,6']], [[-1, '0,1'], [0, '1'], [1, '10'], [2, '100'], [3, '1.000']], 'tebal (nm)', 'batas arus (µA)');
    kit.path(curve([[1, log(criticalCurrent(1))], [1.6, log(criticalCurrent(1.6))]]), COLORS.left, 2.4);
    if (v.current >= 0.1) kit.line(X(1), Y(Math.log10(v.current)), X(1.6), Y(Math.log10(v.current)), COLORS.warn, 1.2, '4 3');
    marker(kit, X(d), Y(log(limit)));
    legend(kit, 0, 'tiap angka 10 kali');
    if (v.current > 0) legend(kit, 1, 'jingga: arus dipilih', '#fdba74');

    const fits = v.current * 1e-6 <= limit * (1 + 1e-9);
    const volts = meanVoltage(v.current * 1e-6, limit) * 1e6;
    texts(kit, 'Menebalkan lapisan', `batas ${micro(limit)} µA`, `arus yang dialirkan ${v.current} µA`, v.current === 0 ? 'Belum ada arus yang dialirkan' : fits ? 'Masih di bawah batas: tegangannya nol' : 'Lapisan terlalu tebal untuk arus ini: ada tegangan', 'Ekor gelombang digambar jauh lebih landai dari sebenarnya.', v.current === 0 ? COLORS.idle : fits ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `I<sub>c</sub> = 100 µA × e<sup>−2κ(d − 1 nm)</sup> = <b>${micro(limit)} µA</b>`,
      items: [
        { label: 'Batas arus', value: micro(limit), unit: 'µA' },
        { label: 'Dibanding tebal 1 nm', value: `1 : ${formatNumber(EXAMPLE.critical / limit, EXAMPLE.critical / limit < 10 ? 1 : 0)}` },
        { label: 'Tegangan pada arus ini', value: formatNumber(volts, 0), unit: 'µV' },
      ],
      note: 'Perkiraan dengan dinding energi contoh 1 eV, jadi κ = 5,12 per nm. Lapisan sungguhan tidak rata, sehingga angkanya berbeda dari satu sambungan ke sambungan lain. Hambatan di sampingnya dianggap tetap 2 Ω.',
    };
  };

  const { scene, draw } = timed<Values>(kit, { topic: 'current', bridge: 'thin', current: 60, thickness: 1.2 }, (v, t) => (v.topic === 'current' ? current(v, t) : thickness(v, t)), () => END, orbit);
  return scene;
}
