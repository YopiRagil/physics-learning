// Dasar level: the chain of energy changes in one kind of power plant, with a dot moving along the chain.
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene, SceneContext } from '../../../core/types';

interface Plant {
  name: string;
  renewable: boolean;
  chain: string[];
  plus: string;
  minus: string;
}

const PLANTS: Record<string, Plant> = {
  solar: { name: 'Surya', renewable: true, chain: ['Energi cahaya Matahari', 'Panel surya', 'Energi listrik'], plus: 'Tanpa asap saat beroperasi', minus: 'Tidak menghasilkan listrik di malam hari' },
  wind: { name: 'Angin', renewable: true, chain: ['Energi kinetik angin', 'Baling-baling berputar', 'Generator', 'Energi listrik'], plus: 'Tanpa asap saat beroperasi', minus: 'Bergantung pada kecepatan angin' },
  hydro: { name: 'Air (PLTA)', renewable: true, chain: ['Energi potensial air', 'Air mengalir turun', 'Turbin berputar', 'Generator', 'Energi listrik'], plus: 'Dapat diatur sesuai kebutuhan', minus: 'Bendungan mengubah lingkungan sekitar' },
  geothermal: { name: 'Panas bumi', renewable: true, chain: ['Energi panas dalam Bumi', 'Uap air', 'Turbin berputar', 'Generator', 'Energi listrik'], plus: 'Tidak bergantung cuaca', minus: 'Hanya cocok di lokasi tertentu' },
  coal: { name: 'Batu bara', renewable: false, chain: ['Energi kimia batu bara', 'Pembakaran: panas', 'Uap air', 'Turbin dan generator', 'Energi listrik'], plus: 'Daya besar dan bisa diatur', minus: 'Banyak gas CO₂ dan polusi udara' },
  gas: { name: 'Gas alam', renewable: false, chain: ['Energi kimia gas', 'Pembakaran: panas', 'Turbin berputar', 'Generator', 'Energi listrik'], plus: 'Cepat dinaikkan dayanya', minus: 'Tetap menghasilkan CO₂' },
  nuclear: { name: 'Nuklir', renewable: false, chain: ['Energi inti uranium', 'Fisi: panas', 'Uap air', 'Turbin dan generator', 'Energi listrik'], plus: 'Emisi CO₂ sangat kecil', minus: 'Limbah radioaktif harus disimpan aman' },
};

export function createScene(host: HTMLElement, context: SceneContext): Scene<{ source: string }> {
  const kit = createKit(host, 'Rantai perubahan energi di sebuah pembangkit listrik, dari sumber sampai energi listrik');
  let plant = PLANTS.hydro;
  let time = 0;

  const draw = (): Readout => {
    const n = plant.chain.length;
    const gap = 250 / n;
    const y = (i: number) => 34 + i * gap;
    kit.clear();
    kit.text(8, 18, `${plant.name}: ${plant.renewable ? 'sumber terbarukan' : 'sumber tak terbarukan'}`, 'k-strong');
    plant.chain.forEach((label, i) => {
      kit.rect(90, y(i), 220, 28, i === n - 1 ? '#facc15' : '#334155', '#94a3b8', 6);
      kit.text(200, y(i) + 18, label, i === n - 1 ? 'k-strong' : 'k-text', 'middle', i === n - 1 ? '#0f172a' : undefined);
      if (i < n - 1) kit.line(200, y(i) + 28, 200, y(i + 1), '#94a3b8', 2);
    });
    if (!context.reduceMotion) {
      const position = (time * 0.6) % (n - 1);
      kit.circle(326, y(position) + 14, 6, '#facc15');
      kit.line(326, y(0) + 14, 326, y(n - 1) + 14, '#64748b', 1, '3 3');
    }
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
      draw();
    },
    destroy: kit.destroy,
  };
}
