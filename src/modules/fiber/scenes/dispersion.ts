// Lanjut level: modal dispersion. The straight ray arrives first and the most slanted guided ray last, so a short pulse leaves
// the fibre spread out. Static scene; pulse heights and the zig-zag are schematic, the time axis is to scale.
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

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createFiberKit(host, 'Pulsa cahaya pendek masuk ke serat dan keluar melebar karena sinar miring tiba lebih lambat');
  let values: Values = { cladding: '1.46', length: 1 };

  const draw = (): Readout => {
    const cladding = Number(values.cladding);
    const metres = values.length * 1000;
    const time = travelTime(CORE_INDEX, metres);
    const spread = modalSpread(CORE_INDEX, cladding, metres);
    const spreadNs = spread * 1e9;
    const rate = maxBitRate(spread) / 1e6;
    const aperture = numericalAperture(CORE_INDEX, cladding);
    const acceptance = acceptanceAngle(CORE_INDEX, cladding);
    const span = SPANS.find((s) => s >= 3 * spreadNs) ?? SPANS[SPANS.length - 1];
    const width = (spreadNs / span) * (X1 - X0);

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
    kit.line(X0, 102, X0 + 16, 102, COLORS.straight, 3);
    kit.text(X0 + 21, 106, 'sinar lurus: tiba pertama', 'k-muted');
    kit.line(206, 102, 222, 102, COLORS.slanted, 3);
    kit.text(227, 106, 'sinar termiring: tiba terakhir', 'k-muted');

    // Two bits sent one after the other, 2 Δt apart, on one shared time scale.
    kit.text(X0, 128, 'masuk: dua pulsa pendek berjarak 2Δt', 'k-text');
    kit.text(X0, 200, 'keluar: tiap pulsa melebar selama Δt', 'k-text');
    kit.line(X0, IN_BASE, X1, IN_BASE, '#94a3b8', 1);
    kit.line(X0, OUT_BASE, X1, OUT_BASE, '#94a3b8', 1);
    for (const x of [X0, X0 + 2 * width]) {
      kit.rect(x, IN_BASE - 40, 3, 40, COLORS.ray, 'none', 0);
      kit.rect(x, OUT_BASE - 24, width, 24, 'rgba(251,146,60,0.55)', COLORS.slanted, 0);
      kit.line(x, OUT_BASE - 24, x, OUT_BASE, COLORS.straight, 3);
    }
    kit.text(X0 + width / 2, OUT_BASE - 8, 'Δt', 'k-strong', 'middle');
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
        { label: 'Waktu tempuh sinar lurus', value: sig(time * 1e6), unit: 'µs' },
        { label: 'Pelebaran pulsa (Δt)', value: sig(spreadNs), unit: 'ns' },
        { label: 'Laju bit maksimum (perkiraan kasar)', value: sig(rate), unit: 'Mbit/s' },
        { label: 'Tingkap numerik atau apertur numerik (NA, numerical aperture)', value: formatFixed(aperture, 4) },
        { label: 'Sudut terima di udara', value: formatFixed(acceptance, 2), unit: '°' },
      ],
      note: 'Skala waktu menyesuaikan nilai Δt, jadi bacalah angka di sumbu. Tinggi dan bentuk pulsa serta kemiringan sinar hanya skema. Berlaku untuk serat multimode indeks-tangga.',
    };
  };

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick: draw,
    reset: () => void draw(),
    destroy: kit.destroy,
  };
}
