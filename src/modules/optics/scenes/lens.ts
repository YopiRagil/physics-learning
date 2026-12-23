// Lanjut level: ray diagram of a thin lens or a spherical mirror with the three principal rays. The picture follows
// imageOf() (1/f = 1/s + 1/s', M = -s'/s) exactly; rays and the image are clipped to the stage. Light comes from the left.
// In 3D the lens or mirror is a round body around the axis; all rays lie in the upright plane through the axis (z = 0).
import { imageOf } from '../../../core/physics/optics';
import type { ImageResult, OpticKind } from '../../../core/physics/optics';
import { formatFixed } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, beam, clipSegment, mountSvg } from './view';
import type { Vec } from './view';

const EX = 200; // x of the lens or mirror
const AY = 150; // y of the principal axis
const K = 6; // pixels per cm, both directions
const HALF = 76; // radius of the drawn lens or mirror, px
const FAR = 900;

export interface LensValues {
  /** 'convexLens' | 'concaveLens' | 'concaveMirror' | 'convexMirror' */
  device: string;
  /** Magnitude of the focal length, cm. */
  focal: number;
  /** Object distance, cm. */
  distance: number;
  /** Object height, cm. */
  height: number;
}

const NAMES: Record<OpticKind, string> = {
  convexLens: 'Lensa cembung',
  concaveLens: 'Lensa cekung',
  concaveMirror: 'Cermin cekung',
  convexMirror: 'Cermin cembung',
};

/** Pure physics for this scene: lengths in cm. */
export function computeLens({ device, focal, distance, height }: LensValues): ImageResult {
  return imageOf({ kind: device as OpticKind, focal, s: distance, h: height });
}

const signed = (v: number, d = 1): string => `${v < 0 ? '−' : '+'}${formatFixed(Math.abs(v), d)}`;
const plain = (v: number, d = 1): string => (v < 0 ? `−${formatFixed(-v, d)}` : formatFixed(v, d));

