// Menengah level: pick a nuclide. The scene shows its protons and neutrons as a cluster, the mass defect and the binding energy
// (core/physics/nuclear.ts), and the binding energy per nucleon of all nine nuclides against the mass number A on a log axis,
// with the chosen one highlighted and the iron-56 region marked. Static scene: it redraws when the slider changes.
import { formatFixed } from '../../../core/format';
import { NUCLIDES, bindingEnergy, bindingEnergyPerNucleon, massDefect, neutrons, reactionEnergy, type Nuclide } from '../../../core/physics/nuclear';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, bottomTick, frame, leftTick, mountSvg, type Box } from './view';

const PLOT: Box = { x: 222, y: 40, width: 164, height: 146 };
const A_MAX = 250; // the axis runs from A = 1 to A_MAX on a log scale
const Y_MAX = 10; // MeV per nucleon
const MAX_DOTS = 60; // largest number of dots drawn in the cluster
const CLUSTER = { x: 100, y: 112, radius: 52 };
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const PEAK_ID = 'fe56';

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface BindingValues {
  /** id of a nuclide in NUCLIDES */
  nuclide: string;
}

/** Pure physics for this scene: masses in u, energies in MeV. */
export function computeBinding({ nuclide }: BindingValues) {
  const chosen = NUCLIDES.find((n) => n.id === nuclide) ?? NUCLIDES[1];
  const deuterium = NUCLIDES[0];
  const helium = NUCLIDES[1];
  return {
    nuclide: chosen,
    protons: chosen.protons,
    neutrons: neutrons(chosen),
    massNumber: chosen.massNumber,
    defect: massDefect(chosen),
    total: bindingEnergy(chosen),
    perNucleon: bindingEnergyPerNucleon(chosen),
    fusionExample: reactionEnergy([2 * deuterium.atomicMass], [helium.atomicMass]),
  };
}

type BindingCalc = ReturnType<typeof computeBinding>;

function label(nuclide: Nuclide): string {
  return `${nuclide.name} (${nuclide.symbol})`;
}

/** What moving toward the peak means for this nuclide, one sentence. */
function trend(calc: BindingCalc): string {
  if (calc.nuclide.id === PEAK_ID) return 'Dekat puncak: fusi maupun fisi hampir tidak melepas energi.';
  if (calc.massNumber < 56) return 'Kiri puncak: fusi inti ringan menuju puncak, melepas energi.';
  return 'Kanan puncak: fisi inti berat menuju puncak, melepas energi.';
}

