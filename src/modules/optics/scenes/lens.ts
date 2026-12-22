// Lanjut level: ray diagram of a thin lens or a spherical mirror with the three principal rays. The picture follows
// imageOf() (1/f = 1/s + 1/s', M = -s'/s) exactly; rays and the image are clipped to the stage. Light comes from the left.
import { imageOf } from '../../../core/physics/optics';
import type { ImageResult, OpticKind } from '../../../core/physics/optics';
import { formatFixed } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, clipSegment, mountSvg } from './view';

const EX = 200; // x of the lens or mirror
const AY = 150; // y of the principal axis
const K = 6; // pixels per cm, both directions
const HALF = 76; // half-height of the drawn lens or mirror, px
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

  const elementLayer = svgEl('g');
  const markerLayer = svgEl('g');
  const legendRay2 = svgEl('text', { class: 'op-muted', x: 153, y: 292 });
  const rayLayer = svgEl('g');
  const objectArrow = svgEl('polygon', { fill: COLORS.object });
  const imageArrow = svgEl('polygon', { fill: COLORS.image, stroke: COLORS.image, 'stroke-width': 1 });
  const objectLabel = svgEl('text', { class: 'op-muted op-halo', 'text-anchor': 'middle' }, 'benda');
  const imageLabel = svgEl('text', { class: 'op-muted op-halo', 'text-anchor': 'middle' }, 'bayangan');
  const titleLabel = svgEl('text', { class: 'op-strong', x: 10, y: 16 });
  const detailLabel = svgEl('text', { class: 'op-text', x: 10, y: 31 });
  const natureLabel = svgEl('text', { class: 'op-strong', x: 390, y: 16, 'text-anchor': 'end', fill: COLORS.image });
  const noteLabel = svgEl('text', { class: 'op-muted', x: 390, y: 31, 'text-anchor': 'end' });

  const legend = [
    ['① sejajar sumbu', COLORS.ray1, 10],
    ['', COLORS.ray2, 140],
    ['③ lewat fokus', COLORS.ray3, 262],
  ] as const;
  const legendNodes = legend.flatMap(([text, color, x]) => [
    svgEl('rect', { x, y: 284, width: 9, height: 9, fill: color }),
    svgEl('text', { class: 'op-muted', x: x + 13, y: 292 }, text),
  ]);

  svg.append(
    svgEl('line', { class: 'op-axis', x1: 0, y1: AY, x2: 400, y2: AY }),
    elementLayer, rayLayer, objectArrow, imageArrow, markerLayer, objectLabel, imageLabel,
    titleLabel, detailLabel, natureLabel, noteLabel, ...legendNodes, legendRay2,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: LensValues;
  let calc!: ImageResult;

  function line(color: string, x0: number, y0: number, x1: number, y1: number, dashed = false): void {
    const seg = clipSegment(x0, y0, x1, y1);
    if (!seg) return;
    rayLayer.append(svgEl('line', {
      x1: seg[0].toFixed(1), y1: seg[1].toFixed(1), x2: seg[2].toFixed(1), y2: seg[3].toFixed(1),
      stroke: color, 'stroke-width': 1.6, 'stroke-linecap': 'round', ...(dashed ? { 'stroke-dasharray': '4 3', opacity: 0.8 } : {}),
    }));
  }

  function drawElement(): void {
    elementLayer.replaceChildren();
    markerLayer.replaceChildren();
    const kind = values.device as OpticKind;
    const stroke = { fill: 'none', stroke: COLORS.glass, 'stroke-width': 2.5, 'stroke-linejoin': 'round' };
    if (kind === 'convexLens') {
      elementLayer.append(svgEl('path', { ...stroke, d: `M ${EX} ${AY - HALF} Q ${EX + 15} ${AY} ${EX} ${AY + HALF} Q ${EX - 15} ${AY} ${EX} ${AY - HALF} Z`, fill: COLORS.glass, 'fill-opacity': 0.18 }));
    } else if (kind === 'concaveLens') {
      elementLayer.append(svgEl('path', { ...stroke, d: `M ${EX - 8} ${AY - HALF} L ${EX + 8} ${AY - HALF} Q ${EX} ${AY} ${EX + 8} ${AY + HALF} L ${EX - 8} ${AY + HALF} Q ${EX} ${AY} ${EX - 8} ${AY - HALF} Z`, fill: COLORS.glass, 'fill-opacity': 0.18 }));
    } else {
      const bulge = kind === 'concaveMirror' ? 8 : -8; // the reflecting surface faces left
      elementLayer.append(svgEl('path', { ...stroke, stroke: '#cbd5e1', 'stroke-width': 3, d: `M ${EX - bulge} ${AY - HALF} Q ${EX + bulge} ${AY} ${EX - bulge} ${AY + HALF}` }));
      for (let y = AY - HALF + 6; y < AY + HALF; y += 12) {
        elementLayer.append(svgEl('line', { x1: EX + 2, y1: y, x2: EX + 10, y2: y + 6, stroke: 'var(--c-stage-muted)', 'stroke-width': 1 }));
      }
    }
    const f = calc.f;
    const mark = (x: number, text: string): void => {
      markerLayer.append(
        svgEl('line', { x1: x, y1: AY - 4, x2: x, y2: AY + 4, stroke: 'var(--c-stage-text)', 'stroke-width': 1.5 }),
        svgEl('text', { class: 'op-muted op-halo', x, y: AY + 16, 'text-anchor': 'middle' }, text),
      );
    };
    if (kind === 'convexLens' || kind === 'concaveLens') {
      mark(EX - f * K, 'F');
      mark(EX + f * K, 'F′');
    } else {
      // Mirror: focus at distance |f| from the mirror; on the light side for a concave mirror, behind for a convex one.
      const sideSign = f > 0 ? -1 : 1;
      mark(EX + sideSign * Math.abs(f) * K, 'F');
      mark(EX + sideSign * 2 * Math.abs(f) * K, 'C');
    }
  }

  function drawRays(): void {
    rayLayer.replaceChildren();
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

    const image = calc.atInfinity ? null : { x: EX + (mirror ? -1 : 1) * calc.sPrime * K, y: AY - calc.hImage * K };
    hits.forEach((hit, i) => {
      line(hit.color, tip.x, tip.y, EX, hit.y);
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
      line(hit.color, EX, hit.y, EX + (dx / len) * FAR, hit.y + (dy / len) * FAR);
      if (image && !calc.real) line(hit.color, EX, hit.y, image.x, image.y, true); // virtual image: dashed extension behind the element
    });

    objectArrow.setAttribute('points', arrowPoints(tip.x, AY, tip.x, tip.y, 3));
    objectLabel.setAttribute('x', tip.x.toFixed(1));
    objectLabel.setAttribute('y', Math.max(48, tip.y - 8).toFixed(1));
    // Image arrow: only when it fits in the picture.
    const fits = image !== null && image.x > 4 && image.x < 396 && image.y > 40 && image.y < 292;
    if (image && fits) {
      imageArrow.setAttribute('points', arrowPoints(image.x, AY, image.x, image.y, 3));
      imageArrow.setAttribute('fill-opacity', calc.real ? '1' : '0.35');
      imageArrow.setAttribute('stroke-dasharray', calc.real ? '' : '3 2');
      imageLabel.setAttribute('x', Math.min(370, Math.max(30, image.x)).toFixed(1));
      const objectLabelY = Math.max(48, tip.y - 8);
      let imageLabelY = image.y < AY ? Math.max(48, image.y - 8) : Math.min(276, image.y + 14);
      // A virtual image can stand right next to the object: put its label on the line above so both stay readable.
      if (Math.abs(image.x - tip.x) < 46 && Math.abs(imageLabelY - objectLabelY) < 11) {
        imageLabelY = objectLabelY >= 59 ? objectLabelY - 11 : objectLabelY + 11;
      }
      imageLabel.setAttribute('y', imageLabelY.toFixed(1));
      imageLabel.setAttribute('visibility', 'visible');
    } else {
      imageArrow.setAttribute('points', '');
      imageLabel.setAttribute('visibility', 'hidden');
    }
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
      const offScreen = imageArrow.getAttribute('points') === '';
      noteLabel.textContent = offScreen ? 'bayangan di luar gambar' : `M = ${signed(calc.magnification, 2)}`;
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
      drawElement();
      drawRays();
      drawLabels();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
