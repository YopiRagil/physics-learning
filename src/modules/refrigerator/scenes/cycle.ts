// Dasar level: the refrigerant goes round compressor, condenser, expansion valve and evaporator.
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

const PARTS = [
  { name: 'Kompresor', note: 'gas dimampatkan, menjadi panas', color: '#f97316' },
  { name: 'Kondensor', note: 'melepas kalor ke ruangan, mengembun', color: '#ef4444' },
  { name: 'Katup ekspansi', note: 'tekanan turun, menjadi sangat dingin', color: '#38bdf8' },
  { name: 'Evaporator', note: 'menyerap kalor dari makanan, menguap', color: '#60a5fa' },
];

export function createScene(host: HTMLElement): Scene<{ focus: string }> {
  const kit = createKit(host, 'Siklus zat pendingin di dalam kulkas');
  return animatedScene(kit, { focus: '0' }, ({ focus }, time) => {
    const chosen = Number(focus);
    kit.clear();
    kit.rect(70, 50, 260, 180, 'none', '#475569', 12);
    for (let i = 0; i < 24; i++) {
      const d = (time * 90 + (i * 880) / 24) % 880;
      const [x, y, part] = d < 260 ? [330 - d, 50, 1] : d < 440 ? [70, 50 + (d - 260), 2] : d < 700 ? [70 + (d - 440), 230, 3] : [330, 230 - (d - 700), 0];
      kit.circle(x, y, 5, PARTS[part].color);
    }
    const boxes: [number, number][] = [[330, 140], [200, 50], [70, 140], [200, 230]];
    boxes.forEach(([x, y], i) => {
      kit.rect(x - 48, y - 14, 96, 28, '#1e293b', i === chosen ? '#facc15' : '#64748b');
      kit.text(x, y + 4, PARTS[i].name, i === chosen ? 'k-strong' : 'k-text', 'middle');
    });
    kit.text(200, 20, 'kalor keluar ke ruangan ↑', 'k-muted', 'middle');
    kit.text(200, 262, 'kalor masuk dari isi kulkas ↑', 'k-muted', 'middle');
    kit.text(200, 290, `${PARTS[chosen].name}: ${PARTS[chosen].note}`, 'k-strong', 'middle');
    return {
      formulaHtml: `<b>${PARTS[chosen].name}</b>: ${PARTS[chosen].note}`,
      items: [{ label: 'Bagian yang disorot', value: PARTS[chosen].name }],
      note: 'Kulkas tidak "membuat dingin": ia memindahkan kalor dari dalam ke luar dengan bantuan kerja kompresor.',
    };
  });
}
