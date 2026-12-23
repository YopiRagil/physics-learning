// Dasar level: X-rays pass through soft tissue with a bone inside and leave a shadow on the detector.
import { attenuation, halfValueLayer, type PhotonEnergy } from '../../../core/physics/xray';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

interface Values {
  energy: string;
  tissue: number;
  bone: number;
}

const SCALE = 6; // px per cm
const HALF = 135; // half the width of the body, px
const DEPTH = 70; // of the body, px
const BONE = 35; // half the width of the bone, px
const TOP = 158; // height of the top of the body above the detector, px
const SOURCE = 186; // height where the drawn rays start, px

const percent = (share: number): string => (share < 0.0005 ? formatSci(share * 100, 2) : formatNumber(share * 100, share < 0.01 ? 3 : 2));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 218, scale: 1, yaw: 0.14, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Sinar-X menembus jaringan lunak dan tulang lalu membentuk bayangan pada pelat detektor', camera);

  const scene = animatedScene(kit, { energy: '60', tissue: 10, bone: 2 }, (v, time): Readout => {
    const energy = Number(v.energy) as PhotonEnergy;
    const soft = attenuation('tissue', energy);
    const hard = attenuation('bone', energy);
    const throughSoft = Math.exp(-soft * v.tissue);
    const throughBone = Math.exp(-soft * (v.tissue - v.bone) - hard * v.bone);
    const thick = v.tissue * SCALE;
    const boneTop = TOP - ((v.tissue - v.bone) / 2) * SCALE;
    /** Part of the beam left at height y (px). */
    const left = (y: number, inBone: boolean): number => {
      const depth = Math.min(v.tissue, Math.max(0, (TOP - y) / SCALE));
      const crossed = inBone ? Math.min(v.bone, Math.max(0, (boneTop - y) / SCALE)) : 0;
      return Math.exp(-soft * (depth - crossed) - hard * crossed);
    };

    kit.clear();
    if (v.bone > 0) view.box([0, boneTop - (v.bone * SCALE) / 2, 0], [2 * BONE, v.bone * SCALE, DEPTH], '#e7e5e4', { bias: -300 });
    view.box([0, TOP - thick / 2, 0], [2 * HALF, thick, DEPTH], '#b46a62', { opacity: 0.5, bias: -200 });
    for (let ray = 0; ray < 17; ray++) {
      const x = -160 + ray * 20;
      const z = ((ray % 3) - 1) * 22;
      const hitsBody = Math.abs(x) < HALF;
      const inBone = Math.abs(x) < BONE;
      for (let y = SOURCE - ((time * 60 + ray * 7) % 18); y > 4; y -= 18) {
        // The square root keeps weak beams visible; the numbers below are exact.
        const alpha = hitsBody ? Math.sqrt(left(y, inBone)) : 1;
        if (alpha > 0.02) view.line([[x, y + 3, z], [x, y - 3, z]], '#facc15', 3.6, { opacity: Number(alpha.toFixed(2)), bias: 200 });
      }
    }
    const grey = (share: number): string => {
      const level = Math.round(235 - 200 * Math.min(1, share));
      return `rgb(${level}, ${level}, ${level})`;
    };
    /** Part of the film on top of the detector plate. */
    const film = (x0: number, x1: number, fill: string, bias: number) => {
      const z = DEPTH / 2 + 10;
      const corners: Vec3[] = [[x0, 0, -z], [x1, 0, -z], [x1, 0, z], [x0, 0, z]];
      view.face(corners, fill, { stroke: 'none', bias });
    };
    view.box([0, -6, 0], [2 * HALF + 80, 12, DEPTH + 20], '#94a3b8', { bias: -9000 });
    film(-HALF - 40, HALF + 40, grey(1 / Math.max(throughSoft, 0.25)), -8900);
    film(-HALF, HALF, grey(0.7), -8800);
    if (v.bone > 0) film(-BONE, BONE, grey((0.7 * throughBone) / throughSoft), -8700);
    view.label([-HALF, TOP - thick / 2, DEPTH / 2], 'k-text', 'jaringan lunak', { dx: 6, dy: 4, anchor: 'start' });
    if (v.bone > 0) view.label([0, boneTop - (v.bone * SCALE) / 2, DEPTH / 2], 'k-text', 'tulang', { dy: 4 });
    view.paint(kit.layer);
    kit.text(200, 16, `Sinar-X ${v.energy} keV dari atas`, 'k-strong', 'middle');
    kit.text(200, 272, `Sampai: jaringan ${percent(throughSoft)}%, lewat tulang ${percent(throughBone)}%`, 'k-strong', 'middle');
    kit.text(200, 290, 'Bagian terang di foto = sedikit sinar yang sampai', 'k-muted', 'middle');
    return {
      formulaHtml: `I = I₀ e<sup>−μx</sup>: jaringan <b>${percent(throughSoft)}%</b>, lewat tulang <b>${percent(throughBone)}%</b>`,
      items: [
        { label: 'Lewat jaringan lunak saja', value: percent(throughSoft), unit: '%' },
        { label: 'Lewat jaringan dan tulang', value: percent(throughBone), unit: '%' },
        { label: 'Perbandingan (kontras)', value: formatNumber(throughSoft / throughBone, 2), unit: 'kali' },
        { label: 'Tebal paruh jaringan', value: formatFixed(halfValueLayer(soft), 2), unit: 'cm' },
        { label: 'Tebal paruh tulang', value: formatFixed(halfValueLayer(hard), 2), unit: 'cm' },
      ],
      note: 'Hanya untuk belajar fisika, bukan panduan pemeriksaan medis. Hamburan diabaikan dan semua foton dianggap berenergi sama.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => void scene.tick(0), { yaw: 0.3, pitch: [0.15, 0.5] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
