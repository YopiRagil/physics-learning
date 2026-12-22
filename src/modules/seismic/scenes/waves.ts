// Dasar level: a grid of rock particles crossed by a P wave (along the travel direction) or an S wave (across it).
import { P_SPEED, S_SPEED } from '../../../core/physics/seismic';
import { formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ type: string }> {
  const kit = createKit(host, 'Kisi partikel batuan dilewati gelombang seismik');
  let type = 'p';
  let time = 0;

  const draw = (): Readout => {
    const p = type === 'p';
    const speed = p ? P_SPEED : S_SPEED;
    const phaseAt = (x: number) => (x - 30) / 14 - time * speed;
    kit.clear();
    for (let column = 0; column < 24; column++) {
      const x = 30 + column * 14.8;
      const shift = Math.sin(phaseAt(x)) * (p ? 7 : 16);
      for (let row = 0; row < 6; row++) {
        const y = 80 + row * 26;
        const mark = column === 8;
        kit.circle(p ? x + shift : x, p ? y : y + shift, 4.5, mark ? '#facc15' : '#94a3b8');
      }
    }
    kit.line(30, 40, 370, 40, '#38bdf8', 2);
    kit.path('M 360 34 L 372 40 L 360 46', '#38bdf8', 2);
    kit.text(200, 28, 'arah rambat', 'k-muted', 'middle');
    kit.text(200, 258, p ? 'Gelombang P: partikel maju-mundur searah rambatan' : 'Gelombang S: partikel naik-turun tegak lurus rambatan', 'k-strong', 'middle');
    kit.text(200, 280, 'Titik kuning hanya bergetar di tempat; yang berpindah adalah energinya.', 'k-muted', 'middle');
    return {
      formulaHtml: `${p ? 'Gelombang P (longitudinal)' : 'Gelombang S (transversal)'}, cepat rambat contoh <b>${formatNumber(speed, 1)} km/s</b>`,
      items: [
        { label: 'Jenis', value: p ? 'Longitudinal (primer)' : 'Transversal (sekunder)' },
        { label: 'Cepat rambat (contoh kerak)', value: formatNumber(speed, 1), unit: 'km/s' },
        { label: 'Bisa lewat zat cair', value: p ? 'Ya' : 'Tidak' },
      ],
      note: 'Gerakan sangat dilebih-lebihkan dan diperlambat.',
    };
  };

  return {
    update(values) {
      type = values.type;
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