export function createScene(host: HTMLElement): Scene<BindingValues> {
  const { root, svg } = mountSvg(host, 'Susunan proton dan neutron suatu inti dan kurva energi ikat per nukleon terhadap nomor massa untuk sembilan inti');
  const title = svgEl('text', { class: 'nu-strong', x: 10, y: 16 });
  const cluster = svgEl('g');
  const clusterNote = svgEl('text', { class: 'nu-text', x: 10, y: 188 });
  const clusterNote2 = svgEl('text', { class: 'nu-muted', x: 10, y: 202 });
  const plotLayer = svgEl('g');
  const chosenLabel = svgEl('text', { class: 'nu-strong nu-halo' });
  const peakLabel = svgEl('text', { class: 'nu-muted nu-halo', 'text-anchor': 'middle' }, 'puncak: sekitar Fe-56');
  const line1 = svgEl('text', { class: 'nu-strong', x: 10, y: 232 });
  const line2 = svgEl('text', { class: 'nu-text', x: 10, y: 247 });
  const line3 = svgEl('text', { class: 'nu-muted', x: 10, y: 264 });
  const line4 = svgEl('text', { class: 'nu-muted', x: 10, y: 278 });
  svg.append(
    title,
    svgEl('circle', { cx: 14, cy: 36, r: 5, fill: COLORS.proton }),
    svgEl('text', { class: 'nu-muted', x: 24, y: 40 }, 'proton'),
    svgEl('circle', { cx: 70, cy: 36, r: 5, fill: COLORS.neutron, 'fill-opacity': 0.35, stroke: COLORS.neutron, 'stroke-width': 1.5 }),
    svgEl('text', { class: 'nu-muted', x: 80, y: 40 }, 'neutron'),
    cluster,
    clusterNote,
    clusterNote2,
    frame(PLOT),
    plotLayer,
    svgEl('text', { class: 'nu-muted', x: PLOT.x, y: PLOT.y - 6 }, 'energi ikat per nukleon (MeV)'),
    svgEl('text', { class: 'nu-muted', x: PLOT.x + PLOT.width / 2, y: PLOT.y + PLOT.height + 27, 'text-anchor': 'middle' }, 'nomor massa A (skala log)'),
    peakLabel,
    chosenLabel,
    line1,
    line2,
    line3,
    line4,
    svgEl('text', { class: 'nu-muted', x: 10, y: 292 }, 'Garis putus-putus hanya menyambung titik; bukan data inti lain.'),
  );

  const px = (a: number): number => PLOT.x + (Math.log10(a) / Math.log10(A_MAX)) * PLOT.width;
  const py = (perNucleon: number): number => PLOT.y + PLOT.height - (perNucleon / Y_MAX) * PLOT.height;

  /** Protons and neutrons as a sunflower-spiral cluster; at most MAX_DOTS dots, with the proton share kept. */
  function drawCluster(calc: BindingCalc) {
    const shown = Math.min(calc.massNumber, MAX_DOTS);
    const protonShare = calc.protons / calc.massNumber;
    const dot = Math.min(11, CLUSTER.radius / (1.2 * Math.sqrt(shown) + 1));
    const spacing = 1.2 * dot;
    cluster.replaceChildren();
    for (let k = 0; k < shown; k += 1) {
      const isProton = Math.floor((k + 1) * protonShare) > Math.floor(k * protonShare);
      const r = spacing * Math.sqrt(k + 0.5);
      const angle = k * GOLDEN_ANGLE;
      const attrs = {
        cx: (CLUSTER.x + r * Math.cos(angle)).toFixed(1),
        cy: (CLUSTER.y + r * Math.sin(angle)).toFixed(1),
        r: dot.toFixed(1),
      };
      cluster.append(
        isProton
          ? svgEl('circle', { ...attrs, fill: COLORS.proton, stroke: 'var(--c-stage)', 'stroke-width': 1 })
          : svgEl('circle', { ...attrs, fill: COLORS.neutron, 'fill-opacity': 0.35, stroke: COLORS.neutron, 'stroke-width': 1.5 }),
      );
    }
    clusterNote.textContent = `Z = ${calc.protons} proton, N = ${calc.neutrons} neutron`;
    clusterNote2.textContent = calc.massNumber > MAX_DOTS ? `Skema: ${shown} titik mewakili ${calc.massNumber} nukleon` : `A = ${calc.massNumber} nukleon, semuanya digambar`;
  }

  function drawPlot(calc: BindingCalc) {
    plotLayer.replaceChildren();
    for (const a of [1, 2, 5, 10, 20, 50, 100, 200]) plotLayer.append(...bottomTick(PLOT, px(a), String(a)));
    for (let value = 0; value <= Y_MAX; value += 2) plotLayer.append(...leftTick(PLOT, py(value), String(value), value === 0));
    plotLayer.append(
      svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1, 'stroke-dasharray': '3 3', points: NUCLIDES.map((n) => `${px(n.massNumber).toFixed(1)},${py(bindingEnergyPerNucleon(n)).toFixed(1)}`).join(' ') }),
    );
    for (const n of NUCLIDES) {
      plotLayer.append(svgEl('circle', { cx: px(n.massNumber).toFixed(1), cy: py(bindingEnergyPerNucleon(n)).toFixed(1), r: 3, fill: COLORS.theory, stroke: 'var(--c-stage)', 'stroke-width': 1 }));
    }
    const cx = px(calc.massNumber);
    const cy = py(calc.perNucleon);
    plotLayer.append(svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 6.5, fill: 'none', stroke: COLORS.highlight, 'stroke-width': 2.5 }));

    const peak = NUCLIDES.find((n) => n.id === PEAK_ID) ?? NUCLIDES[5];
    peakLabel.setAttribute('x', Math.min(px(peak.massNumber), PLOT.x + PLOT.width - 48).toFixed(1));
    peakLabel.setAttribute('y', (py(bindingEnergyPerNucleon(peak)) - 12).toFixed(1));

    const above = cy > PLOT.y + PLOT.height * 0.5; // low points get their label above, high points below
    const nearRight = cx > PLOT.x + PLOT.width - 50;
    const nearLeft = cx < PLOT.x + 30;
    chosenLabel.textContent = `${calc.nuclide.symbol}: ${formatFixed(calc.perNucleon, 2)}`;
    chosenLabel.setAttribute('x', (nearRight ? Math.min(cx + 6, PLOT.x + PLOT.width - 2) : nearLeft ? cx - 6 : cx).toFixed(1));
    chosenLabel.setAttribute('y', (above ? cy - 11 : cy + 19).toFixed(1));
    chosenLabel.setAttribute('text-anchor', nearRight ? 'end' : nearLeft ? 'start' : 'middle');
  }

  let readoutNow: Readout;

  return {
    update(values: BindingValues): Readout {
      const calc = computeBinding(values);
      title.textContent = label(calc.nuclide);
      drawCluster(calc);
      drawPlot(calc);
      line1.textContent = `Energi ikat total: ${formatFixed(calc.total, 2)} MeV`;
      line2.textContent = `Per nukleon: ${formatFixed(calc.perNucleon, 3)} MeV. Cacat massa: ${formatFixed(calc.defect, 5)} u`;
      line3.textContent = trend(calc);
      line4.textContent = `Contoh: D + D → He-4 melepas ${formatFixed(calc.fusionExample, 2)} MeV.`;
      readoutNow = {
        formulaHtml:
          'Δm = Z · m(H-1) + N · m<sub>n</sub> − m(atom),  E<sub>ikat</sub> = Δm · 931,494 MeV/u<br>' +
          `${label(calc.nuclide)}: Δm = <b>${formatFixed(calc.defect, 5)}</b> u,  E<sub>ikat</sub> = <b>${formatFixed(calc.total, 2)}</b> MeV,  E<sub>ikat</sub> / A = <b>${formatFixed(calc.perNucleon, 3)}</b> MeV`,
        items: [
          { label: 'Inti', value: label(calc.nuclide) },
          { label: 'Jumlah proton (Z)', value: calc.protons },
          { label: 'Jumlah neutron (N)', value: calc.neutrons },
          { label: 'Nomor massa (A = Z + N)', value: calc.massNumber },
          { label: 'Massa atom', value: formatFixed(calc.nuclide.atomicMass, 5), unit: 'u' },
          { label: 'Cacat massa (Δm)', value: formatFixed(calc.defect, 5), unit: 'u' },
          { label: 'Energi ikat total', value: formatFixed(calc.total, 2), unit: 'MeV' },
          { label: 'Energi ikat per nukleon', value: formatFixed(calc.perNucleon, 3), unit: 'MeV' },
        ],
        note:
          'Energi ikat adalah energi yang harus diberikan untuk memisahkan inti menjadi proton dan neutron yang bebas, bukan energi yang tersimpan di dalam inti. Massa inti lebih kecil daripada jumlah massa penyusunnya; selisihnya (cacat massa) setara dengan energi ikat lewat E = Δm c². ' +
          'Fusi inti ringan dan fisi inti berat sama-sama bergerak menuju puncak energi ikat per nukleon di sekitar besi (Fe-56), dan perpindahan itulah yang melepas energi. Besi-56 bukan inti dengan energi ikat total terbesar: inti yang lebih berat punya total lebih besar karena nukleonnya lebih banyak. ' +
          (calc.nuclide.id === 'u235' || calc.nuclide.id === 'u238' ? 'Titik U-235 dan U-238 hampir berimpit pada grafik karena A-nya berdekatan. ' : '') +
          `Contoh fusi: dua deuterium menjadi He-4 melepas ${formatFixed(calc.fusionExample, 2)} MeV (dari selisih massa atom). Massa atom dalam tabel dibulatkan.`,
        done: true,
      };
      return readoutNow;
    },
    tick(): Readout {
      return readoutNow;
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
