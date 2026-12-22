// Lanjut level: modal dispersion. The straight ray arrives first and the most slanted guided ray last, so a short pulse leaves
// the fibre spread out. Pulse heights and the zig-zag are schematic, the time axis is to scale. Played, two pulses run through the fibre as rays
// of different slopes and the two graphs fill as the rays enter and leave. The delay between the rays is drawn far larger than it is
// compared with the travel time (LEAD); in a real fibre it is a percent or so.
import { formatFixed } from '../../../core/format';
import { acceptanceAngle, maxBitRate, modalSpread, numericalAperture, travelTime } from '../../../core/physics/fiber';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createFiberKit, sig } from './view';

interface Values {
  cladding: string;
  length: number;
}

const CORE_INDEX = 1.48;
/** Time axis lengths, ns; the smallest one that holds three spreads is used. */
const SPANS = [2.5, 10, 25, 100, 250, 1000, 2500];
const X0 = 24;
const X1 = 376;
const IN_BASE = 178;
const OUT_BASE = 254;
/** Rays per pulse, from straight to most slanted. */
const RAYS = 7;
/** Travel time of the straight ray in the picture and end of the run, in units of the spread. */
const LEAD = 2.5;
const RUN_END = 3.2;
const RUN = 9; // s
const PULSES = [0, 1]; // sent 2 spreads apart