export function createScene(host: HTMLElement): Scene<LensValues> {
  const { root, svg } = mountSvg(host, 'Diagram sinar pada lensa atau cermin dengan benda, tiga sinar istimewa, dan bayangan');

  const legendRay2 = svgEl('text', { class: 'op-muted op-halo', x: 153, y: 292 });
  const titleLabel = svgEl('text', { class: 'op-strong op-halo', x: 10, y: 16 });
  const detailLabel = svgEl('text', { class: 'op-text op-halo', x: 10, y: 31 });
  const natureLabel = svgEl('text', { class: 'op-strong op-halo', x: 390, y: 16, 'text-anchor': 'end', fill: COLORS.image });
  const noteLabel = svgEl('text', { class: 'op-muted op-halo', x: 390, y: 31, 'text-anchor': 'end' });

  const legend = [
    ['① sejajar sumbu', COLORS.ray1, 10],
    ['', COLORS.ray2, 140],
    ['③ lewat fokus', COLORS.ray3, 262],
  ] as const;
  const legendNodes = legend.flatMap(([text, color, x]) => [
    svgEl('rect', { x, y: 284, width: 9, height: 9, fill: color }),
    svgEl('text', { class: 'op-muted op-halo', x: x + 13, y: 292 }, text),
  ]);

  svg.append(
    titleLabel, detailLabel, natureLabel, noteLabel, ...legendNodes, legendRay2,
  );

  const picture = createPicture3d(svg, { cx: EX, cy: AY, scale: 1, yaw: 0.24, pitch: 0.18 }, (view) => {
    view.line([[-196, 0, 0], [196, 0, 0]], '#94a3b8', 1, { bias: 100 });
    drawElement(view);
    drawRays(view);
  }, 'op-halo', { yaw: 0.45, pitch: [0.1, 0.6] });

  // Assigned by the first update(), before anything is drawn.
  let values!: LensValues;
  let calc!: ImageResult;

  /** World point of a point in the flat ray diagram (stage px, y down). */
  const flat = (x: number, y: number): Vec => ({ x: x - EX, y: AY - y });

  function line(view: View3d, color: string, x0: number, y0: number, x1: number, y1: number, dashed = false): void {
    const seg = clipSegment(x0, y0, x1, y1);
    if (seg) beam(view, flat(seg[0], seg[1]), flat(seg[2], seg[3]), color, dashed ? '4 3' : undefined);
  }

  /** Round surface around the axis: x(r) for r from 0 to HALF, drawn as rings of small faces. */
  function dome(view: View3d, profile: (part: number) => number, color: string, opacity: number, bias: number): void {
    const [rings, sectors] = [3, 20];
    const at = (part: number, i: number): Vec3 => {
      const angle = (2 * Math.PI * i) / sectors;
      return [profile(part), HALF * part * Math.cos(angle), HALF * part * Math.sin(angle)];
    };
    for (let k = 0; k < rings; k += 1) {
      for (let i = 0; i < sectors; i += 1) {
        const light = 0.85 + 0.3 * Math.cos((2 * Math.PI * (i + 0.5)) / sectors) * ((k + 1) / rings);
        view.face([at(k / rings, i), at((k + 1) / rings, i), at((k + 1) / rings, i + 1), at(k / rings, i + 1)], shade(color, light), { opacity, bias });
      }
    }
    view.line(Array.from({ length: 41 }, (_, i) => at(1, i / 2)), color, 1.8, { bias: bias + 1 });
  }

  function drawElement(view: View3d): void {
    const kind = values.device as OpticKind;
    if (kind === 'convexLens' || kind === 'concaveLens') {
      const thickness = kind === 'convexLens' ? (part: number) => 8 * (1 - part ** 2) : (part: number) => 4 + 4 * part ** 2;
      dome(view, thickness, COLORS.glass, 0.16, -200);
      dome(view, (part) => -thickness(part), COLORS.glass, 0.16, -100);
    } else {
      const bulge = kind === 'concaveMirror' ? 8 : -8; // the reflecting surface faces left
      dome(view, (part) => 5 - bulge * part ** 2, '#475569', 1, -200);
      dome(view, (part) => -bulge * part ** 2, '#cbd5e1', 0.85, -100);
    }
    const f = calc.f;
    const mark = (x: number, text: string): void => {
      view.line([[x, -4, 0], [x, 4, 0]], '#e2e8f0', 1.6, { bias: 320 });
      view.label([x, 0, 0], 'op-muted', text, { dy: 16 });
    };
    if (kind === 'convexLens' || kind === 'concaveLens') {
      mark(-f * K, 'F');
      mark(f * K, 'F′');
    } else {
      // Mirror: focus at distance |f| from the mirror; on the light side for a concave mirror, behind for a convex one.
      const sideSign = f > 0 ? -1 : 1;
      mark(sideSign * Math.abs(f) * K, 'F');
      mark(sideSign * 2 * Math.abs(f) * K, 'C');
    }
  }

  /** Solid arrow standing on the axis at x with its tip at height `tip` (negative: upside down). */
  function solidArrow(view: View3d, x: number, tip: number, color: string, opacity?: number): void {
    const length = Math.abs(tip);
    if (length < 0.5) return;
    const up = Math.sign(tip);
    const head = Math.min(11, length * 0.6);
    const half = Math.min(6, length * 0.45); // a small image keeps the shape of an arrow
    view.box([x, (up * (length - head)) / 2, 0], [half * 0.7, length - head, half], color, { opacity, bias: 330 });
    view.prism([[x - half, up * (length - head)], [x + half, up * (length - head)], [x, tip]], 0, half * 1.3, color, { opacity, bias: 331 });
  }

  /** The image and its place in the flat ray diagram; `fits` is false when it lies outside the picture. */
  function imagePlace(): { x: number; y: number; fits: boolean } | null {
    if (calc.atInfinity) return null;
    const x = EX + (calc.mirror ? -1 : 1) * calc.sPrime * K;
    const y = AY - calc.hImage * K;
    return { x, y, fits: x > 4 && x < 396 && y > 40 && y < 292 };
  }

  function drawRays(view: View3d): void {
    const { f, mirror } = calc;
    const s = values.distance;
    const h = values.height;
    const tip = { x: EX - s * K, y: AY - h * K };
    const dirX = mirror ? -1 : 1; // direction of travel after the element
    const hits = [
      { y: tip.y, color: COLORS.ray1 }, // 1: parallel to the axis
      { y: AY, color: COLORS.ray2 }, // 2: through the centre of the lens or the vertex of the mirror
    ];
    if (!calc.atInfinity) hits.push({ y: AY - ((-h * f) / (s - f)) * K, color: COLORS.ray3 }); // 3: through (or towards) the focus

    const image = imagePlace();
    hits.forEach((hit, i) => {
      line(view, hit.color, tip.x, tip.y, EX, hit.y);
      let dx: number;
      let dy: number;
      if (i === 2) {
        dx = dirX;
        dy = 0; // ray 3 leaves parallel to the axis
      } else if (image) {
        const sign = calc.real ? 1 : -1; // real: towards the image tip; virtual: away from it
        dx = sign * (image.x - EX);
        dy = sign * (image.y - hit.y);
      } else {
        // Image at infinity: every ray leaves parallel to ray 2 (which goes through the centre or is mirrored at the vertex).
        dx = dirX * s * K;
        dy = h * K;
      }
      const len = Math.hypot(dx, dy) || 1;
      line(view, hit.color, EX, hit.y, EX + (dx / len) * FAR, hit.y + (dy / len) * FAR);
      if (image && !calc.real) line(view, hit.color, EX, hit.y, image.x, image.y, true); // virtual image: dashed extension behind the element
    });

    solidArrow(view, tip.x - EX, AY - tip.y, COLORS.object);
    view.label([tip.x - EX, AY - tip.y, 0], 'op-muted', 'benda', { dy: -8 });
    // Image arrow: only when it fits in the picture.
    if (!image?.fits) return;
    solidArrow(view, image.x - EX, AY - image.y, COLORS.image, calc.real ? undefined : 0.45);
    let below = image.y < AY ? Math.max(48 - image.y, -8) : Math.min(276 - image.y, 14); // label distance under the tip, px
    // A virtual image can stand right next to the object: put its label on the line above so both stay readable.
    if (Math.abs(image.x - tip.x) < 46 && Math.abs(image.y + below - (tip.y - 8)) < 11) below = tip.y - image.y - (tip.y - 8 >= 59 ? 19 : -3);
    view.label([image.x - EX, AY - image.y, 0], 'op-muted', 'bayangan', { dy: below });
  }

  function drawLabels(): void {
    const kind = values.device as OpticKind;
    legendRay2.textContent = calc.mirror ? '② ke puncak cermin' : '② lewat pusat lensa';
    titleLabel.textContent = `${NAMES[kind]}, f = ${signed(calc.f)} cm`;
    detailLabel.textContent = calc.atInfinity
      ? `s = ${formatFixed(values.distance, 1)} cm, s′ = ∞`
      : `s = ${formatFixed(values.distance, 1)} cm, s′ = ${plain(calc.sPrime)} cm`;
    if (calc.atInfinity) {
      natureLabel.textContent = 'bayangan di tak hingga';
      noteLabel.textContent = 'benda tepat di fokus';
    } else {
      natureLabel.textContent = `${calc.real ? 'nyata' : 'maya'}, ${calc.upright ? 'tegak' : 'terbalik'}, ${calc.size}`;
      noteLabel.textContent = imagePlace()?.fits ? `M = ${signed(calc.magnification, 2)}` : 'bayangan di luar gambar';
    }
  }

  function readout(): Readout {
    const f = signed(calc.f);
    const s = formatFixed(values.distance, 1);
    let formulaHtml: string;
    if (calc.atInfinity) {
      formulaHtml = `1/f = 1/s + 1/s′ → 1/${plain(calc.f)} = 1/${s} + 1/s′ → 1/s′ = 0 → s′ = <b>tak hingga</b>`;
    } else {
      formulaHtml =
        '1/f = 1/s + 1/s′,   M = −s′ / s = h′ / h<br>' +
        `1/${plain(calc.f)} = 1/${s} + 1/s′ → s′ = <b>${plain(calc.sPrime, 2)}</b> cm,   M = −(${plain(calc.sPrime, 2)}) / ${s} = <b>${signed(calc.magnification, 2)}</b>`;
    }
    const kind = values.device as OpticKind;
    const items = [
      { label: 'Alat', value: NAMES[kind], unit: '' },
      { label: 'Jarak fokus (f)', value: f, unit: 'cm' },
      { label: 'Jarak benda (s)', value: s, unit: 'cm' },
      { label: 'Tinggi benda (h)', value: formatFixed(values.height, 1), unit: 'cm' },
      { label: 'Jarak bayangan (s′)', value: calc.atInfinity ? 'tak hingga' : plain(calc.sPrime, 2), unit: calc.atInfinity ? '' : 'cm' },
      { label: 'Perbesaran (M)', value: calc.atInfinity ? '-' : signed(calc.magnification, 2), unit: '' },
      { label: 'Tinggi bayangan (|h′|)', value: calc.atInfinity ? '-' : formatFixed(Math.abs(calc.hImage), 2), unit: calc.atInfinity ? '' : 'cm' },
      { label: 'Sifat bayangan', value: calc.atInfinity ? 'tidak terbentuk' : `${calc.real ? 'nyata' : 'maya'}, ${calc.upright ? 'tegak' : 'terbalik'}, ${calc.size}`, unit: '' },
    ];
    let note = 'Tanda: f positif untuk lensa cembung dan cermin cekung, negatif untuk lensa cekung dan cermin cembung. s′ positif bila bayangan nyata (sinar benar-benar berpotongan) dan negatif bila maya (hanya perpanjangan sinar, digambar putus-putus). M negatif berarti terbalik.';
    if (calc.atInfinity) note += ' Benda tepat di fokus: sinar keluar sejajar, jadi tidak ada titik perpotongan dan bayangan berada di tak hingga.';
    else if (!calc.converging) note += ' Lensa cekung dan cermin cembung selalu membentuk bayangan maya, tegak, dan diperkecil.';
    else if (calc.real) note += ' Benda berada di luar fokus, jadi bayangannya nyata dan terbalik. Bayangan nyata dapat ditangkap layar.';
    else note += ' Benda berada di dalam fokus, jadi bayangannya maya, tegak, dan diperbesar (cara kerja kaca pembesar).';
    note += ' Skala gambar 6 piksel per cm; bagian di luar panggung dipotong.';
    return { formulaHtml, items, note, done: true };
  }

  return {
    update(next: LensValues): Readout {
      values = next;
      calc = computeLens(values);
      picture.redraw();
      drawLabels();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
