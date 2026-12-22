// Dasar level: X-rays pass through soft tissue with a bone inside and leave a shadow on the detector.
import { attenuation, halfValueLayer, type PhotonEnergy } from '../../../core/physics/xray';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

interface Values {
  energy: string;
  tissue: number;
  bone: number;
}

const SCALE = 6.4;
const TOP = 50;
const LEFT = 60;
const RIGHT = 340;
const BONE = { from: 165, to: 235 };
const DETECTOR = 232;

const percent = (share: number): string => (share < 0.0005 ? formatSci(share * 100, 2) : formatNumber(share * 100, share < 0.01 ? 3 : 2));

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createKit(host, 'Sinar-X menembus jaringan lunak dan tulang lalu membentuk bayangan pada detektor');

  return animatedScene(kit, { energy: '60', tissue: 10, bone: 2 }, (v, time): Readout => {
    const energy = Number(v.energy) as PhotonEnergy;
    const soft = attenuation('tissue', energy);
    const hard = attenuation('bone', energy);
    const throughSoft = Math.exp(-soft * v.tissue);
    const throughBone = Math.exp(-soft * (v.tissue - v.bone) - hard * v.bone);
    const bottom = TOP + v.tissue * SCALE;
    const boneTop = TOP + ((v.tissue - v.bone) / 2) * SCALE;
    const boneBottom = boneTop + v.bone * SCALE;
    /** Part of the beam left at height y (px). */
    const left = (y: number, inBone: boolean): number => {
      const depth = Math.min(v.tissue, Math.max(0, (y - TOP) / SCALE));
      const crossed = inBone ? Math.min(v.bone, Math.max(0, (y - boneTop) / SCALE)) : 0;
      return Math.exp(-soft * (depth - crossed) - hard * crossed);
    };

    kit.clear();
    kit.rect(LEFT, TOP, RIGHT - LEFT, v.tissue * SCALE, '#7c4a45', '#d6a49d', 8);
    kit.rect(BONE.from, boneTop, BONE.to - BONE.from, boneBottom - boneTop, '#e7e5e4', '#fafaf9', 4);
    for (let ray = 0; ray < 17; ray++) {
      const x = 40 + ray * 20;
      const hitsBody = x > LEFT && x < RIGHT;
      const inBone = x > BONE.from && x < BONE.to;
      for (let y = 24 + ((time * 60 + ray * 7) % 18); y < DETECTOR; y += 18) {
        // The square root keeps weak beams visible; the numbers below are exact.
        const alpha = hitsBody ? Math.sqrt(left(y, inBone)) : 1;
        if (alpha > 0.02) kit.circle(x, y, 2.6, `rgba(250, 204, 21, ${alpha.toFixed(2)})`, `rgba(15, 23, 42, ${(alpha * 0.8).toFixed(2)})`);
      }
    }
    const shade = (share: number): string => {
      const grey = Math.round(235 - 200 * Math.min(1, share));
      return `rgb(${grey}, ${grey}, ${grey})`;
    };
    kit.rect(LEFT - 40, DETECTOR, RIGHT - LEFT + 80, 24, shade(1 / Math.max(throughSoft, 0.25)), '#94a3b8', 0);
    kit.rect(LEFT, DETECTOR, RIGHT - LEFT, 24, shade(0.7), 'none', 0);
    if (v.bone > 0) kit.rect(BONE.from, DETECTOR, BONE.to - BONE.from, 24, shade((0.7 * throughBone) / throughSoft), 'none', 0);
    kit.text(200, 16, `Sinar-X ${v.energy} keV dari atas`, 'k-strong', 'middle');
    kit.text(LEFT + 8, bottom + 14, 'jaringan lunak', 'k-text');
    if (v.bone > 0) kit.text(200, bottom + 14, 'tulang di tengah', 'k-text', 'middle');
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
}
