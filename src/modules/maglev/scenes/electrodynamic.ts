// Lanjut level: moving magnets induce currents that push the train up, but only above a certain speed.
import { drift } from '../../../core/physics/maglev';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  speed: number; // km/h
  knee: number; // km/h
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 156, scale: 1, yaw: 0.36, pitch: 0.34 };
  const { kit, view, svg } = stage(host, 'Kereta melaju di atas deretan kumparan; di atas kelajuan tertentu keretanya terangkat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 300, knee: 20 };
  let time = 0;

  const draw = (): Readout => {
    const now = drift(v.speed, v.knee);

    kit.clear();
    const run = time * (v.speed === 0 ? 0 : 20 + v.speed * 0.4);
    const top = -30;
    view.box([0, top - 8, 0], [196, 10, 64], '#334155', { bias: -500 });
    for (let i = 0; i < 10; i += 1) {
      const x = -108 + (((i * 22 - run) % 220) + 220) % 220;
      if (x < -90 || x > 90) continue;
      const near = Math.max(0, 1 - Math.abs(x) / 62) * Math.min(1, v.speed / (v.knee * 2));
      for (const z of [-20, 20]) view.line([[x - 8, top - 2, z - 9], [x + 8, top - 2, z - 9], [x + 8, top - 2, z + 9], [x - 8, top - 2, z + 9], [x - 8, top - 2, z - 9]], near > 0.05 ? shade('#fde047', 0.5 + 0.5 * near) : '#b45309', 2 + 2 * near, { bias: -300 });
    }
    const high = now.height * 170; // px, 13 cm becomes 22 px
    const y = top + 7 + high;
    for (let i = 0; i < 6; i += 1) view.box([-45 + i * 18, y + 3, 0], [15, 6, 52], i % 2 ? COLORS.north : COLORS.south, { bias: 0 });
    if (!now.flies) for (const x of [-36, 36]) view.wheel([x, top + 3, 30], 6, 4, '#475569', { bias: 120, turn: -run / 6 });
    view.prism([[-56, y + 6], [58, y + 6], [54, y + 14], [30, y + 36], [-56, y + 36]], 0, 54, COLORS.train, { bias: 60 });
    view.face([[50, y + 15, 27.4], [30, y + 15, 27.4], [30, y + 31, 27.4], [35, y + 31, 27.4]], '#0f172a', { bias: 150 });
    view.face([[-56, y + 9, 27.4], [56, y + 9, 27.4], [54, y + 13, 27.4], [-56, y + 13, 27.4]], COLORS.stripe, { bias: 150 });
    if (v.speed > 0) {
      const lift = Math.min(1, now.lift);
      view.arrow([0, y + 38, 0], [0, y + 38 + 36 * lift, 0], COLORS.lift, 4.5, { bias: 200 });
      const pull = Math.min(1.6, now.drag);
      if (pull > 0.03) view.arrow([-58, y + 20, 0], [-58 - 14 - 20 * pull, y + 20, 0], COLORS.drag, 4.5, { bias: 200 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 600, 5, 'laju (km/jam)', 'gaya (× berat)');
    const list = Array.from({ length: 121 }, (_, i) => i * 5);
    kit.path(`M ${list.map((s) => `${X(s).toFixed(1)} ${Y(drift(s, v.knee).lift).toFixed(1)}`).join(' L ')}`, COLORS.lift, 2);
    kit.path(`M ${list.map((s) => `${X(s).toFixed(1)} ${Y(drift(s, v.knee).drag).toFixed(1)}`).join(' L ')}`, COLORS.drag, 2);
    kit.line(276, Y(1), 384, Y(1), '#f8fafc', 1, '4 3');
    kit.circle(X(v.speed), Y(now.lift), 4, COLORS.lift, '#f8fafc');
    kit.circle(X(v.speed), Y(now.drag), 4, COLORS.drag, '#f8fafc');
    kit.text(326, 240, 'hijau: angkat, merah: hambat', 'k-muted', 'middle');

    kit.text(12, 18, `${formatNumber(v.speed, 0)} km/jam`, 'k-strong');
    kit.text(388, 18, now.flies ? `melayang ${formatNumber(now.height * 100, 1)} cm` : 'masih di atas roda', 'k-strong', 'end', now.flies ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `laju khas kumparan ${formatNumber(v.knee, 0)} km/jam`, 'k-text');
    kit.text(200, 272, v.speed === 0 ? 'Diam: tidak ada arus induksi, jadi tidak ada gaya angkat' : !now.flies ? 'Gaya angkatnya belum cukup: kereta memakai roda' : now.drag > 0.3 ? 'Terangkat, tetapi hambatan magnetnya masih besar' : 'Makin cepat, makin kecil hambatan magnetnya', 'k-strong', 'middle', now.flies ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tinggi melayang digambar diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `angkat ∝ v² / (v² + v<sub>0</sub>²), hambat / angkat = v<sub>0</sub> / v = <b>${v.speed > 0 ? formatNumber(v.knee / v.speed, 3) : 'tak tentu'}</b>`,
      items: [
        { label: 'Mulai terangkat pada', value: formatNumber(now.takeoff, 0), unit: 'km/jam' },
        { label: 'Hambatan magnet dibanding berat', value: formatNumber(100 * now.drag, 1), unit: '%' },
        { label: 'Gaya angkat di posisi terendah', value: formatNumber(now.lift, 2), unit: '× berat' },
      ],
      note: 'Model sederhana kumparan dengan hambatan dan induktansi. Gaya angkat terbesar 5 kali berat dan panjang gelombang magnet 1 m adalah contoh. Hambatan udara, yang terbesar pada laju tinggi, tidak dihitung.',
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
