// Lanjut level: the spreading Gaussian profile of a drop released at x = 0, at the chosen time t (solid) and at t/4
// (dashed, twice as tall and half as wide), its width sigma = sqrt(2 D t), and markers at +-L with the part beyond L shaded.
// Below: the time L^2/(2D) for all four distances, which shows the factor 100 for every factor 10 in distance.
// Mulai replays the spreading from the release to t on fixed axes; the dots are sample particles (seeded one-dimensional walks).
import { diffusionCoefficient, diffusionTime, FLUIDS, fractionBeyond, gaussian, profile, profileWidth, seededRandom } from '../../../core/physics/brownian';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, SEED, join, lengthText, lengthUnit, line, mountSvg, niceBelow, num, pathData, px, rich, sci, sig, stepDigits, timeText, toUm2 } from './view';

export interface ProfileValues {
  size: string;
  /** Time, s. */
  time: number;
  /** Distance L in metres, as the string of the choice. */
  distance: string;
}

/** Hydrodynamic radii (m), rounded typical sizes. */
const SIZES: Record<string, { name: string; radius: number; radiusText: string }> = {
  molecule: { name: 'Molekul kecil', radius: 0.5e-9, radiusText: '0,5 nm' },
  protein: { name: 'Protein', radius: 5e-9, radiusText: '5 nm' },
  virus: { name: 'Virus', radius: 50e-9, radiusText: '50 nm' },
  bacterium: { name: 'Bakteri', radius: 1e-6, radiusText: '1 µm' },
};
const DISTANCES: { value: string; text: string }[] = [
  { value: '1e-5', text: '10 µm' },
  { value: '1e-4', text: '100 µm' },
  { value: '1e-3', text: '1 mm' },
  { value: '1e-2', text: '1 cm' },
];
const WATER = FLUIDS[0];
const GRAPH = { x: 16, y: 46, w: 368, h: 134 };
const CX = GRAPH.x + GRAPH.w / 2;
const BASE = GRAPH.y + GRAPH.h;
const SAMPLES = 240;
const PLAY_SECONDS = 10;
const FIRST = 0.004; // start of the replay, fraction of t (the profile is a spike at t = 0)
const PARTICLES = 70;
const WALK_STEPS = 250;
/** Below this the fraction is written as an upper bound. */
const TINY = 1e-6;

/** Sample particles: a walk in units of sigma(t) over the whole time, and a height as a fraction of the curve above the axis. */
function sampleParticles(): { walk: number[]; height: number }[] {
  const random = seededRandom(SEED);
  return Array.from({ length: PARTICLES }, () => {
    const walk = [0];
    for (let i = 0; i < WALK_STEPS; i += 1) walk.push(walk[i] + gaussian(random) / Math.sqrt(WALK_STEPS));
    return { walk, height: 0.08 + 0.84 * random() };
  });
}

