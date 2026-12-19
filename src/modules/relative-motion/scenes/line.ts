// Dasar level: two cars on one straight road, A behind B by a fixed gap of 100 m. Top panel: velocities seen from the ground.
// Bottom panel: the same situation seen from car B, where B is at rest and A moves with v_AB = v_A - v_B
// (core/physics/relative-motion.ts). Static scene: it redraws when a slider changes. Arrow lengths are proportional
// (2 px per m/s, the same in both panels); the gap is drawn to scale (100 m = 240 px).
import { relativeVelocity1D, timeToMeet } from '../../../core/physics/relative-motion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, carShape, createArrow, mountSvg, placeSubLabel, sig3, signedInt } from './view';

export const GAP = 100; // m, fixed by the spec
const A_X = 80;
const B_X = 320; // 240 px for 100 m
const PX_PER_MS = 2; // arrow length: 2 px per m/s (v_AB ranges from -30 to 60 m/s -> -60 to 120 px)

export interface LineValues {
  /** Speed of A along +x, m/s (0..30). */
  speedA: number;
  /** Signed velocity of B, m/s (negative: towards A). */
  speedB: number;
}

/** Pure physics for this scene. */
export function computeLine({ speedA, speedB }: LineValues) {
  const relative = relativeVelocity1D(speedA, speedB);
  const time = timeToMeet(speedA, speedB, GAP);
  return { relative, time, meetAt: time === null ? null : speedA * time };
}

/** What happens, in words, for the given signs. */
function eventText(speedA: number, speedB: number): string {
  if (speedB > 0) return 'A menyusul B';
  if (speedB === 0) return 'A tiba di B (B diam)';
  return speedA > 0 ? 'A dan B berpapasan' : 'B tiba di A (A diam)';
}

interface Panel {
  carA: SVGGElement;
  carB: SVGGElement;
  letterB: SVGTextElement;
  arrowA: ReturnType<typeof createArrow>;
  arrowB: ReturnType<typeof createArrow>;
  labelA: SVGTextElement;
  labelB: SVGTextElement;
}

