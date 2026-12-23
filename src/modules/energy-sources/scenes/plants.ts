// Dasar level: the chain of energy changes in one kind of power plant: a row of solid models with a ball moving along them.
import { createPicture3d, floor } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import { drawStage, type Stage } from './stages';

interface Plant {
  name: string;
  renewable: boolean;
  chain: string[];
  /** The solid model drawn for each step of the chain. */
  stages: Stage[];
  plus: string;
  minus: string;
}

const PLANTS: Record<string, Plant> = {
  solar: { name: 'Surya', renewable: true, chain: ['Energi cahaya Matahari', 'Panel surya', 'Energi listrik'], stages: ['sun', 'panel', 'lamp'], plus: 'Tanpa asap saat beroperasi', minus: 'Tidak menghasilkan listrik di malam hari' },
  wind: { name: 'Angin', renewable: true, chain: ['Energi kinetik angin', 'Baling-baling berputar', 'Generator', 'Energi listrik'], stages: ['wind', 'rotor', 'generator', 'lamp'], plus: 'Tanpa asap saat beroperasi', minus: 'Bergantung pada kecepatan angin' },
  hydro: { name: 'Air (PLTA)', renewable: true, chain: ['Energi potensial air', 'Air mengalir turun', 'Turbin berputar', 'Generator', 'Energi listrik'], stages: ['reservoir', 'falling', 'wheel', 'generator', 'lamp'], plus: 'Dapat diatur sesuai kebutuhan', minus: 'Bendungan mengubah lingkungan sekitar' },
  geothermal: { name: 'Panas bumi', renewable: true, chain: ['Energi panas dalam Bumi', 'Uap air', 'Turbin berputar', 'Generator', 'Energi listrik'], stages: ['earth', 'steam', 'wheel', 'generator', 'lamp'], plus: 'Tidak bergantung cuaca', minus: 'Hanya cocok di lokasi tertentu' },
  coal: { name: 'Batu bara', renewable: false, chain: ['Energi kimia batu bara', 'Pembakaran: panas', 'Uap air', 'Turbin dan generator', 'Energi listrik'], stages: ['coal', 'fire', 'steam', 'steamSet', 'lamp'], plus: 'Daya besar dan bisa diatur', minus: 'Banyak gas CO₂ dan polusi udara' },
  gas: { name: 'Gas alam', renewable: false, chain: ['Energi kimia gas', 'Pembakaran: panas', 'Turbin berputar', 'Generator', 'Energi listrik'], stages: ['gas', 'fire', 'wheel', 'generator', 'lamp'], plus: 'Cepat dinaikkan dayanya', minus: 'Tetap menghasilkan CO₂' },
  nuclear: { name: 'Nuklir', renewable: false, chain: ['Energi inti uranium', 'Fisi: panas', 'Uap air', 'Turbin dan generator', 'Energi listrik'], stages: ['rods', 'fission', 'steam', 'steamSet', 'lamp'], plus: 'Emisi CO₂ sangat kecil', minus: 'Limbah radioaktif harus disimpan aman' },
};

/** Splits a name into short lines that fit under its model. */
function lines(name: string): string[] {
  const out: string[] = [];
  for (const word of name.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + word.length < 14) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

export function createScene(host: HTMLElement, context: SceneContext): Scene<{ source: string }> {
  const kit = createKit(host, 'Rantai perubahan energi di sebuah pembangkit listrik, dari sumber sampai energi listrik');
  let plant = PLANTS.hydro;
  let time = 0;

  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  const picture = createPicture3d(svg, { cx: 200, cy: 172, scale: 1, yaw: 0.18, pitch: 0.24 }, (view) => {
    const n = plant.chain.length;
    const slot = 372 / n;
    const x = (i: number) => (i - (n - 1) / 2) * slot;
    floor(view, -190, 190, 0, 92, '#1e3a2f', 4);
    plant.stages.forEach((stage, i) => {
      drawStage(view, stage, x(i), context.reduceMotion ? 0 : time);
      const last = i === n - 1;
      lines(plant.chain[i]).forEach((text, k) => view.label([x(i), 0, 50], last ? 'k-strong' : 'k-text', text, { dy: 20 + 13 * k, fill: last ? '#facc15' : undefined }));
      if (!last) view.arrow([x(i) + slot * 0.36, 2, 40], [x(i + 1) - slot * 0.36, 2, 40], '#cbd5e1', 3, { bias: 40 });
    });
    if (!context.reduceMotion) {
      view.line([[x(0), 3, 40], [x(n - 1), 3, 40]], '#64748b', 1, { dash: '3 3', bias: 30 });
      view.ball([x((time * 0.6) % (n - 1)), 8, 40], 6, '#facc15', { bias: 80 });
    }
  }, 'k-halo', { yaw: 0.16, pitch: [0.1, 0.4] });

  const draw = (): Readout => {
    kit.clear();
    kit.text(8, 18, `${plant.name}: ${plant.renewable ? 'sumber terbarukan' : 'sumber tak terbarukan'}`, 'k-strong');
    kit.text(8, 36, 'Bola kuning: energi yang berpindah dan berubah bentuk.', 'k-muted');
    picture.redraw();
    return {
      formulaHtml: plant.chain.join(' → '),
      items: [
        { label: 'Terbarukan', value: plant.renewable ? 'Ya' : 'Tidak' },
        { label: 'Kelebihan', value: plant.plus },
        { label: 'Keterbatasan', value: plant.minus },
      ],
      note: 'Energi tidak diciptakan, hanya berubah bentuk. Sebagian selalu menjadi panas yang terbuang.',
    };
  };

  return {
    update({ source }) {
      plant = PLANTS[source];
      time = 0;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      picture.resetView();
      draw();
    },
    destroy: kit.destroy,
  };
}
