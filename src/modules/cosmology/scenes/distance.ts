// Lanjut level: distances to a large redshift in a flat universe with matter and a cosmological constant. Chart, solid on a board: the comoving,
// luminosity and angular diameter distances against z from 0 to 2 (the distance axis fits D_L at z = 2 for the chosen H0 and
// Omega_m, so every slider corner fits), the chosen z with a point on each curve, and a legend below. A text block in the empty
// upper left of the chart repeats the chosen values. The readout adds the lookback time, the distance modulus, today's growth
// rate of the proper distance H0 D_C and, for comparison only, the speed the special-relativistic Doppler formula would give.
// Every number comes from core/physics/cosmology.ts. Static scene.
import {
  SPEED_OF_LIGHT_KMS,
  angularDiameterDistance,
  comovingDistance,
  distanceModulus,
  dopplerSpeedFraction,
  expansionRate,
  hubbleDistance,
  lookbackTime,
  luminosityDistance,
  mpcToMly,
  recessionSpeed,
  universeAge,
} from '../../../core/physics/cosmology';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { BACK, COLORS, FRONT, MODEL_NOTE, TURN, boardAxes, chartCamera, cx, cy, fixed, mountSvg, niceAxis, omegaOf, onBoard, ribbon, rich, sig, ticks, type Chart } from './view';

export interface DistanceValues {
  /** H0, km/s/Mpc. */
  hubble: number;
  /** Matter fraction Omega_m. */
  matter: number;
  /** Redshift z. */
  redshift: number;
}

const BASE = { x0: 52, x1: 384, y0: 212, y1: 28, xMax: 2 };
const SAMPLES = 30;

