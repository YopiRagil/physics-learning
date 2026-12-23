// Menengah level: power along the fibre for three wavelength windows. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { halfPowerLength, outputPower } from '../../../core/physics/fiber';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, createFiberKit, powerParts, powerText, ring, rodWall, sig } from './view';

interface Values {
  window: string;
  length: number;
  power: number;
}

const WINDOWS = [
  { value: '2.5', name: '850 nm', color: '#f87171' },
  { value: '0.35', name: '1310 nm', color: '#facc15' },
  { value: '0.2', name: '1550 nm', color: '#38bdf8' },
];
const MAX_KM = 100;
const X0 = 48;
const X1 = 380;
const Y0 = 262;
const Y1 = 118;
/** Below this output (mW) the note says that practically nothing arrives. */
const NEGLIGIBLE_MW = 1e-12;

/** Radius of the drawn fibre, px, and number of pieces with their own brightness. */
const RADIUS = 8;
const CELLS = 40;

const toX = (km: number): number => X0 + (km / MAX_KM) * (X1 - X0);

export function createScene(host: HTMLElement): Scene<Values> {
  // the middle of the length axis is world x = 0; almost no turn, so the fibre stays on the scale of the graph below it
  const camera: Camera = { cx: (X0 + X1) / 2, cy: 58, scale: 1, yaw: 0.05, pitch: 0.3 };
  const kit = createFiberKit(host, 'Serat yang makin redup dan grafik daya cahaya terhadap panjang serat untuk tiga panjang gelombang', camera);
  const { view } = kit;
  const orbit = attachOrbit(kit.svg, camera, () => draw(), { yaw: 0.07, pitch: [0.1, 0.5] });
  let values: Values = { window: '0.2', length: 50, power: 1 };

  const draw = (): Readout => {
    const { length, power } = values;
    const alpha = Number(values.window);
    const active = WINDOWS.find((w) => w.value === values.window) ?? WINDOWS[2];
    const out = outputPower(power, alpha, length);
    const percent = outputPower(100, alpha, length);
    const half = halfPowerLength(alpha);
    const loss = alpha * length;
    const toY = (mw: number): number => Y0 - (mw / power) * (Y0 - Y1);
    const curve = (a: number): string => {
      let d = '';
      // Denser points near the start, where the 850 nm curve drops fastest.
      for (let i = 0; i <= 160; i++) {
        const km = MAX_KM * (i / 160) ** 2;
        d += `${i ? 'L' : 'M'} ${toX(km).toFixed(1)} ${toY(outputPower(power, a, km)).toFixed(1)} `;
      }
      return d;
    };

    kit.clear();
    kit.text(200, 18, `masuk ${formatNumber(power, 1)} mW → keluar ${powerText(out)}`, 'k-strong', 'middle');
    kit.text(200, 35, `${active.name}, panjang ${length} km, rugi ${formatNumber(loss, 2)} dB`, 'k-text', 'middle');

    // Fibre on the same length scale as the graph, from the lamp to the detector; brightness follows the remaining power.
    const end = toX(length);
    const world = (x: number): number => x - (X0 + X1) / 2;
    rodWall(view, world(X0), world(X1), RADIUS, '#334155', 0.45, -500, -Math.PI / 2, Math.PI / 2, 5);
    const cell = (end - X0) / CELLS;
    for (let i = 0; i < CELLS; i++) {
      const share = outputPower(1, alpha, (length * (i + 0.5)) / CELLS);
      const mix = [[30, 250], [41, 204], [59, 21]].map(([dark, light]) => Math.round(dark + (light - dark) * share).toString(16).padStart(2, '0')).join('');
      rodWall(view, world(X0 + i * cell), world(X0 + (i + 1) * cell), RADIUS, `#${mix}`, 1, 0, -Math.PI / 2, Math.PI / 2, 4);
    }
    view.line(ring(world(end), RADIUS), COLORS.edge, 1.2, { bias: 50 });
    view.box([world(X0) - 14, 0, 0], [28, 22, 22], '#94a3b8', { bias: 60 });
    view.box([world(end) + 5, 0, 0], [10, 22, 22], active.color, { bias: 60 });
    view.paint(kit.layer);
    kit.text(X0, 84, 'serat dari lampu ke detektor: makin redup, makin kecil dayanya', 'k-muted');

    kit.line(X0, Y1, X0, Y0, '#94a3b8', 1);
    kit.line(X0, Y0, X1, Y0, '#94a3b8', 1);
    for (const km of [0, 25, 50, 75, 100]) {
      kit.line(toX(km), Y0, toX(km), Y0 + 4, '#94a3b8', 1);
      kit.text(toX(km), Y0 + 16, String(km), 'k-muted', 'middle');
    }
    kit.text((X0 + X1) / 2, 293, 'panjang serat (km)', 'k-muted', 'middle');
    for (const share of [0, 0.5, 1]) {
      kit.line(X0 - 4, toY(share * power), X0, toY(share * power), '#94a3b8', 1);
      kit.text(X0 - 7, toY(share * power) + 3, formatNumber(share * power, 2), 'k-muted', 'end');
    }
    kit.text(8, 102, 'daya (mW)', 'k-muted');

    kit.line(X0, toY(power / 2), toX(half), toY(power / 2), COLORS.guide, 1.2, '3 3');
    kit.line(toX(half), toY(power / 2), toX(half), Y0, COLORS.guide, 1.2, '3 3');
    for (const w of WINDOWS) if (w !== active) kit.styled(curve(Number(w.value)), 'fo-curve', w.color);
    kit.styled(curve(alpha), 'fo-curve-on', active.color);
    kit.circle(toX(half), toY(power / 2), 4, COLORS.guide);
    kit.line(end, toY(out), end, Y0, '#e2e8f0', 0.8, '2 4');
    kit.circle(end, toY(out), 5, '#f8fafc', active.color);

    WINDOWS.forEach((w, i) => {
      const y = 104 + i * 15;
      const on = w === active;
      kit.line(232, y - 4, 250, y - 4, w.color, on ? 3 : 1.2, on ? undefined : '4 3');
      kit.text(255, y, `${w.name}: ${formatNumber(Number(w.value), 2)} dB/km`, on ? 'k-strong' : 'k-muted');
    });
    kit.circle(241, 145, 4, COLORS.guide);
    kit.text(255, 149, `separuh di ${formatFixed(half, 2)} km`, 'k-text');

    const parts = powerParts(out);
    return {
      formulaHtml: [
        `rugi = α L = ${formatNumber(alpha, 2)} × ${length} = <b>${formatNumber(loss, 2)} dB</b>`,
        `P = P₀ × 10<sup>−αL/10</sup> = ${formatNumber(power, 1)} mW × 10<sup>−${formatNumber(loss / 10, 3)}</sup> = <b>${powerText(out)}</b>`,
      ].join('<br>'),
      items: [
        { label: 'Daya keluar (P)', value: parts.value, unit: parts.unit },
        { label: 'Bagian daya yang tersisa', value: percent >= 0.001 ? sig(percent) : 'kurang dari 0,001', unit: '%' },
        { label: 'Rugi total', value: formatNumber(loss, 2), unit: 'dB' },
        { label: 'Panjang setengah daya', value: formatFixed(half, 2), unit: 'km' },
      ],
      note:
        out < NEGLIGIBLE_MW
          ? 'Angka daya keluar ini hanya hasil rumus: secara praktis tidak ada lagi cahaya yang sampai di ujung serat.'
          : 'Redaman adalah nilai buku teks yang dibulatkan. Rugi di sambungan dan lekukan serat diabaikan.',
    };
  };

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick: draw,
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
