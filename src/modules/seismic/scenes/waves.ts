// Dasar level: slices of rock with marked particles, crossed by a P wave (along the travel direction) or an S wave (across it).
import { P_SPEED, S_SPEED } from '../../../core/physics/seismic';
import { formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';

const COLUMNS = 24;
const SPACING = 14.2; // px between slices at rest
const HEIGHT = 104;

export function createScene(host: HTMLElement): Scene<{ type: string }> {
  const camera: Camera = { cx: 200, cy: 146, scale: 1, yaw: 0.2, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Irisan-irisan batuan dengan partikel bertanda dilewati gelombang seismik', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 1] });
  let type = 'p';
  let time = 0;

  const draw = (): Readout => {
    const p = type === 'p';
    const speed = p ? P_SPEED : S_SPEED;
    kit.clear();
    for (let column = 0; column < COLUMNS; column++) {
      const along = column * SPACING;
      const shift = Math.sin(along / 14 - time * speed) * (p ? 7 : 16);
      const x = along - ((COLUMNS - 1) * SPACING) / 2 + (p ? shift : 0);
      const y = p ? 0 : -shift;
      const mark = column === 8;
      view.box([x, y, 0], [6.5, HEIGHT, 56], mark ? '#ca8a04' : '#78716c');
      for (const up of [-1, 0, 1]) view.ball([x, y + up * 34, 28], 4.5, mark ? '#facc15' : '#cbd5e1', { bias: 30 });
    }
    view.arrow([-170, 92, 0], [172, 92, 0], '#38bdf8', 2.5);
    view.label([0, 92, 0], 'k-muted', 'arah rambat', { dy: -8 });
    view.paint(kit.layer);
    kit.text(200, 264, p ? 'Gelombang P: partikel maju-mundur searah rambatan' : 'Gelombang S: partikel naik-turun tegak lurus rambatan', 'k-strong', 'middle');
    kit.text(200, 284, 'Titik kuning hanya bergetar di tempat; yang berpindah adalah energinya.', 'k-muted', 'middle');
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
