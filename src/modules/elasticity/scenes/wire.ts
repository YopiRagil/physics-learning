// Menengah level: a round wire is clamped at the top and pulled by a force F at the bottom. Stress sigma = F / A, strain
// epsilon = dL / L and Young's modulus E = sigma / epsilon give dL = F L / (A E). Static scene: it redraws when a slider
// changes. The real extension is far too small to see, so it is drawn magnified by a stated factor chosen per setting; the
// drawn wire length is fixed (it stands for L) and the drawn thickness is proportional to the diameter.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { MATERIALS, energyDensity, strain, stress, wireArea, wireExtension, wireSpringConstant } from '../../../core/physics/elasticity';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { ceiling, createDim, mountSvg, niceFloor, prefixed, sig3, withPrefix } from './view';

const CEILING_Y = 30;
const WIRE_X = 90;
const WIRE_TOP = 40;
const DRAW_LEN = 130; // px for the unstretched wire, whatever L is
const REST_Y = WIRE_TOP + DRAW_LEN;
const MAX_EXT_PX = 40; // largest drawn extension
const BLOCK_W = 44;
const BLOCK_H = 28;
const COLUMN_X = 168;
const WIRE_COLORS: Record<string, string> = { steel: '#94a3b8', copper: '#f59e0b', brass: '#eab308', aluminium: '#cbd5e1' };

export interface WireValues {
  /** id of a material in MATERIALS */
  material: string;
  /** m */
  length: number;
  /** mm */
  diameter: number;
  /** N */
  force: number;
}

/** Pure physics for this scene: lengths in m, area in m^2, stress in Pa, energy in J, energy density in J/m^3. */
export function computeWire({ material, length, diameter, force }: WireValues) {
  const found = MATERIALS.find((m) => m.id === material);
  if (!found) throw new RangeError(`unknown material ${material}`);
  const area = wireArea(diameter / 1000);
  const sigma = stress(force, area);
  const extension = wireExtension(force, length, area, found.youngModulus);
  const epsilon = strain(extension, length);
  return {
    material: found,
    area,
    sigma,
    extension,
    epsilon,
    modulus: sigma / epsilon,
    springConstant: wireSpringConstant(length, area, found.youngModulus),
    energy: 0.5 * force * extension,
    density: energyDensity(sigma, epsilon),
    // magnification so that the drawn extension lies between 16 and 40 px: a 1, 2 or 5 times a power of ten
    magnification: niceFloor(MAX_EXT_PX / (epsilon * DRAW_LEN)),
  };
}

const fmt = (v: number) => v.toFixed(1);