export function createScene(host: HTMLElement): Scene<DistanceValues> {
  const { root, svg } = mountSvg(
    host,
    'Grafik jarak komoving, jarak luminositas, dan jarak diameter sudut terhadap pergeseran merah dari 0 sampai 2, dengan titik pada pergeseran merah terpilih',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let values: DistanceValues;
  let readout: Readout;

  const picture = createPicture3d(svg, chartCamera(BASE), (view) => {
    const H0 = values.hubble;
    const om = omegaOf(values.matter);
    const { step, top } = niceAxis(luminosityDistance(2, H0, om));
    const chart: Chart = { ...BASE, yMax: top };
    boardAxes(view, chart, ticks(0.5, 2), ticks(step, top), (v) => fixed(v, 1), (v) => fixed(v, 0), 'pergeseran merah z');

    // the three curves one behind the other (D_L and D_A follow from D_C by the factor (1 + z), but are taken from the physics functions)
    const zx = cx(chart, Math.round(values.redshift * 10) / 10);
    const curves: [string, (x: number) => number][] = [
      [COLORS.luminosity, (x) => luminosityDistance(x, H0, om)],
      [COLORS.comoving, (x) => comovingDistance(x, H0, om)],
      [COLORS.angular, (x) => angularDiameterDistance(x, H0, om)],
    ];
    const layerDepth = (FRONT - BACK) / curves.length;
    curves.forEach(([color, f], order) => {
      const back = BACK + order * layerDepth;
      const pts = Array.from({ length: SAMPLES + 1 }, (_, i): [number, number] => [cx(chart, (2 * i) / SAMPLES), cy(chart, f((2 * i) / SAMPLES))]);
      ribbon(view, chart, pts, back, back + layerDepth, color, order * 1000);
      view.ball(onBoard(chart, zx, cy(chart, f(values.redshift)), back + layerDepth), 4, color, { bias: 5000 + order });
    });

    // chosen redshift
    view.line([onBoard(chart, zx, chart.y0, FRONT), onBoard(chart, zx, chart.y1, FRONT), onBoard(chart, zx, chart.y1, BACK)], '#cbd5e1', 1, { dash: '3 3', bias: 4000 });
  }, 'cs-halo', TURN);

  return {
    update(next: DistanceValues) {
      values = next;
      const H0 = values.hubble;
      const om = omegaOf(values.matter);
      const z = Math.round(values.redshift * 10) / 10;
      const dc = comovingDistance(z, H0, om);
      const dl = luminosityDistance(z, H0, om);
      const da = angularDiameterDistance(z, H0, om);
      const lb = lookbackTime(z, H0, om);
      const t0 = universeAge(H0, om);
      const mu = distanceModulus(dl);
      const beta = dopplerSpeedFraction(z);
      const vNow = recessionSpeed(H0, dc);
      const E = expansionRate(z, om);
      const dh = hubbleDistance(H0);
      layer.replaceChildren();

      picture.redraw();
      rich(layer, 'cs-small', BASE.x0 - 4, 14, 'jarak (Mpc)', 'start');

      // values in the empty upper left of the chart
      const tx = BASE.x0 + 6;
      rich(layer, 'cs-strong', tx, 42, `z = ${fixed(z, 1)}`);
      rich(layer, 'cs-small', tx, 56, `D_{L} = ${fixed(dl, 1)} Mpc`, 'start', COLORS.luminosity);
      rich(layer, 'cs-small', tx, 68, `D_{C} = ${fixed(dc, 1)} Mpc`, 'start', COLORS.comoving);
      rich(layer, 'cs-small', tx, 80, `D_{A} = ${fixed(da, 1)} Mpc`, 'start', COLORS.angular);
      rich(layer, 'cs-small', tx, 92, `waktu tempuh cahaya ${sig(lb)} miliar tahun`);

      // legend below the chart
      const ly = 254;
      const legend: [string, string][] = [
        [COLORS.comoving, 'D_{C} komoving'],
        [COLORS.luminosity, 'D_{L} luminositas'],
        [COLORS.angular, 'D_{A} diameter sudut'],
      ];
      legend.forEach(([color, label], i) => {
        const x = 10 + i * 128;
        layer.append(svgEl('line', { x1: x, x2: x + 16, y1: ly - 3, y2: ly - 3, stroke: color, 'stroke-width': 2.5 }));
        rich(layer, 'cs-small', x + 20, ly, label);
      });
      rich(layer, 'cs-small', 10, 268, `H_{0} = ${H0} km/s/Mpc, Ω_{m} = ${fixed(om, 2)}, Ω_{Λ} = ${fixed(1 - om, 2)}, m − M = ${fixed(mu, 2)}`);
      rich(layer, 'cs-small', 10, 281, `Pembanding Doppler relativistik: ${fixed(beta, 4)} c, bukan laju menjauh galaksi;`);
      rich(layer, 'cs-small', 10, 293, 'z kosmologis terjadi karena ruang meregang.');

      readout = {
        formulaHtml:
          `E(z) = √(Ω<sub>m</sub>(1 + z)<sup>3</sup> + Ω<sub>Λ</sub>) = ${sig(E)},  D<sub>C</sub> = (c/H<sub>0</sub>) ∫ dz/E(z) = ${fixed(dh, 0)} Mpc × ${sig(dc / dh)} = <b>${fixed(dc, 1)} Mpc</b>` +
          `<br>D<sub>L</sub> = (1 + z) D<sub>C</sub> = <b>${fixed(dl, 1)} Mpc</b>,  D<sub>A</sub> = D<sub>C</sub>/(1 + z) = <b>${fixed(da, 1)} Mpc</b>` +
          `<br>m − M = 5 log<sub>10</sub>(D<sub>L</sub> / 10 pc) = <b>${fixed(mu, 2)}</b>,  waktu tempuh cahaya = (1/H<sub>0</sub>) ∫ dz/((1 + z)E(z)) = <b>${sig(lb)} miliar tahun</b>`,
        items: [
          { label: 'Konstanta Hubble (H₀)', value: H0, unit: 'km/s/Mpc' },
          { label: 'Fraksi materi (Ωm, ΩΛ = 1 − Ωm)', value: fixed(om, 2) },
          { label: 'Pergeseran merah (z)', value: fixed(z, 1) },
          { label: 'Laju pemuaian relatif saat itu (E(z) = H/H₀)', value: sig(E) },
          { label: 'Jarak komoving (D_C)', value: fixed(dc, 1), unit: 'Mpc' },
          { label: 'Jarak komoving dalam tahun cahaya', value: fixed(mpcToMly(dc), 0), unit: 'juta tahun cahaya' },
          { label: 'Waktu tempuh cahaya (lookback)', value: sig(lb), unit: 'miliar tahun' },
          { label: 'Usia alam semesta sekarang (t₀)', value: sig(t0), unit: 'miliar tahun' },
          { label: 'Jarak luminositas (D_L)', value: fixed(dl, 1), unit: 'Mpc' },
          { label: 'Jarak diameter sudut (D_A)', value: fixed(da, 1), unit: 'Mpc' },
          { label: 'Modulus jarak (m − M)', value: fixed(mu, 2) },
          { label: 'Laju bertambahnya jarak sekarang (H₀ D_C)', value: fixed(vNow, 0), unit: 'km/s' },
          { label: 'Laju bertambahnya jarak sekarang dibagi c', value: sig(vNow / SPEED_OF_LIGHT_KMS) },
          { label: 'Pembanding: v/c bila z dianggap Doppler relativistik', value: fixed(beta, 4) },
        ],
        note:
          `${MODEL_NOTE} Pergeseran merah kosmologis adalah peregangan panjang gelombang karena ruang memuai selama cahaya menempuh perjalanan, bukan efek Doppler gerak melalui ruang. Karena itu ((1 + z)² − 1)/((1 + z)² + 1) hanya pembanding dan bukan laju menjauh galaksi.`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