/** Height of a ray after the fraction s of the fibre: `bounces` reflections between the two walls. */
function rayHeight(s: number, bounces: number): number {
  return 68 - (28 / Math.PI) * Math.asin(Math.sin(Math.PI * bounces * s));
}

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createFiberKit(host, 'Pulsa cahaya pendek masuk ke serat dan keluar melebar karena sinar miring tiba lebih lambat');
  let values: Values = { cladding: '1.46', length: 1 };
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const draw = (): Readout => {
    const cladding = Number(values.cladding);
    const metres = values.length * 1000;
    const travel = travelTime(CORE_INDEX, metres);
    const spread = modalSpread(CORE_INDEX, cladding, metres);
    const spreadNs = spread * 1e9;
    const rate = maxBitRate(spread) / 1e6;
    const aperture = numericalAperture(CORE_INDEX, cladding);
    const acceptance = acceptanceAngle(CORE_INDEX, cladding);
    const span = SPANS.find((s) => s >= 3 * spreadNs) ?? SPANS[SPANS.length - 1];
    const width = (spreadNs / span) * (X1 - X0);
    // moment of the picture in spreads after the first arrival
    const now = time === null ? RUN_END : Math.min(RUN_END, -LEAD + (time / RUN) * (LEAD + RUN_END));

    kit.clear();
    kit.text(200, 18, `pelebaran Δt = ${sig(spreadNs)} ns setelah ${sig(values.length)} km`, 'k-strong', 'middle');
    kit.text(200, 35, `laju bit maksimum kira-kira ${sig(rate)} Mbit/s`, 'k-text', 'middle');

    // Schematic side view: the straight ray and the most slanted guided ray.
    kit.rect(X0, 46, X1 - X0, 44, COLORS.cladding, COLORS.edge, 0);
    kit.rect(X0, 54, X1 - X0, 28, COLORS.core, COLORS.boundary, 0);
    let zigzag = `M ${X0} 68`;
    const quarter = (X1 - X0) / 16;
    for (let i = 0; i < 8; i++) zigzag += ` L ${X0 + quarter * (2 * i + 1)} ${i % 2 ? 82 : 54}`;
    kit.styled(`${zigzag} L ${X1} 68`, 'fo-ray', COLORS.slanted);
    kit.styled(`M ${X0} 68 L ${X1} 68`, 'fo-ray', COLORS.straight);
    if (time !== null) {
      for (const pulse of PULSES) {
        for (let ray = 0; ray < RAYS; ray += 1) {
          const delay = ray / (RAYS - 1);
          const s = (now - 2 * pulse + LEAD) / (LEAD + delay);
          if (s < 0 || s > 1) continue;
          kit.circle(X0 + s * (X1 - X0), rayHeight(s, 8 * delay), 3.2, ray === 0 ? COLORS.straight : ray === RAYS - 1 ? COLORS.slanted : COLORS.ray, '#0f172a');
        }
      }
    }
    kit.line(X0, 102, X0 + 16, 102, COLORS.straight, 3);
    kit.text(X0 + 21, 106, 'sinar lurus: tiba pertama', 'k-muted');
    kit.line(206, 102, 222, 102, COLORS.slanted, 3);
    kit.text(227, 106, 'sinar termiring: tiba terakhir', 'k-muted');

    // Two bits sent one after the other, 2 Δt apart, on one shared time scale.
    kit.text(X0, 128, 'masuk: dua pulsa pendek berjarak 2Δt', 'k-text');
    kit.text(X0, 200, 'keluar: tiap pulsa melebar selama Δt', 'k-text');
    kit.line(X0, IN_BASE, X1, IN_BASE, '#94a3b8', 1);
    kit.line(X0, OUT_BASE, X1, OUT_BASE, '#94a3b8', 1);
    for (const pulse of PULSES) {
      const x = X0 + 2 * pulse * width;
      if (now >= 2 * pulse - LEAD) kit.rect(x, IN_BASE - 40, 3, 40, COLORS.ray, 'none', 0);
      const out = Math.min(1, now - 2 * pulse); // part of the pulse that has left the fibre
      if (out <= 0) continue;
      kit.rect(x, OUT_BASE - 24, width * out, 24, 'rgba(251,146,60,0.55)', COLORS.slanted, 0);
      kit.line(x, OUT_BASE - 24, x, OUT_BASE, COLORS.straight, 3);
    }
    if (now >= 1) kit.text(X0 + width / 2, OUT_BASE - 8, 'Δt', 'k-strong', 'middle');
    if (time !== null && now > 0) kit.line(X0 + now * width, OUT_BASE - 40, X0 + now * width, OUT_BASE, '#ffffff', 1.2);
    for (let i = 0; i <= 5; i++) {
      const x = X0 + ((X1 - X0) * i) / 5;
      kit.line(x, OUT_BASE, x, OUT_BASE + 4, '#94a3b8', 1);
      kit.text(x, OUT_BASE + 16, sig((span * i) / 5), 'k-muted', i === 5 ? 'end' : 'middle');
    }
    kit.text(200, 290, 'waktu (ns); keluar: dihitung sejak sinar tercepat tiba', 'k-muted', 'middle');

    return {
      formulaHtml: [
        `NA = √(n₁² − n₂²) = √(1,48² − ${sig(cladding)}²) = <b>${formatFixed(aperture, 4)}</b>`,
        `Δt = (n₁L/c)(n₁/n₂ − 1) = <b>${sig(spreadNs)} ns</b>`,
        `laju bit ≈ 1/(2Δt) = <b>${sig(rate)} Mbit/s</b>`,
      ].join('<br>'),
      items: [
        { label: 'Waktu tempuh sinar lurus', value: sig(travel * 1e6), unit: 'µs' },
        { label: 'Pelebaran pulsa (Δt)', value: sig(spreadNs), unit: 'ns' },
        { label: 'Laju bit maksimum (perkiraan kasar)', value: sig(rate), unit: 'Mbit/s' },
        { label: 'Tingkap numerik atau apertur numerik (NA, numerical aperture)', value: formatFixed(aperture, 4) },
        { label: 'Sudut terima di udara', value: formatFixed(acceptance, 2), unit: '°' },
      ],
      note: 'Skala waktu menyesuaikan nilai Δt, jadi bacalah angka di sumbu. Tinggi dan bentuk pulsa serta kemiringan sinar hanya skema; saat diputar, selisih waktu antarsinar di dalam serat digambar jauh lebih besar daripada sebenarnya. Berlaku untuk serat multimode indeks-tangga.',
      done: time !== null && now >= RUN_END,
    };
  };

  return {
    update(next) {
      values = next;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      draw();
    },
    destroy: kit.destroy,
  };
}
