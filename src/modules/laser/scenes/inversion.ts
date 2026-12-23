// Menengah level: population inversion in ruby (three levels, the lower laser level is the ground level) and Nd:YAG (four
// levels, the lower laser level is practically empty). Left: the energy levels as shelves with the pump, the fast decays, the
// spontaneous emission and the laser line, and the steady-state population of each level as a solid bar. Right: the Boltzmann ratio
// N2/N1 at the chosen temperature (never above 1, so no inversion in thermal equilibrium), then the pumped state x = W tau,
// f2 = x/(1+x), the inversion and the gain coefficient g = sigma (N2 - N1) with a bar on a -1..1 scale. Every number comes from
// core/physics/laser.ts. The 1064 nm line is infrared and drawn dashed grey, never red. Static scene.
import { gainCoefficient, inversionFraction, photonEnergy, photonEnergyEv, thermalRatio, upperFraction } from '../../../core/physics/laser';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, MEDIA_NOTE, dashedArrow, fixed, laserColor, mediumOf, mountSvg, px, rich, sci, sig, sigOrSci, visibilityText, wavelengthNm } from './view';

export interface InversionValues {
  medium: string;
  /** Pump parameter x = W tau. */
  pump: number;
  /** Temperature, K. */
  temperature: number;
}

const LINE = { x0: 70, x1: 140 };
const BAR = { x: 148, max: 45 };
const INV = { x0: 240, x1: 390, y: 166 };

/** World point for a place on the stage; the picture turns about (112, 142). */
const at = (x: number, y: number, z = 0): Vec3 => [x - 112, 142 - y, z];

