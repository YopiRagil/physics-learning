// Menengah level: a round wire is clamped at the top and pulled by a force F at the bottom. Stress sigma = F / A, strain
// epsilon = dL / L and Young's modulus E = sigma / epsilon give dL = F L / (A E). Static scene: it redraws when a slider
// changes. The real extension is far too small to see, so it is drawn magnified by a stated factor chosen per setting; the
// drawn wire length is fixed (it stands for L) and the drawn thickness is proportional to the diameter.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { MATERIALS, energyDensity, strain, stress, wireArea, wireExtension, wireSpringConstant } from '../../../core/physics/elasticity';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, beside, ceiling, dimension, mountSvg, niceFloor, prefixed, restLine, sig3, withPrefix } from './view';

const CLAMP = 10; // px between the ceiling and the top of the free wire
const DRAW_LEN = 130; // px for the unstretched wire, whatever L is
const MAX_EXT_PX = 40; // largest drawn extension
const BLOCK = { width: 44, height: 28, depth: 32 };
const COLUMN_X = 168;
const SECTION = { x: 186, y: 98, length: 24 }; // the cut piece of wire, px on the stage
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

export function createScene(host: HTMLElement): Scene<WireValues> {
  const { root, svg } = mountSvg(host, 'Kawat dijepit di atas dan ditarik gaya di bawah; pertambahan panjangnya digambar diperbesar');
  svg.append(svgEl('text', { class: 'el-muted', x: 10, y: 12 }, 'Kawat ditarik (gambar diperbesar)'));
  svg.append(
    svgEl('text', { class: 'el-muted', x: 10, y: 272 }, 'Panjang gambar kawat tetap (tidak berskala).'),
    svgEl('text', { class: 'el-muted', x: 10, y: 290 }, 'Hanya rentang elastis yang dimodelkan.'),
  );

  // right column: material, size, cross-section, stress, strain and the magnification statement
  const materialText = svgEl('text', { class: 'el-strong', x: COLUMN_X, y: 40 });
  const sizeText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 58 });
  const areaTitle = svgEl('text', { class: 'el-muted', x: 206, y: 94 }, 'Penampang');
  const areaText = svgEl('text', { class: 'el-text', x: 206, y: 108 });
  const sigmaText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 144 });
  const epsilonText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 160 });
  const magText = svgEl('text', { class: 'el-strong', x: COLUMN_X, y: 204 });
  const realText = svgEl('text', { class: 'el-text', x: COLUMN_X, y: 220 });
  svg.append(materialText, sizeText, areaTitle, areaText, sigmaText, epsilonText, magText, realText);

  let values: WireValues;

  // the origin is on the ceiling above the wire
  const picture = createPicture3d(svg, { cx: 90, cy: 37, scale: 1, yaw: 0.3, pitch: 0.18 }, (view) => {
    const { diameter, force, length } = values;
    const r = computeWire(values);
    const color = WIRE_COLORS[r.material.id] ?? '#cbd5e1';
    const rest = -CLAMP - DRAW_LEN;
    const end = rest - r.extension * (r.magnification / length) * DRAW_LEN;
    ceiling(view, 80);
    view.box([0, -CLAMP / 2, 0], [24, CLAMP, 24], '#94a3b8', { bias: 20 });
    restLine(view, -50, 22, rest);
    view.label([-10, rest, 0], 'el-muted', 'panjang awal', { dy: -4, anchor: 'end' });
    view.cylinder([0, end, 0], diameter, -CLAMP - end, color);
    view.box([0, end - BLOCK.height / 2, 0], [BLOCK.width, BLOCK.height, BLOCK.depth], COLORS.block, { bias: 50 });
    view.label([0, end - BLOCK.height, BLOCK.depth / 2], 'el-strong', `F = ${formatFixed(force, 0)} N`, { dy: 15 });
    dimension(view, 32, rest, end);
    view.label([32, (rest + end) / 2, 0], 'el-strong', 'ΔL', { dx: 7, dy: 4, anchor: 'start' });
    // a short piece of the wire, larger, cut to show its cross-section
    const { cx, cy } = picture.camera;
    const [x, y, z] = beside(picture.camera, SECTION.x - cx, cy - SECTION.y);
    const rim = Array.from({ length: 24 }, (_, i): [number, number] => [x + 4 * diameter * Math.cos((i * Math.PI) / 12), y + 4 * diameter * Math.sin((i * Math.PI) / 12)]);
    view.prism(rim, z, SECTION.length, color);
  }, 'el-halo', { yaw: 0.3, pitch: [0.1, 0.3] });

  let readout: Readout;

  function update(next: WireValues): Readout {
    values = next;
    const { length, diameter, force } = values;
    const r = computeWire(values);
    picture.redraw();
    const modulusGpa = r.material.youngModulus / 1e9;

    materialText.textContent = `${r.material.name} (E = ${formatFixed(modulusGpa, 0)} GPa)`;
    sizeText.textContent = `L = ${formatFixed(length, 1)} m, d = ${formatFixed(diameter, 1)} mm`;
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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
