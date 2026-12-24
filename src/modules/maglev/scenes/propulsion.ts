// Menengah level: a magnetic wave runs along the track and carries the train at its own speed.
import { fieldSpeed } from '../../../core/physics/maglev';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  frequency: number; // Hz
  pitch: number; // m
  angle: number; // degrees
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 150, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Gelombang kutub magnet berjalan di sepanjang jalur dan membawa kereta', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { frequency: 200, pitch: 0.26, angle: 40 };
  let time = 0;

  const draw = (): Readout => {
    const speed = fieldSpeed(v.pitch, v.frequency);
    const push = v.frequency === 0 ? 0 : Math.sin((v.angle * Math.PI) / 180);

    kit.clear();
    const pole = v.pitch * 150; // px, drawn larger than the train
    const run = time * (speed === 0 ? 0 : 12 + speed * 0.4); // px travelled by the train
    const lag = (v.angle / 180) * pole; // the wave runs this far ahead of the train magnets
    view.box([0, -34, 0], [200, 10, 56], COLORS.beam, { bias: -400 });
    for (let i = 0; i < 3; i += 1) {
      const x = -92 + (((i * 66 - run) % 198) + 198) % 198;
      if (x < 90) view.box([x, -50, 0], [10, 22, 26], '#475569', { bias: -500 });
    }
    // the camera follows the train, so the coils of the track slide past and light up one after another
    for (let i = 0; i < 33; i += 1) {
      const x = -96 + (((i * 6 - run) % 198) + 198) % 198;
      const now = Math.sin((Math.PI * (x - lag)) / pole);
      view.box([x, -26 + 3 * Math.abs(now), 0], [4.4, 6 + 6 * Math.abs(now), 44], now > 0 ? COLORS.north : COLORS.south, { opacity: 0.3 + 0.7 * Math.abs(now), bias: -200 + x * 0.05 });
    }
    const wide = 104;
    const base = 0;
    for (let j = -6; j <= 6; j += 1) {
      const x = (j + 0.5) * pole;
      if (Math.abs(x) + pole * 0.35 > wide / 2) continue;
      view.box([x, -7, 0], [pole * 0.7, 7, 40], j % 2 === 0 ? COLORS.south : COLORS.north, { bias: 50 });
    }
    view.prism([[base - wide / 2, -2], [base + wide / 2, -2], [base + wide / 2 - 4, 8], [base + wide / 2 - 26, 26], [base - wide / 2, 26]], 0, 42, COLORS.train, { bias: 90 });
    view.face([[base + wide / 2 - 8, 9, 21.4], [base + wide / 2 - 26, 9, 21.4], [base + wide / 2 - 26, 22, 21.4], [base + wide / 2 - 22, 22, 21.4]], '#0f172a', { bias: 150 });
    view.face([[base - wide / 2, 2, 21.4], [base + wide / 2 - 4, 2, 21.4], [base + wide / 2 - 5, 5, 21.4], [base - wide / 2, 5, 21.4]], COLORS.stripe, { bias: 150 });
    if (Math.abs(push) > 0.03) view.arrow([base, 40, 0], [base + 44 * push, 40, 0], push > 0 ? COLORS.lift : COLORS.drag, 5, { bias: 200 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 250, 800, 'frekuensi (Hz)', 'laju (km/jam)');
    kit.line(X(0), Y(0), X(250), Y(fieldSpeed(v.pitch, 250) * 3.6), COLORS.stripe, 2);
    kit.circle(X(v.frequency), Y(speed * 3.6), 4.5, '#ffffff', '#0f172a');
    kit.text(12, 18, `${formatNumber(speed * 3.6, 0)} km/jam`, 'k-strong');
    kit.text(388, 18, `${formatNumber(v.frequency, 0)} Hz`, 'k-strong', 'end');
    kit.text(12, 34, `jarak antarkutub ${formatNumber(v.pitch * 100, 0)} cm`, 'k-text');
    kit.text(200, 272, v.frequency === 0 ? 'Gelombangnya diam, jadi keretanya juga diam' : push > 0.03 ? 'Gelombang mendahului kereta dan menariknya maju' : push < -0.03 ? 'Gelombang tertinggal: kereta direm dan membuat listrik' : 'Kereta tepat bersama gelombang: tidak ada dorongan', 'k-strong', 'middle', push < -0.03 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kamera ikut kereta. Merah: kutub utara, biru: kutub selatan.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = 2 τ f = 2 × ${formatNumber(v.pitch, 2)} × ${formatNumber(v.frequency, 0)} = <b>${formatNumber(speed, 1)} m/s</b>`,
      items: [
        { label: 'Laju kereta', value: formatNumber(speed * 3.6, 0), unit: 'km/jam' },
        { label: 'Dorongan dibanding yang terbesar', value: formatNumber(100 * push, 0).replace('-', '−'), unit: '%' },
      ],
      note: 'Motor sinkron: keretanya bergerak tepat bersama gelombang. Dorongan dianggap sebanding dengan sinus sudut beban. Ukuran kutub digambar lebih besar daripada kereta sebenarnya.',
    };
  };

  return {
    update(values) {
      v = values;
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