export function createScene(host: HTMLElement): Scene<InversionValues> {
  const { root, svg } = mountSvg(
    host,
    'Diagram tingkat energi medium laser dengan panah pompa, peluruhan cepat, emisi spontan, dan emisi laser, batang populasi tiap tingkat, perbandingan Boltzmann pada kesetimbangan termal, serta inversi dan koefisien penguatan saat dipompa',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: { four: boolean; f2: number; color: string };
  const picture = createPicture3d(svg, { cx: 112, cy: 146, scale: 1, yaw: 0.2, pitch: 0.22 }, (view) => drawLevels(view), 'ls-halo', { yaw: 0.35, pitch: [0.05, 0.5] });

  function drawLevels(view: View3d): void {
    const { four, f2, color } = shown;
    const [bandY, upY, groundY] = [34, 92, 250];
    const lowerY = four ? 200 : groundY;
    const middle = (LINE.x0 + LINE.x1) / 2;
    const width = LINE.x1 - LINE.x0;
    const names: [number, string][] = [[bandY, 'pita pompa'], [upY, 'E_{2}'], [groundY, four ? 'E_{0} (dasar)' : 'E_{1} (dasar)']];
    if (four) names.push([lowerY, 'E_{1}']);
    for (const [y, name] of names) {
      view.box(at(middle, y), [width, y === bandY ? 10 : 3, 34], y === bandY ? '#475569' : '#cbd5e1');
      view.label(at(LINE.x0, y), 'ls-small', name, { dx: -5, dy: 3, anchor: 'end' });
    }
    view.label(at(LINE.x0, 170), 'ls-small', 'pompa', { dx: -4, anchor: 'end', fill: COLORS.pump });

    view.arrow(at(78, groundY - 3), at(78, bandY + 6), COLORS.pump, 3, { bias: 200 });
    dashedArrow(view, at(88, bandY + 6), at(100, upY - 3), COLORS.decay);
    if (four) {
      dashedArrow(view, at(114, upY + 3), at(114, lowerY - 3), color, 2.6);
      dashedArrow(view, at(114, lowerY + 3), at(114, groundY - 3), COLORS.decay);
    } else {
      view.arrow(at(114, upY + 3), at(114, lowerY - 3), color, 3, { bias: 200 });
    }
    dashedArrow(view, at(130, upY + 3), at(130, lowerY - 3), COLORS.decay);

    // steady-state populations (fractions of all active atoms)
    const pops: [number, number][] = [[bandY, 0], [upY, f2], [groundY, 1 - f2]];
    if (four) pops.push([lowerY, 0]);
    for (const [y, frac] of pops) {
      const size = Math.max(0.8, frac * BAR.max);
      view.box(at(BAR.x + size / 2, y), [size, 10, 16], y === upY ? COLORS.upper : COLORS.lower, frac > 0 ? {} : { opacity: 0.5 });
      view.label(at(BAR.x + BAR.max, y), 'ls-small', frac === 0 ? '≈ 0' : sig(frac), { dx: 4, dy: 3, anchor: 'start' });
    }
  }

  return {
    update(values: InversionValues) {
      const m = mediumOf(values.medium);
      const four = m.levels === 4;
      const x = Math.round(values.pump * 10) / 10;
      const T = values.temperature;
      const gapEv = photonEnergyEv(m.wavelength);
      const energy = photonEnergy(m.wavelength);
      const ratio = thermalRatio(gapEv, T);
      const f2 = upperFraction(x);
      const inv = inversionFraction(m, x);
      const g = gainCoefficient(m, inv);
      const W = x / m.lifetime;
      const lc = laserColor(m);
      layer.replaceChildren();

      shown = { four, f2, color: lc };
      picture.redraw();
      rich(layer, 'ls-muted', 8, 13, four ? 'Nd:YAG, empat tingkat' : 'Rubi, tiga tingkat');

      // ---- thermal equilibrium
      const rx = 236;
      rich(layer, 'ls-small', rx, 27, `λ = ${wavelengthNm(m)} nm, hν = ${sig(gapEv, 4)} eV`);
      rich(layer, 'ls-muted', rx, 46, `Termal, T = ${T} K:`);
      rich(layer, 'ls-text', rx, 60, `N_{2}/N_{1} = ${sigOrSci(ratio)}`);
      rich(layer, 'ls-small', rx, 73, 'selalu < 1: tidak ada inversi');

      // ---- pumped
      rich(layer, 'ls-muted', rx, 92, `Dipompa, x = Wτ = ${fixed(x, 1)}:`);
      rich(layer, 'ls-text', rx, 106, `W = x/τ = ${sig(W)} s⁻¹`);
      rich(layer, 'ls-text', rx, 120, `f_{2} = x/(1 + x) = ${sig(f2)}`);
      rich(layer, 'ls-text', rx, 134, four ? `ΔN/N = f_{2} = ${sig(inv)}` : `ΔN/N = 2f_{2} − 1 = ${sig(inv)}`);
      const gColor = g > 0 ? COLORS.gain : g < 0 ? COLORS.loss : COLORS.photon;
      rich(layer, 'ls-text', rx, 148, `g = σ n ΔN/N = ${sig(g)} m⁻¹`, 'start', gColor);

      // inversion bar on -1..1
      const ix = (v: number) => INV.x0 + ((v + 1) / 2) * (INV.x1 - INV.x0);
      layer.append(svgEl('line', { class: 'ls-tick', x1: INV.x0, x2: INV.x1, y1: INV.y + 7, y2: INV.y + 7, style: 'opacity:0.8' }));
      for (const v of [-1, 0, 1]) {
        layer.append(svgEl('line', { class: 'ls-tick', x1: px(ix(v)), x2: px(ix(v)), y1: INV.y - 8, y2: INV.y + 10, style: v === 0 ? 'opacity:0.9' : '' }));
        rich(layer, 'ls-small', ix(v), INV.y + 20, v === 0 ? '0' : v < 0 ? '−1' : '1', 'middle');
      }
      if (inv !== 0) {
        const a = ix(Math.min(0, inv));
        const b = ix(Math.max(0, inv));
        layer.append(svgEl('rect', { x: px(a), y: INV.y - 5, width: px(b - a), height: 10, fill: gColor, 'fill-opacity': 0.85 }));
      }
      rich(layer, 'ls-small', (INV.x0 + INV.x1) / 2, INV.y + 31, 'ΔN/N (kanan dari 0: menguatkan)', 'middle');

      const verdict = inv > 0 ? 'ΔN > 0: menguatkan' : inv < 0 ? 'ΔN < 0: meredam' : 'ΔN = 0: transparan';
      rich(layer, 'ls-strong', rx, 220, verdict, 'start', gColor);
      rich(layer, 'ls-small', rx, 234, four ? 'E_{1} praktis kosong: g > 0 untuk x > 0' : 'Rubi butuh f_{2} > 1/2, yaitu x > 1');

      // ---- legend
      rich(layer, 'ls-small', 8, 279, 'Panah biru: pompa. Garis putus tipis: peluruhan cepat dan emisi spontan (τ).');
      rich(
        layer,
        'ls-small',
        8,
        292,
        four ? 'Putus abu-abu tebal: laser 1064 nm, inframerah tak tampak. Batang: populasi.' : 'Panah merah: laser 694,3 nm, merah tampak. Batang: populasi.',
      );

      const invFormula = four ? `ΔN/N = N<sub>2</sub>/N = f<sub>2</sub> = <b>${sig(inv)}</b>` : `ΔN/N = (N<sub>2</sub> − N<sub>1</sub>)/N = 2f<sub>2</sub> − 1 = <b>${sig(inv)}</b>`;
      readout = {
        formulaHtml:
          `N<sub>2</sub>/N<sub>1</sub> = exp(−ΔE/kT) = exp(−${sig(gapEv, 4)} eV / (k × ${T} K)) = <b>${sigOrSci(ratio)}</b>` +
          `<br>f<sub>2</sub> = x/(1 + x) = ${fixed(x, 1)}/${fixed(1 + x, 1)} = <b>${sig(f2)}</b>,  ${invFormula}` +
          `<br>g = σ n ΔN/N = ${sci(m.crossSection, 2)} m<sup>2</sup> × ${sci(m.density, 3)} m<sup>−3</sup> × ${inv < 0 ? `(${sig(inv)})` : sig(inv)} = <b>${sig(g)} m<sup>−1</sup></b>`,
        items: [
          { label: 'Medium', value: m.name },
          { label: `Panjang gelombang laser (λ, ${visibilityText(m)})`, value: wavelengthNm(m), unit: 'nm' },
          { label: 'Energi foton laser (hν, joule)', value: sci(energy, 4), unit: 'J' },
          { label: 'Energi foton laser (hν, elektronvolt)', value: sig(gapEv, 4), unit: 'eV' },
          { label: `Perbandingan termal N₂/N₁ pada ${T} K`, value: sigOrSci(ratio) },
          { label: 'Parameter pompa (x = Wτ)', value: fixed(x, 1) },
          { label: 'Laju pompa per atom (W = x/τ)', value: sig(W), unit: 's⁻¹' },
          { label: 'Fraksi di tingkat atas (f₂)', value: sig(f2) },
          { label: four ? 'Inversi (N₂/N, E₁ praktis kosong)' : 'Inversi ((N₂ − N₁)/N)', value: sig(inv) },
          { label: 'Koefisien penguatan (g)', value: sig(g), unit: 'm⁻¹' },
        ],
        note:
          `${MEDIA_NOTE} Model tunak dengan pompa seragam dan medan lemah. Populasi di diagram adalah keadaan tunak saat dipompa; perbandingan termal dihitung untuk dua tingkat laser. Bobot statistik tingkat dianggap sama, baik untuk perbandingan termal maupun syarat inversi rubi. ` +
          (four ? 'Pada Nd:YAG nyata tingkat bawah laser E₁ cukup jauh di atas tingkat dasar dan atom di sana cepat turun ke dasar, jadi E₁ praktis kosong, tetapi tidak benar-benar kosong.' : 'Pada rubi tingkat bawah laser adalah tingkat dasar, jadi lebih dari separuh atom harus dipompa ke atas.'),
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
