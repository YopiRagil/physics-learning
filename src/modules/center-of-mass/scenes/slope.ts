// Dasar level: a block on a tilted board. It tips when the vertical line through its centre of mass leaves the base.
import { baseMargin, tippingAcceleration, tippingAngle } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

interface Values {
  base: number;
  height: number;
  slope: number;
}

const DEG = Math.PI / 180;
/** Pixels per centimetre. */
const SCALE = 2.6;
const PIVOT = { x: 100, y: 245 };
/** Distance along the board from the pivot to the lower edge of the block, px. */
const EDGE = 130;
const SLOW_MOTION = 0.3;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createKit(host, 'Balok di atas papan miring dengan titik berat dan garis tegak lurus ke bawah');
  let v: Values = { base: 10, height: 20, slope: 20 };
  let tip = 0;
  let speed = 0;

  const slope = () => v.slope * DEG;
  const difference = () => v.slope - tippingAngle(v.base, v.height) / DEG;
  const tips = () => difference() > 1e-9;

  const draw = (): Readout => {
    const a = slope();
    const turned = a + tip;
    const b = v.base * SCALE;
    const h = v.height * SCALE;
    const corner = { x: PIVOT.x + EDGE * Math.cos(a), y: PIVOT.y - EDGE * Math.sin(a) };
    const at = (along: number, up: number) => ({
      x: corner.x + along * Math.cos(turned) - up * Math.sin(turned),
      y: corner.y - along * Math.sin(turned) - up * Math.cos(turned),
    });
    const outline = [at(0, 0), at(b, 0), at(b, h), at(0, h)].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ');
    const centre = at(b / 2, h / 2);
    const falling = tips();
    const colour = falling ? '#f87171' : '#4ade80';
    const margin = baseMargin(v.base, v.height, a);
    const critical = tippingAngle(v.base, v.height) / DEG;

    kit.clear();
    kit.line(20, PIVOT.y, 380, PIVOT.y, '#64748b', 2);
    kit.line(PIVOT.x, PIVOT.y, PIVOT.x + 250 * Math.cos(a), PIVOT.y - 250 * Math.sin(a), '#a16207', 5);
    kit.path(`M ${outline} Z`, '#93c5fd', 1.5, '#1e40af');
    kit.line(centre.x, centre.y, centre.x, PIVOT.y, colour, 2, '5 4');
    kit.circle(centre.x, centre.y, 5, '#facc15', '#0f172a');
    kit.circle(corner.x, corner.y, 4, colour);
    kit.text(centre.x + 9, centre.y + 4, 'titik berat', 'k-text');
    kit.text(PIVOT.x - 8, PIVOT.y - 8, `${v.slope}°`, 'k-strong', 'end');
    const state = Math.abs(difference()) <= 1e-9 ? 'Tepat di batas terguling' : falling ? 'Garis berat keluar dari alas: terguling' : 'Garis berat masih di dalam alas: stabil';
    kit.text(200, 272, state, 'k-strong', 'middle', colour);
    kit.text(200, 290, `sudut kritis ${formatFixed(critical, 1)}°`, 'k-muted', 'middle');
    return {
      formulaHtml: `tan θ<sub>kritis</sub> = b / h = ${v.base} / ${v.height}, θ<sub>kritis</sub> = <b>${formatFixed(critical, 2)}°</b>`,
      items: [
        { label: 'Sudut kritis', value: formatFixed(critical, 2), unit: '°' },
        { label: 'Kemiringan papan', value: formatNumber(v.slope, 0), unit: '°' },
        { label: 'Jarak garis berat ke tepi bawah alas', value: formatFixed(margin, 2), unit: 'cm' },
        { label: 'Tinggi titik berat dari alas', value: formatFixed(v.height / 2, 1), unit: 'cm' },
      ],
      note: falling
        ? 'Tekan Mulai untuk melihat balok terguling (gerak lambat). Animasi berhenti saat sisi balok menyentuh papan.'
        : 'Papan dianggap cukup kasar, jadi balok tidak tergelincir. Jarak positif berarti garis berat masih di dalam alas.',
      done: !falling || tip >= Math.PI / 2,
    };
  };

  const restart = () => {
    tip = 0;
    speed = 0;
  };

  return {
    update(values) {
      v = values;
      restart();
      return draw();
    },
    tick(dt) {
      if (!tips()) return draw();
      if (tip >= Math.PI / 2) restart();
      const step = (dt * SLOW_MOTION) / 20;
      for (let i = 0; i < 20; i++) {
        speed += tippingAcceleration(v.base / 100, v.height / 100, slope(), tip) * step;
        tip = Math.min(Math.PI / 2, tip + speed * step);
      }
      return draw();
    },
    reset() {
      restart();
      draw();
    },
    destroy: kit.destroy,
  };
}
