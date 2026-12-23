// Menengah level: appliances in parallel behind one MCB; the total current is compared with the breaker rating.
import { MAINS_VOLTAGE, loadCurrent } from '../../../core/physics/household';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { APPLIANCES } from './data';
import { drawAppliance } from './models';

export interface CircuitValues {
  led: string;
  iron: string;
  pump: string;
  ac: string;
  extra: number;
  mcb: string;
}

interface House {
  branches: { id: string; name: string; watts: number; on: boolean }[];
  rating: number;
  tripped: boolean;
}

const MCB_X = -126;

export function createScene(host: HTMLElement): Scene<CircuitValues> {
  const kit = createKit(host, 'Instalasi rumah: alat tersambung paralel pada 220 volt di belakang satu MCB');
  let readout: Readout;
  let house: House | null = null;
  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  // the installation hangs on a wall: live wire above, neutral wire below, one appliance per branch
  const picture = createPicture3d(svg, { cx: 200, cy: 142, scale: 1, yaw: 0.14, pitch: 0.14 }, (view) => {
    if (!house) return;
    const { branches, rating, tripped } = house;
    const live = tripped ? '#64748b' : '#facc15';
    const [top, bottom, shelf] = [78, -76, -22];
    view.box([0, 0, -16], [378, 192, 6], '#1b2a3d', { bias: BEHIND });
    view.line([[-184, top, 0], [MCB_X, top, 0]], '#facc15', 4);
    view.line([[MCB_X, top, 0], [180, top, 0]], live, 4);
    view.line([[-184, bottom, 0], [180, bottom, 0]], '#94a3b8', 4);
    view.label([-184, top, 0], 'k-strong', `${MAINS_VOLTAGE} V`, { dy: -13, anchor: 'start' });
    // breaker: the lever points up when it is closed and down after it tripped
    view.box([MCB_X, top, 2], [64, 30, 20], tripped ? '#f87171' : '#4ade80', { bias: 20 });
    view.box([MCB_X + 22, top + (tripped ? -5 : 5), 16], [8, 11, 9], '#0f172a', { bias: 40 });
    view.label([MCB_X - 7, top, 12], 'k-strong', `MCB ${rating} A`, { dy: 4 });
    view.label([MCB_X, top - 15, 12], 'k-strong', tripped ? 'PUTUS' : 'tersambung', { dy: 14, fill: tripped ? '#f87171' : '#4ade80' });
    branches.forEach((b, i) => {
      const x = -48 + i * 54;
      const flows = b.on && !tripped;
      const wire = { dash: b.on ? undefined : '4 4', bias: -20 };
      view.line([[x, top, 0], [x, shelf + 8, 0]], flows ? '#facc15' : '#64748b', 2.4, wire);
      view.line([[x, shelf, 0], [x, bottom, 0]], flows ? '#facc15' : '#64748b', 2.4, wire);
      view.box([x, shelf - 2, 2], [46, 4, 28], '#475569', { bias: -5 });
      drawAppliance(view, b.id, [x, shelf, 2], flows);
      view.label([x, top, 0], 'k-strong', `${b.watts} W`, { dy: -7 });
      view.label([x, shelf - 4, 16], flows ? 'k-text' : 'k-muted', b.name, { dy: 13 });
      view.label([x, bottom, 0], 'k-text', flows ? `${formatFixed(loadCurrent(b.watts), 2)} A` : '0 A', { dy: 17 });
    });
  }, 'k-halo', { yaw: 0.3, pitch: [0.05, 0.35] });
  return {
    update(values: CircuitValues) {
      const branches = (['led', 'iron', 'pump', 'ac'] as const).map((id) => ({ id: id as string, ...APPLIANCES[id], on: values[id] === 'on' }));
      branches.push({ id: 'extra', name: 'Beban lain', watts: values.extra, on: values.extra > 0 });
      const power = branches.reduce((sum, b) => sum + (b.on ? b.watts : 0), 0);
      const total = loadCurrent(power);
      const rating = Number(values.mcb);
      const tripped = total > rating;
      house = { branches, rating, tripped };

      kit.clear();
      picture.redraw();
      kit.text(8, 268, `Arus total yang diminta: ${formatFixed(total, 2)} A, batas MCB: ${rating} A`, 'k-strong');
      kit.text(8, 288, tripped ? 'Arus melebihi batas, MCB memutus semua alat.' : 'Setiap alat mendapat 220 V penuh karena paralel.', 'k-muted');

      readout = {
        formulaHtml:
          `I = P / V = ${formatNumber(power, 0)} W / 220 V = <b>${formatFixed(total, 2)} A</b>` +
          `<br>${tripped ? 'I > batas MCB, maka MCB <b>putus</b>' : 'I ≤ batas MCB, maka MCB <b>tetap tersambung</b>'}`,
        items: [
          { label: 'Daya total yang diminta', value: formatNumber(power, 0), unit: 'W' },
          { label: 'Arus total yang diminta', value: formatFixed(total, 2), unit: 'A' },
          { label: 'Batas MCB', value: rating, unit: 'A' },
          { label: 'Sisa daya sampai batas', value: formatNumber(rating * MAINS_VOLTAGE - power, 0), unit: 'W' },
        ],
        note: 'Model sederhana: MCB asli tidak putus seketika, dan daya sambungan (VA) dianggap sama dengan watt.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (house) picture.redraw();
    },
    destroy: kit.destroy,
  };
}
