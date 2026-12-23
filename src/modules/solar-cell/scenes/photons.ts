// Menengah level: photons meet a p-n junction. Above the band gap each frees one electron and one hole; the junction field parts them.
import { gapWavelength, photoCurrent, photonEnergy } from '../../../core/physics/solar-cell';
import { formatFixed, formatNumber } from '../../../core/format';
import { lightRgb } from '../../../core/color';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

type Material = 'ge' | 'si' | 'gaas';

interface Values {
  wavelength: number;
  intensity: number;
  material: Material;
}

/** Band gaps near 300 K, eV; the same rounded values as in the atom module. */
const MATERIALS: Record<Material, { name: string; gap: number }> = { ge: { name: 'Germanium', gap: 0.66 }, si: { name: 'Silikon', gap: 1.12 }, gaas: { name: 'Galium arsenida', gap: 1.42 } };
const SLAB = { width: 170, depth: 84, top: 74, junction: 56, bottom: 0 };
const LAMP: Vec3 = [122, 40, 0];
const LIFE = 3; // s from the first sight of a photon to the end of its story
const SKY = 70; // px above the cell where a photon appears

const hex = (nm: number) => {
  const rgb = nm < 380 ? [167, 139, 250] : nm > 780 ? [190, 70, 90] : lightRgb(nm);
  return `#${rgb.map((part: number) => Math.round(part).toString(16).padStart(2, '0')).join('')}`;
};
const fraction = (value: number) => value - Math.floor(value);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 172, cy: 216, scale: 1.12, yaw: 0.4, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Foton mengenai sel surya: lapisan n di atas dan lapisan p di bawah, dengan elektron mengalir lewat lampu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wavelength: 600, intensity: 600, material: 'si' };
  let time = 1.9;

  const draw = (): Readout => {
    const { name, gap } = MATERIALS[v.material];
    const energy = photonEnergy(v.wavelength);
    const works = energy >= gap;
    const current = photoCurrent(v.wavelength, v.intensity, gap);
    const color = hex(v.wavelength);
    const useful = works ? gap / energy : 0;
    // photons drawn per second follow the real photon flux (light power / photon energy)
    const rate = 1 + (4 * (v.intensity / energy)) / 970;

    kit.clear();
    const slab = (y0: number, y1: number, fill: string, bias: number) => view.box([0, (y0 + y1) / 2, 0], [SLAB.width, y1 - y0, SLAB.depth], fill, { opacity: 0.55, bias });
    slab(SLAB.bottom, SLAB.junction, COLORS.pLayer, -200);
    slab(SLAB.junction, SLAB.top, COLORS.nLayer, -199);
    view.box([0, -3, 0], [SLAB.width, 5, SLAB.depth], '#94a3b8', { bias: -260 });
    for (const x of [-60, -20, 20, 60]) view.box([x, SLAB.top + 1.5, 0], [5, 3, SLAB.depth], '#e2e8f0', { bias: -100 });
    // wire from the top contact through the lamp to the back contact
    const wire: Vec3[] = [[SLAB.width / 2, SLAB.top + 2, 0], [LAMP[0], SLAB.top + 2, 0], LAMP, [LAMP[0], -4, 0], [SLAB.width / 2, -4, 0]];
    view.line(wire, '#cbd5e1', 2, { bias: 10 });
    const glow = Math.min(1, current / 40);
    if (works) view.ball(LAMP, 12 + 8 * glow, '#fde047', { bias: 18, opacity: 0.25 + 0.35 * glow });
    view.ball(LAMP, 9, works ? '#fde047' : '#475569', { bias: 20 });

    const first = Math.ceil((time - LIFE) * rate);
    for (let i = first; i <= time * rate; i += 1) {
      const age = time - i / rate;
      if (age < 0 || age > LIFE) continue;
      const x = (fraction(0.5 + i * 0.618034) - 0.5) * (SLAB.width - 24);
      const z = (fraction(0.5 + i * 0.754878) - 0.5) * (SLAB.depth - 16);
      const depth = SLAB.junction - 26 + 36 * fraction(i * 0.38197); // where it is absorbed
      const start = SLAB.top + SKY;
      const speed = 130; // px/s
      const y = start - speed * age;
      if (!works ? y > -34 : y > depth) {
        const wave = Array.from({ length: 13 }, (_, k): Vec3 => [x + 3 * Math.sin(k * 1.4 + age * 14), y + k * 2, z]);
        view.line(wave, color, 2, { bias: 60 });
        continue;
      }
      if (!works) continue;
      const since = age - (start - depth) / speed;
      if (since < 0.25) view.ball([x, depth, z], 7 * (1 - since / 0.25) + 2, '#ffffff', { bias: 70, opacity: 0.7 });
      const up = Math.min(SLAB.top - 2, depth + 34 * since);
      const down = Math.max(2, depth - 34 * since);
      if (up < SLAB.top - 2) view.ball([x, up, z], 3.6, COLORS.electron, { bias: 65 });
      if (down > 2) view.ball([x, down, z], 3.6, COLORS.hole, { bias: 65 });
    }
    if (works) {
      // electrons in the wire; spacing follows the current
      const lengths = wire.slice(1).map((p, i) => Math.hypot(p[0] - wire[i][0], p[1] - wire[i][1]));
      const total = lengths.reduce((a, b) => a + b, 0);
      const count = Math.max(2, Math.round(current / 8));
      for (let i = 0; i < count; i += 1) {
        let d = fraction(time * 0.25 + i / count) * total;
        let part = 0;
        while (part < lengths.length - 1 && d > lengths[part]) {
          d -= lengths[part];
          part += 1;
        }
        const f = d / lengths[part];
        view.ball([wire[part][0] + (wire[part + 1][0] - wire[part][0]) * f, wire[part][1] + (wire[part + 1][1] - wire[part][1]) * f, 0], 3, COLORS.electron, { bias: 30 });
      }
    }
    view.label([-SLAB.width / 2, (SLAB.top + SLAB.junction) / 2, SLAB.depth / 2], 'k-text', 'n', { dx: -10, dy: 4 });
    view.label([-SLAB.width / 2, SLAB.junction / 2, SLAB.depth / 2], 'k-text', 'p', { dx: -10, dy: 4 });
    view.paint(kit.layer);

    kit.text(12, 18, `${name}, cahaya ${v.wavelength} nm`, 'k-strong');
    kit.text(388, 18, `foton ${formatFixed(energy, 2)} eV, celah ${formatFixed(gap, 2)} eV`, 'k-text', 'end');
    // energy bar of one photon
    const width = 150;
    const scale = width / photonEnergy(300);
    kit.text(12, 36, 'energi satu foton', 'k-muted');
    kit.rect(12, 41, energy * scale, 10, works ? COLORS.heat : '#64748b', 'none', 1);
    if (works) kit.rect(12, 41, gap * scale, 10, COLORS.power, 'none', 1);
    kit.line(12 + gap * scale, 38, 12 + gap * scale, 54, '#ffffff', 1.5);
    kit.circle(300, 36, 3.6, COLORS.electron);
    kit.text(308, 40, 'elektron', 'k-text');
    kit.circle(300, 51, 3.6, COLORS.hole);
    kit.text(308, 55, 'lubang (hole)', 'k-text');
    kit.text(200, 272, works ? `Paling banyak ${formatNumber(100 * useful, 0)}% energi foton terpakai, sisanya panas` : 'Energi foton kurang dari celah: cahaya tembus, tidak ada arus', 'k-strong', 'middle', works ? COLORS.power : COLORS.heat);
    kit.text(200, 288, 'Batang hijau: energi celah. Merah: menjadi panas. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = h c / λ = 1.240 / ${v.wavelength} = <b>${formatFixed(energy, 2)} eV</b>, celah E<sub>g</sub> = ${formatFixed(gap, 2)} eV`,
      items: [
        { label: 'Arus terbesar yang mungkin', value: formatFixed(current, 1), unit: 'mA/cm²' },
        { label: 'Panjang gelombang terpanjang yang bekerja', value: formatNumber(gapWavelength(gap), 0), unit: 'nm' },
        { label: 'Energi foton yang menjadi panas', value: works ? formatFixed(energy - gap, 2) : '0', unit: 'eV' },
        { label: 'Bagian energi yang bisa dipakai, paling banyak', value: formatNumber(100 * useful, 1), unit: '%' },
      ],
      note: 'Sel ideal: tidak ada cahaya yang dipantulkan, dan tiap foton di atas celah membebaskan tepat satu elektron. Tebal lapisan tidak berskala; lapisan n sebenarnya jauh lebih tipis.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 1.9;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