export function createScene(host: HTMLElement): Scene<WireValues> {
  const { root, svg } = mountSvg(host, 'Kawat dijepit di atas dan ditarik gaya di bawah; pertambahan panjangnya digambar diperbesar');
  svg.append(svgEl('text', { class: 'el-muted', x: 10, y: 12 }, 'Kawat ditarik (gambar diperbesar)'));
  ceiling(svg, 55, 125, CEILING_Y);
  svg.append(
    svgEl('rect', { x: WIRE_X - 12, y: CEILING_Y, width: 24, height: WIRE_TOP - CEILING_Y, fill: '#64748b' }),
    svgEl('line', { class: 'el-guide', x1: 40, x2: 112, y1: REST_Y, y2: REST_Y }),
    svgEl('text', { class: 'el-muted el-halo', x: 80, y: REST_Y - 4, 'text-anchor': 'end' }, 'panjang awal'),
    svgEl('text', { class: 'el-muted', x: 10, y: 272 }, 'Panjang gambar kawat tetap (tidak berskala).'),
    svgEl('text', { class: 'el-muted', x: 10, y: 290 }, 'Hanya rentang elastis yang dimodelkan.'),
  );
  const wire = svgEl('line', { x1: WIRE_X, x2: WIRE_X, y1: WIRE_TOP, 'stroke-linecap': 'butt' });
  const block = svgEl('rect', { class: 'el-block', x: WIRE_X - BLOCK_W / 2, width: BLOCK_W, height: BLOCK_H, rx: 3 });
  const forceLabel = svgEl('text', { class: 'el-strong', x: WIRE_X, 'text-anchor': 'middle' });
  const dim = createDim(svg);
  const dimLabel = svgEl('text', { class: 'el-strong el-halo', x: 128 }, 'ΔL');
  svg.append(wire, block, forceLabel, dimLabel);

  // right column: material, size, cross-section, stress, strain and the magnification statement
  const materialText = svgEl('text', { class: 'el-strong', x: COLUMN_X, y: 40 });
  const sizeText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 58 });
  const section = svgEl('circle', { cx: 186, cy: 98, fill: '#94a3b8', stroke: '#e2e8f0', 'stroke-width': 1 });
  const areaTitle = svgEl('text', { class: 'el-muted', x: 206, y: 94 }, 'Penampang');
  const areaText = svgEl('text', { class: 'el-text', x: 206, y: 108 });
  const sigmaText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 144 });
  const epsilonText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 160 });
  const magText = svgEl('text', { class: 'el-strong', x: COLUMN_X, y: 204 });
  const realText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 220 });
  svg.append(materialText, sizeText, section, areaTitle, areaText, sigmaText, epsilonText, magText, realText);

  let readout: Readout;

  function update(values: WireValues): Readout {
    const { length, diameter, force } = values;
    const r = computeWire(values);
    const modulusGpa = r.material.youngModulus / 1e9;
    const extPx = r.extension * (r.magnification / length) * DRAW_LEN;
    const endY = REST_Y + extPx;

    wire.setAttribute('y2', fmt(endY));
    wire.setAttribute('stroke', WIRE_COLORS[r.material.id] ?? '#cbd5e1');
    wire.setAttribute('stroke-width', fmt(2 * diameter));
    block.setAttribute('y', fmt(endY));
    forceLabel.setAttribute('y', fmt(endY + BLOCK_H + 14));
    forceLabel.textContent = `F = ${formatFixed(force, 0)} N`;
    dim.set(122, REST_Y, endY);
    dimLabel.setAttribute('y', fmt((REST_Y + endY) / 2 + 4));

    materialText.textContent = `${r.material.name} (E = ${formatFixed(modulusGpa, 0)} GPa)`;
    sizeText.textContent = `L = ${formatFixed(length, 1)} m, d = ${formatFixed(diameter, 1)} mm`;
    section.setAttribute('r', fmt(4 * diameter));
    areaText.textContent = `A = ${sig3(r.area * 1e6)} mm²`;
    sigmaText.textContent = `σ = F / A = ${sig3(r.sigma / 1e6)} MPa`;
    epsilonText.textContent = `ε = ΔL / L = ${formatSci(r.epsilon, 2)}`;
    magText.textContent = `Gambar diperbesar ×${formatNumber(r.magnification, 0)};`;
    realText.textContent = `pertambahan panjang nyata hanya ${prefixed(r.extension, 'm')}`;

    const extension = withPrefix(r.extension, 'm');
    const springConstant = withPrefix(r.springConstant, 'N/m');
    const energy = withPrefix(r.energy, 'J');
    const density = withPrefix(r.density, 'J/m³');
    readout = {
      formulaHtml:
        `A = π d² / 4 = <b>${sig3(r.area * 1e6)}</b> mm², σ = F / A = ${formatFixed(force, 0)} / (${formatSci(r.area, 2)} m²) = <b>${sig3(r.sigma / 1e6)}</b> MPa<br>` +
        `ΔL = F L / (A E) = <b>${extension.value}</b> ${extension.unit}, ε = ΔL / L = <b>${formatSci(r.epsilon, 2)}</b>, E = σ / ε = <b>${formatFixed(r.modulus / 1e9, 0)}</b> GPa<br>` +
        `k<sub>kawat</sub> = E A / L = <b>${springConstant.value}</b> ${springConstant.unit}, U = ½ F ΔL = <b>${energy.value}</b> ${energy.unit}, u = ½ σ ε = <b>${density.value}</b> ${density.unit}`,
      items: [
        { label: 'Bahan', value: r.material.name },
        { label: 'Panjang awal (L)', value: formatFixed(length, 1), unit: 'm' },
        { label: 'Diameter (d)', value: formatFixed(diameter, 1), unit: 'mm' },
        { label: 'Gaya tarik (F)', value: formatFixed(force, 0), unit: 'N' },
        { label: 'Luas penampang (A)', value: sig3(r.area * 1e6), unit: 'mm²' },
        { label: 'Tegangan (σ = F / A)', value: sig3(r.sigma / 1e6), unit: 'MPa' },
        { label: 'Regangan (ε = ΔL / L)', value: formatSci(r.epsilon, 2) },
        { label: 'Modulus Young (E = σ / ε)', value: formatFixed(r.modulus / 1e9, 0), unit: 'GPa' },
        { label: 'Pertambahan panjang (ΔL)', value: extension.value, unit: extension.unit },
        { label: 'Tetapan pegas kawat (E A / L)', value: springConstant.value, unit: springConstant.unit },
        { label: 'Energi kawat (U = ½ F ΔL)', value: energy.value, unit: energy.unit },
        { label: 'Energi per volume (u = ½ σ ε)', value: density.value, unit: density.unit },
      ],
      note:
        `Gambar memperbesar pertambahan panjang ×${formatNumber(r.magnification, 0)}; yang nyata hanya ${prefixed(r.extension, 'm')}. Modulus Young E adalah sifat bahan dan tidak berubah ketika L atau d diubah, sedangkan ΔL sebanding dengan L dan berbanding terbalik dengan A. Tegangan adalah gaya per luas penampang, bukan gaya itu sendiri. Hanya rentang elastis (kawat kembali ke panjang semula) yang dimodelkan: tegangan bergantung pada gaya dan diameter, bukan bahan, dan batas elastis sebenarnya bergantung pada bahan dan perlakuannya.`,
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