export function createScene(host: HTMLElement): Scene<ProfileValues> {
  const { root, svg } = mountSvg(
    host,
    'Profil konsentrasi berbentuk lonceng yang melebar seiring waktu, dengan lebar sigma dan penanda jarak L, serta tabel waktu difusi untuk empat jarak',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const particles = sampleParticles();
  let current: ProfileValues;
  /** Fraction of the time t while playing; null shows the end. */
  let played: number | null = null;

  function render(): Readout {
    const values = current;
    const size = SIZES[values.size] ?? SIZES.protein;
    const chosen = DISTANCES.find((d) => d.value === values.distance) ?? DISTANCES[1];
    const L = Number(chosen.value);
    const share = played ?? 1;
    const t = values.time * share;
    const tText = num(t, share < 1 && values.time < 100 ? 1 : 0);
    const D = diffusionCoefficient(size.radius, WATER.viscosity);
    const sigma = profileWidth(D, t);
    const beyond = fractionBeyond(D, t, L);
    const travel = diffusionTime(D, L);
    const sigmaText = lengthText(sigma);
    const travelText = timeText(travel);
    const beyondText = beyond < TINY ? 'kurang dari 0,000001' : sig(beyond);

    // horizontal range: four sigma, widened to show L when L is not too far away
    const finalSigma = profileWidth(D, values.time);
    const wanted = 1.15 * L;
    const half = wanted <= 10 * finalSigma ? Math.max(4 * finalSigma, wanted) : 4 * finalSigma;
    const visible = L <= half;
    const gx = (x: number) => CX + (x / half) * (GRAPH.w / 2);
    const top = 1.05 * profile(D, values.time / 4, 0);
    const gy = (c: number) => BASE - Math.min(1, c / top) * GRAPH.h; // the early spike is cut at the top of the graph
    const curve = (time: number, from: number, to: number) => {
      const pts = [];
      for (let i = 0; i <= SAMPLES; i++) {
        const x = from + ((to - from) * i) / SAMPLES;
        pts.push({ x: gx(x), y: gy(profile(D, time, x)) });
      }
      return pts;
    };

    layer.replaceChildren();
    rich(layer, 'bw-strong', 8, 14, `${size.name} (r = ${size.radiusText}) di air, t = ${tText} s`);
    line(layer, 'bw-curve', 10, 25, 26, 25, COLORS.profile);
    rich(layer, 'bw-muted', 31, 28.5, 'konsentrasi saat t');
    line(layer, 'bw-dash', 134, 25, 152, 25, COLORS.earlier);
    rich(layer, 'bw-muted', 157, 28.5, 'saat t/4');
    if (visible) {
      layer.append(svgEl('rect', { x: 212, y: 20, width: 12, height: 9, fill: COLORS.distance, opacity: 0.6 }));
      rich(layer, 'bw-muted', 229, 28.5, 'lebih jauh dari L');
      for (const s of [-1, 1]) {
        const pts = curve(t, s * L, s * half);
        layer.append(svgEl('polygon', { points: [...pts, { x: gx(s * half), y: BASE }, { x: gx(s * L), y: BASE }].map((p) => `${px(p.x)},${px(p.y)}`).join(' '), fill: COLORS.distance, opacity: 0.45 }));
      }
    }
    // axis
    line(layer, 'bw-axis', GRAPH.x, BASE, GRAPH.x + GRAPH.w, BASE);
    const unit = lengthUnit(half);
    const step = niceBelow(half / unit.size / 1.6);
    const count = Math.floor(half / unit.size / step + 1e-9);
    for (let k = -count; k <= count; k++) {
      const x = gx(k * step * unit.size);
      line(layer, 'bw-axis', x, BASE, x, BASE + 4);
      if (Math.abs(x - CX) <= GRAPH.w / 2 - 6) rich(layer, 'bw-small', x, BASE + 14, num(k * step, stepDigits(step)), 'middle');
    }
    rich(layer, 'bw-small', 392, BASE + 26, `posisi x (${unit.unit})`, 'end');
    layer.append(
      svgEl('path', { class: 'bw-dash', d: pathData(curve(t / 4, -half, half)), stroke: COLORS.earlier }),
      svgEl('path', { class: 'bw-curve', d: pathData(curve(t, -half, half)), stroke: COLORS.profile }),
    );
    // sample particles under the curve
    for (const { walk, height } of particles) {
      const at = share * WALK_STEPS;
      const i = Math.min(WALK_STEPS - 1, Math.floor(at));
      const x = (walk[i] + (walk[i + 1] - walk[i]) * (at - i)) * finalSigma;
      if (Math.abs(x) > half) continue;
      layer.append(svgEl('circle', { cx: px(gx(x)), cy: px(BASE - 2 - (BASE - gy(profile(D, t, x)) - 4) * height), r: 1.8, fill: '#facc15', opacity: 0.8 }));
    }
    // sigma, drawn at the height of the curve one sigma from the centre
    const ySigma = gy(profile(D, t, sigma));
    line(layer, 'bw-bar', CX, ySigma, gx(sigma), ySigma);
    line(layer, 'bw-bar', gx(sigma), ySigma - 4, gx(sigma), ySigma + 4);
    line(layer, 'bw-bar', CX, ySigma - 4, CX, ySigma + 4);
    // label right of the bar, moved past the +L marker when that would cross it
    const crossed = visible && gx(L) > gx(sigma) - 5 && gx(L) < gx(sigma) + 16;
    rich(layer, 'bw-text', (crossed ? Math.max(gx(L), gx(sigma)) : gx(sigma)) + 5, ySigma + 1, 'σ');
    rich(layer, 'bw-text', 392, 46, `σ = ${join(sigmaText)}`, 'end');
    // L markers
    if (visible) {
      const close = gx(L) - CX < 16; // one shared label above the peak when the two markers nearly coincide
      for (const s of [-1, 1]) line(layer, 'bw-dash', gx(s * L), GRAPH.y + (close ? 2 : 22), gx(s * L), BASE, COLORS.distance);
      if (close) rich(layer, 'bw-muted', CX, GRAPH.y - 2, '±L', 'middle', COLORS.distance);
      else {
        rich(layer, 'bw-muted', gx(-L), GRAPH.y + 18, '−L', 'middle', COLORS.distance);
        rich(layer, 'bw-muted', gx(L), GRAPH.y + 18, '+L', 'middle', COLORS.distance);
      }
    } else {
      rich(layer, 'bw-muted', 392, 62, `L = ${chosen.text} jauh di luar gambar`, 'end', COLORS.distance);
      rich(layer, 'bw-muted', 392, 75, `(${sig(L / sigma, 3)} kali σ)`, 'end', COLORS.distance);
    }

    // times for the four distances
    rich(layer, 'bw-strong', 8, 226, 'Waktu difusi t = L²/(2D): jarak 10 kali, waktu 100 kali');
    DISTANCES.forEach((d, i) => {
      const x = 8 + i * 97;
      const active = d === chosen;
      layer.append(
        svgEl('rect', { x, y: 234, width: 93, height: 40, rx: 4, fill: active ? COLORS.distance : 'none', 'fill-opacity': 0.2, stroke: active ? COLORS.distance : '#64748b', 'stroke-width': active ? 1.6 : 0.8 }),
      );
      rich(layer, 'bw-muted', x + 46.5, 248, `L = ${d.text}`, 'middle', active ? COLORS.distance : undefined);
      rich(layer, 'bw-text', x + 46.5, 265, join(timeText(diffusionTime(D, Number(d.value)))), 'middle');
    });
    rich(layer, 'bw-small', 8, 290, 'Cairan dianggap diam: tanpa pengadukan dan tanpa aliran.');

    return {
      formulaHtml:
        `D = k<sub>B</sub> T / (6π η r) = <b>${sci(D)} m²/s</b><br>` +
        `σ = √(2 D t) = <b>${join(sigmaText)}</b><br>` +
        `t<sub>L</sub> = L² / (2 D) = ${travel >= 1e4 ? sci(travel) : sig(travel)} s${travelText.unit === 'detik' ? '' : ` = <b>${join(travelText)}</b>`}`,
      items: [
        { label: 'Benda yang berdifusi', value: size.name },
        { label: 'Koefisien difusi (D)', value: sci(D), unit: 'm²/s' },
        { label: 'Koefisien difusi dalam µm²/s', value: sig(toUm2(D)), unit: 'µm²/s' },
        { label: 'Lebar profil (σ)', value: sigmaText.value, unit: sigmaText.unit },
        { label: 'Bagian yang lebih jauh dari L', value: beyondText },
        { label: 'Waktu difusi sejauh L (L²/2D)', value: travelText.value, unit: travelText.unit },
      ],
      note:
        `Waktu difusi naik sebagai kuadrat jarak: 10 kali lebih jauh butuh 100 kali waktu. Pada t = L²/(2D) lebar σ tepat sama dengan L; itu ukuran kasar, bukan saat semua partikel tiba. ` +
        'Jari-jari benda adalah nilai khas yang dibulatkan, dan rumus Stokes–Einstein untuk benda berukuran nanometer hanya perkiraan. Tinggi kurva bersifat relatif: luas di bawah kedua kurva sama. Titik kuning adalah contoh partikel.',
    };
  }

  return {
    update(next: ProfileValues) {
      current = next;
      played = null;
      return render();
    },
    tick(dt) {
      played = Math.min(1, (played ?? FIRST) + dt / PLAY_SECONDS);
      return { ...render(), done: played >= 1 };
    },
    reset() {
      played = null;
    },
    destroy() {
      root.remove();
    },
  };
}