export function createScene(host: HTMLElement): Scene<LineValues> {
  const { root, svg } = mountSvg(host, 'Dua mobil di jalan lurus, dilihat dari tanah dan dilihat dari mobil B, dengan panah kecepatan');
  svg.append(svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'Dua mobil di jalan lurus, A di belakang B sejauh 100 m (arah + ke kanan)'));

  function panel(title: string, titleY: number, roadY: number): Panel {
    svg.append(
      svgEl('text', { class: 'rm-strong', x: 10, y: titleY }, title),
      svgEl('rect', { class: 'rm-road', x: 10, y: roadY, width: 380, height: 12 }),
      svgEl('line', { class: 'rm-lane', x1: 14, x2: 386, y1: roadY + 6, y2: roadY + 6 }),
    );
    const dimY = roadY + 24;
    const dim = svgEl('line', { class: 'rm-guide', x1: A_X, x2: B_X, y1: dimY, y2: dimY });
    svg.append(
      dim,
      svgEl('line', { class: 'rm-guide', x1: A_X, x2: A_X, y1: dimY - 5, y2: dimY + 5 }),
      svgEl('line', { class: 'rm-guide', x1: B_X, x2: B_X, y1: dimY - 5, y2: dimY + 5 }),
      svgEl('text', { class: 'rm-muted rm-halo', x: (A_X + B_X) / 2, y: dimY + 4, 'text-anchor': 'middle' }, 'jarak awal 100 m'),
    );
    const carA = carShape(COLORS.a, '#1e3a8a');
    carA.setAttribute('transform', `translate(${A_X} ${roadY})`);
    const carB = carShape(COLORS.b, '#7c2d12');
    const letterA = svgEl('text', { class: 'rm-strong', x: A_X, y: roadY - 7, 'text-anchor': 'middle', style: 'fill:#0b1220;font-size:9px' }, 'A');
    const letterB = svgEl('text', { class: 'rm-strong', x: B_X, y: roadY - 7, 'text-anchor': 'middle', style: 'fill:#0b1220;font-size:9px' }, 'B');
    svg.append(carA, carB, letterA, letterB);
    const arrowA = createArrow(svg, COLORS.a);
    const arrowB = createArrow(svg, COLORS.b);
    const labelA = svgEl('text', { class: 'rm-strong rm-halo' });
    const labelB = svgEl('text', { class: 'rm-strong rm-halo' });
    svg.append(labelA, labelB);
    carB.dataset.roadY = String(roadY);
    return { carA, carB, letterB, arrowA, arrowB, labelA, labelB };
  }

  const ground = panel('Dilihat dari tanah (orang di tepi jalan)', 36, 92);
  const fromB = panel('Dilihat dari mobil B (B dianggap diam)', 150, 206);
  const summary = svgEl('text', { class: 'rm-strong' });
  const detail = svgEl('text', { class: 'rm-muted', x: 200, y: 286, 'text-anchor': 'middle' });
  svg.append(summary, detail);

  let readout: Readout;

  function drawPanel(p: Panel, vA: number, vB: number, subA: string, subB: string) {
    const roadY = Number(p.carB.dataset.roadY);
    const arrowY = roadY - 32;
    const labelY = roadY - 44;
    // B faces the way it drives; a car at rest in this panel keeps the orientation it has on the road
    const facing = Number(p.carB.dataset.facing ?? '1');
    p.carB.setAttribute('transform', `translate(${B_X} ${roadY}) scale(${facing} 1)`);
    const drawnA = p.arrowA.set(A_X, arrowY, A_X + vA * PX_PER_MS, arrowY);
    const drawnB = p.arrowB.set(B_X, arrowY, B_X + vB * PX_PER_MS, arrowY);
    placeSubLabel(p.labelA, 'v', subA, drawnA ? ` = ${signedInt(vA)} m/s` : ' = 0 (diam)', A_X + (drawnA ? (vA * PX_PER_MS) / 2 : 0), labelY, 4, 196);
    placeSubLabel(p.labelB, 'v', subB, drawnB ? ` = ${signedInt(vB)} m/s` : ' = 0 (diam)', B_X + (drawnB ? (vB * PX_PER_MS) / 2 : 0), labelY, 204, 396);
  }

  function update(values: LineValues): Readout {
    const { speedA, speedB } = values;
    const { relative, time, meetAt } = computeLine(values);
    const facing = speedB < 0 ? '-1' : '1';
    ground.carB.dataset.facing = facing;
    fromB.carB.dataset.facing = facing;
    drawPanel(ground, speedA, speedB, 'A', 'B');
    drawPanel(fromB, relative, 0, 'AB', 'B');

    const vAB = ` = ${signedInt(relative)} m/s`;
    if (time !== null && meetAt !== null) {
      placeSubLabel(summary, 'v', 'AB', `${vAB} > 0: ${eventText(speedA, speedB)} setelah ${sig3(time)} s`, 200, 268);
      detail.textContent = speedA > 0 ? `Saat bertemu, A sudah menempuh ${sig3(meetAt)} m dari posisi awalnya.` : 'A diam; B yang menempuh 100 m sampai ke A.';
    } else if (relative === 0) {
      placeSubLabel(summary, 'v', 'AB', ' = 0 m/s: jarak tetap 100 m', 200, 268);
      detail.textContent = speedA === 0 ? 'Kedua mobil diam.' : 'A dan B sama cepat dan searah: A tidak pernah menyusul B.';
    } else {
      placeSubLabel(summary, 'v', 'AB', `${vAB} < 0: jarak makin besar`, 200, 268);
      detail.textContent = speedA > 0 ? 'B menjauh lebih cepat daripada A mengejar: A tidak menyusul B.' : 'A diam dan B menjauh: A tidak menyusul B.';
    }

    const minusB = speedB < 0 ? `(${signedInt(speedB)})` : signedInt(speedB);
    let formulaHtml = `v<sub>AB</sub> = v<sub>A</sub> − v<sub>B</sub> = ${signedInt(speedA)} − ${minusB} = <b>${signedInt(relative)}</b> m/s`;
    if (time !== null) formulaHtml += `<br>t = jarak / v<sub>AB</sub> = 100 / ${signedInt(relative)} = <b>${sig3(time)}</b> s`;
    else formulaHtml += '<br>v<sub>AB</sub> ≤ 0: jarak tidak berkurang, tidak ada waktu bertemu';

    readout = {
      formulaHtml,
      items: [
        { label: 'Laju A (vA, ke kanan)', value: signedInt(speedA), unit: 'm/s' },
        { label: 'Kecepatan B (vB, + ke kanan)', value: signedInt(speedB), unit: 'm/s' },
        { label: 'Kecepatan A relatif terhadap B (vAB)', value: signedInt(relative), unit: 'm/s' },
        { label: 'Jarak awal (tetap)', value: '100', unit: 'm' },
        time !== null
          ? { label: 'Waktu hingga bertemu (t)', value: sig3(time), unit: 's' }
          : { label: 'Waktu hingga bertemu (t)', value: 'tidak bertemu' },
        meetAt !== null
          ? { label: 'Jarak tempuh A sampai bertemu', value: sig3(meetAt), unit: 'm' }
          : { label: 'Jarak tempuh A sampai bertemu', value: '–' },
      ],
      note:
        'Dilihat dari mobil B, B diam dan A bergerak dengan vAB = vA − vB. Jarak 100 m tertutup dengan laju vAB itu, jadi waktunya cukup dihitung di kerangka B. Kalau B datang dari depan (kecepatan negatif), lajunya justru menambah v_AB. Panjang panah sebanding dengan kecepatan (skala sama di kedua panel). Penjumlahan kecepatan seperti ini (Galileo) berlaku untuk laju yang jauh di bawah laju cahaya.',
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
