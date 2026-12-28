// Menengah level: the tunnelling current of an STM against the gap, the height control that keeps it constant, and a tip at a fixed height.
import { current, decay, followSurface, LINE, lineHeight, SPACING, type Track, WANTED_GAP } from '../../../core/physics/atom-microscope';
import { ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { amps, clamp, COLORS, curve, frame, GRAPH, needle, num, runner, span, stage } from './view';

interface Values {
  topic: 'gap' | 'follow' | 'level';
  gap: number; // nm
  work: number; // eV
  voltage: number; // V
  gain: number;
  speed: number; // nm/s
  height: number; // nm
  bump: number; // nm
}

const NM = 1e-9;
const PM = 1e-12;
const SMALLEST = 1e-12; // A, example limit of the amplifier
const LINE_TIME = 8; // s on screen for one line
const HOLD = 2;
const GOOD = 10 * PM; // error that still counts as a sharp line

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.28, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Jarum STM di atas permukaan logam, arus terowongan, dan gerak naik turun jarum', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.12, 0.5] });

  const gap = (v: Values, t: number): Readout => {
    const scale = 105; // px per nm
    const radius = 13;
    const floor = -39;
    const amount = current(v.voltage, v.gap * NM, v.work);
    const factor = Math.exp(-2 * decay(v.work) * 0.1 * NM);
    const rate = amount / ELEMENTARY_CHARGE; // electrons per second
    const bundle = 10 ** Math.floor(Math.log10(rate) + 1e-9);
    const speed = rate / bundle; // drawn balls per second, 1 to 10
    view.box([0, floor - 2 * radius - 5, 0], [178, 10, 82], COLORS.slab, { bias: -400 });
    for (let i = -3; i <= 3; i += 1) for (let j = -1; j <= 1; j += 1) view.ball([i * 2 * radius, floor - radius, j * 2 * radius], radius, COLORS.atom);
    const apex = floor + v.gap * scale;
    needle(view, camera, [0, apex + radius, 0], radius, 56, 38, COLORS.tip, -4);
    view.ball([0, apex + radius, 0], radius, COLORS.extra, { bias: 20 });
    const trip = 0.5;
    for (let n = Math.max(0, Math.ceil((t - trip) * speed)); n <= t * speed; n += 1) {
      const u = (t - n / speed) / trip;
      view.ball([4 * Math.sin(n * 2.4), apex - 2 - u * (apex - floor - 2), 4 * Math.cos(n * 2.4)], 3, COLORS.electron, { bias: 60 });
    }
    view.line([[34, floor, 0], [34, apex, 0]], COLORS.mark, 1.5, { bias: 80 });
    view.label([34, (floor + apex) / 2, 0], 'k-strong', `d = ${formatNumber(v.gap, 2)} nm`, { dx: 6, dy: 4, anchor: 'start', fill: COLORS.mark });
    view.paint(kit.layer);

    const range: [number, number] = [-17, -4];
    const { X, Y } = frame(kit, [0.3, 1], range, ['jarak d (nm)', 'arus'], [[0.3, '0,3'], [0.65, '0,65'], [1, '1']], [[-15, '1 fA'], [-12, '1 pA'], [-9, '1 nA'], [-6, '1 µA']]);
    kit.path(curve(span(0.3, 1, 2).map((d) => [X(d), Y(Math.log10(current(v.voltage, d * NM, v.work)))])), COLORS.electron, 2.2);
    kit.line(GRAPH.x, Y(Math.log10(SMALLEST)), GRAPH.x + GRAPH.width, Y(Math.log10(SMALLEST)), COLORS.warn, 1, '4 3');
    kit.circle(X(v.gap), Y(Math.log10(amount)), 4.5, COLORS.mark);
    kit.text(332, 240, 'tiap garis skala: 1.000 kali', 'k-muted', 'middle');

    const [value, unit] = amps(amount);
    const weak = amount < SMALLEST;
    kit.text(12, 18, 'Arus dan jarak', 'k-strong');
    kit.text(388, 18, `I = ${value} ${unit}`, 'k-strong', 'end', COLORS.electron);
    kit.text(12, 34, `satu bola biru = ${bundle < 1e4 ? formatNumber(bundle, 0) : formatSci(bundle, 0).replace('1 × ', '')} elektron`, 'k-text');
    kit.text(200, 272, weak ? 'Arus di bawah 1 pA: terlalu kecil untuk alat contoh ini' : `Tambah 0,1 nm, arus tinggal ${formatNumber(factor * 100, 1)}%`, 'k-strong', 'middle', weak ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Elektron menembus celah. Jarum tidak menyentuh permukaan.', 'k-muted', 'middle');
    return {
      formulaHtml: `I = G₀ V e<sup>−2κd</sup> = <b>${value} ${unit}</b>`,
      items: [
        { label: 'κ', value: formatNumber(decay(v.work) * NM, 2), unit: 'nm⁻¹' },
        { label: 'Arus berubah tiap 0,1 nm', value: formatNumber(1 / factor, 1), unit: 'kali' },
        { label: 'Elektron per detik', value: rate < 1e4 ? formatNumber(rate, 0) : formatSci(rate, 1) },
      ],
      note: 'G₀ = 2e²/h = 77,5 µS dipakai sebagai contoh faktor depan. Nilai arus hanya perkiraan orde; perbandingannya yang penting.',
    };
  };

  /** Three rows of atoms along the line; the right half is lifted by `step` px. Returns the mapping from metres to px. */
  const ground = (step: number, scale: number) => {
    const radius = (SPACING / 2) * scale;
    const floor = -46;
    view.box([0, floor - 2 * radius - 5, 0], [176, 10, 66], COLORS.slab, { bias: -400 });
    if (step > 1) view.box([44, floor - 2 * radius + step / 2, 0], [88, step, 60], COLORS.under, { bias: -200 });
    for (let i = 0; i <= 8; i += 1) for (let j = -1; j <= 1; j += 1) {
      const x = (i * SPACING - LINE.length / 2) * scale;
      const lift = i > 4 ? step : i === 4 ? step / 2 : 0;
      view.ball([x, floor - radius + lift, j * 2 * radius], radius, i > 4 && step > 1 ? COLORS.extra : COLORS.atom);
    }
    return (x: number, y: number): Vec3 => [(x - LINE.length / 2) * scale, floor + (y - LINE.ripple) * scale, 0];
  };

  let key = '';
  let track: Track = followSurface(0.5, 100 * NM);
  const follow = (v: Values, t: number): Readout => {
    if (key !== `${v.gain} ${v.speed}`) { key = `${v.gain} ${v.speed}`; track = followSurface(v.gain, v.speed * NM); }
    const real = LINE.length / (v.speed * NM); // s
    const progress = clamp((t % (LINE_TIME + HOLD)) / LINE_TIME);
    const last = track.x.length - 1;
    const at = Math.min(last, Math.round(progress * Math.round(real / LINE.sample)));
    const crashed = track.crash >= 0 && at === last;
    const scale = 84 / NM;
    const point = ground(LINE.step * scale, scale);
    const place = (i: number) => point(track.x[i], Math.max(lineHeight(track.x[i]), track.z[i]));
    view.line(track.x.slice(0, at + 1).map((_, i) => place(i)), COLORS.mark, 1.8, { bias: 60 });
    view.line(span(0, LINE.length, 60).map((x) => point(x, lineHeight(x) + WANTED_GAP)), COLORS.ideal, 1.2, { dash: '4 3', bias: 50 });
    needle(view, camera, place(at), 9, 56, 24, COLORS.tip, 40);
    view.paint(kit.layer);

    const start = lineHeight(0) + WANTED_GAP;
    const ideal = span(0, LINE.length, 60).map((x): [number, number] => [x / NM, (lineHeight(x) + WANTED_GAP - start) / NM]);
    const made = track.x.map((x, i): [number, number] => [x / NM, (track.z[i] - start) / NM]);
    const low = Math.min(-0.1, Math.floor(Math.min(...made.map((p) => p[1])) * 10) / 10);
    const high = Math.max(0.3, Math.ceil(Math.max(...made.map((p) => p[1])) * 10) / 10);
    const { X, Y } = frame(kit, [0, 2], [low, high], ['posisi (nm)', 'tinggi jarum (nm)'], [[0, '0'], [1, '1'], [2, '2']], [[low, num(low, 1)], [0, '0'], [high, num(high, 1)]]);
    kit.path(curve(ideal.map(([x, y]) => [X(x), Y(y)])), COLORS.ideal, 1.4);
    kit.path(curve(made.slice(0, at + 1).map(([x, y]) => [X(x), Y(y)])), COLORS.mark, 1.8);
    kit.text(332, 240, 'abu-abu: tinggi benar', 'k-muted', 'middle');

    const strongest = Math.max(...track.gap.map((d) => Math.exp(-2 * decay(LINE.work) * (d - WANTED_GAP))));
    const now = Math.exp(-2 * decay(LINE.work) * (track.gap[at] - WANTED_GAP)) * LINE.wanted;
    const [value, unit] = amps(now);
    const sharp = track.error <= GOOD && track.crash < 0;
    const verdict = track.crash >= 0 ? 'Penguatan terlalu besar: ayunan membesar, jarum menabrak'
      : v.gain > 1 ? 'Penguatan terlalu besar: ayunan jarum makin membesar'
        : sharp ? 'Jarum mengikuti permukaan: gambar tajam'
          : v.gain <= 0.25 ? 'Penguatan kecil: jarum terlambat, gambar kabur'
            : v.gain >= 0.96 ? 'Jarum berayun-ayun: gambar bergerigi' : 'Jarum tertinggal di undakan: pindai lebih pelan';
    kit.text(12, 18, 'Arus dijaga tetap', 'k-strong');
    kit.text(388, 18, crashed ? 'menabrak' : `I = ${value} ${unit}`, 'k-strong', 'end', crashed ? COLORS.bad : COLORS.electron);
    kit.text(12, 34, `arus tujuan 100 pA, jarak tujuan ${formatNumber(WANTED_GAP / NM, 2)} nm`, 'k-text');
    kit.text(200, 272, verdict, 'k-strong', 'middle', sharp ? COLORS.good : track.crash >= 0 ? COLORS.bad : COLORS.warn);
    kit.text(200, 288, `Satu baris sebenarnya ${formatNumber(real * 1000, 1)} ms, di sini diperlambat ${formatNumber(LINE_TIME / real, 0)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `z<sub>baru</sub> = z + g (d<sub>tujuan</sub> − d<sub>terbaca</sub>), g = <b>${formatNumber(v.gain, 2)}</b>`,
      items: [
        { label: 'Kesalahan tinggi rata-rata (rms)', value: formatNumber(track.error / PM, 1), unit: 'pm' },
        { label: 'Arus tertinggi', value: track.crash >= 0 ? 'jarum menabrak' : formatNumber(strongest, 1), unit: track.crash >= 0 ? undefined : 'kali arus tujuan' },
        { label: 'Koreksi per baris', value: formatNumber(real / LINE.sample, 0), unit: 'kali' },
      ],
      note: 'Contoh: φ = 4,5 eV, V = 0,1 V, koreksi tiap 0,1 ms, pembacaan terlambat satu langkah, derau ±5 pm. Gambar dianggap tajam bila kesalahannya paling besar 10 pm.',
    };
  };

  const level = (v: Values, t: number): Readout => {
    const scale = 84 / NM;
    const z = v.height * NM + LINE.ripple; // measured from the tops of the flat atoms
    const line = span(0, LINE.length, 200);
    const gaps = line.map((x) => z - lineHeight(x, v.bump * NM));
    const hit = gaps.findIndex((d) => d <= 1e-13);
    const stop = hit < 0 ? line.length - 1 : hit;
    const at = Math.min(stop, Math.round(clamp((t % (LINE_TIME + HOLD)) / LINE_TIME) * (line.length - 1)));
    const crashed = hit >= 0 && at === stop;
    const point = ground(v.bump * NM * scale, scale);
    view.line([point(0, z), point(LINE.length, z)], COLORS.ideal, 1.2, { dash: '4 3', bias: 50 });
    needle(view, camera, point(line[at], z), 9, 50, 22, COLORS.tip, 40);
    view.paint(kit.layer);

    const flow = gaps.slice(0, stop + 1).map((d) => current(LINE.voltage, Math.max(0, d), LINE.work));
    const [top, bottom] = [Math.max(...flow), Math.min(...flow)];
    const [topText, topUnit] = amps(top);
    const { X, Y } = frame(kit, [0, 2], [0, top], ['posisi (nm)', 'arus'], [[0, '0'], [1, '1'], [2, '2']], [[0, '0']]);
    kit.text(388, 55, `puncak ${topText} ${topUnit}`, 'k-muted', 'end');
    kit.path(curve(flow.slice(0, at + 1).map((i, n) => [X(line[n] / NM), Y(i)])), COLORS.electron, 2);
    kit.circle(X(line[at] / NM), Y(flow[at]), 3.5, COLORS.mark);

    const [value, unit] = amps(flow[at]);
    const ratio = top / bottom;
    const weak = top < SMALLEST;
    const verdict = hit >= 0 ? 'Undakan setinggi celah atau lebih: jarum menabrak'
      : weak ? 'Arus di bawah 1 pA: jarum terlalu jauh'
        : v.bump >= 0.05 ? 'Arus di undakan lebih besar, atom di bawahnya tersamar' : 'Permukaan rata: arus naik turun mengikuti atom';
    kit.text(12, 18, 'Tinggi jarum dijaga tetap', 'k-strong');
    kit.text(388, 18, crashed ? 'menabrak' : `I = ${value} ${unit}`, 'k-strong', 'end', crashed ? COLORS.bad : COLORS.electron);
    kit.text(12, 34, `celah ${formatNumber(v.height, 2)} nm, undakan ${formatNumber(v.bump, 2)} nm`, 'k-text');
    kit.text(200, 272, verdict, 'k-strong', 'middle', hit >= 0 ? COLORS.bad : weak || v.bump >= 0.05 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jarum tidak naik turun, jadi pindainya bisa cepat. Gambar diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `I<sub>max</sub> / I<sub>min</sub> = e<sup>2κ Δd</sup>${hit >= 0 ? '' : ` = <b>${ratio >= 1e4 ? formatSci(ratio, 1) : formatNumber(ratio, ratio < 100 ? 2 : 0)}</b>`}`,
      items: [
        { label: 'Arus terkecil', value: amps(bottom)[0], unit: amps(bottom)[1] },
        { label: 'Arus terbesar', value: hit >= 0 ? 'jarum menabrak' : topText, unit: hit >= 0 ? undefined : topUnit },
        { label: 'Celah tersempit', value: hit >= 0 ? 0 : formatNumber(Math.min(...gaps) / NM, 2), unit: 'nm' },
      ],
      note: 'Celah dihitung dari puncak atom lapisan bawah. Contoh: φ = 4,5 eV, V = 0,1 V, tinggi gelombang atom 20 pm.',
    };
  };

  const run = runner<Values>(
    { topic: 'gap', gap: 0.5, work: 4.5, voltage: 0.1, gain: 0.5, speed: 100, height: 0.5, bump: 0 },
    (v) => (v.topic === 'gap' ? 1.3 : LINE_TIME),
    (v, t) => { kit.clear(); return v.topic === 'gap' ? gap(v, t) : v.topic === 'follow' ? follow(v, t) : level(v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
