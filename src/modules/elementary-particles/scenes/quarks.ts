// Dasar level: three quarks make a baryon; their charges add up, but their masses do not.
import { baryon, QUARKS } from '../../../core/physics/elementary-particles';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  one: string;
  two: string;
  three: string;
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Tiga kuark berwarna yang diikat gluon di dalam sebuah barion, dan perbandingan massanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { one: 'u', two: 'u', three: 'd' };
  let time = 0;

  const draw = (): Readout => {
    const quarks = [v.one, v.two, v.three];
    const now = baryon(quarks);
    const share = (100 * now.parts) / now.mass;

    kit.clear();
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 6;
      view.line(Array.from({ length: 49 }, (_, k): Vec3 => { const b = (k * Math.PI) / 24; return [72 * Math.cos(b) * Math.cos(a), 72 * Math.sin(b), 72 * Math.cos(b) * Math.sin(a)]; }), '#475569', 1, { opacity: 0.55, bias: -400 });
    }
    for (const y of [-40, 0, 40]) { const r = Math.sqrt(72 * 72 - y * y); view.line(Array.from({ length: 49 }, (_, k): Vec3 => [r * Math.cos((k * Math.PI) / 24), y, r * Math.sin((k * Math.PI) / 24)]), '#475569', 1, { opacity: 0.55, bias: -400 }); }
    const spots = quarks.map((_, i): Vec3 => {
      const a = time * 0.7 + (i * 2 * Math.PI) / 3;
      const r = 40 + 6 * Math.sin(time * 1.9 + i * 2);
      return [r * Math.cos(a), 14 * Math.sin(time * 1.3 + i * 2.1), r * Math.sin(a)];
    });
    const colors = [COLORS.red, COLORS.green, COLORS.blue];
    const swap = Math.floor(time / 1.4); // gluons carry colour, so the colours change places
    const hue = (i: number) => colors[(i + swap) % 3];
    for (let i = 0; i < 3; i += 1) {
      const [a, b] = [spots[i], spots[(i + 1) % 3]];
      const coil = Array.from({ length: 61 }, (_, k): Vec3 => {
        const p = k / 60;
        const s = 4 * Math.sin(p * Math.PI);
        return [a[0] + (b[0] - a[0]) * p + s * Math.cos(k * 0.9 + time * 5), a[1] + (b[1] - a[1]) * p + s * Math.sin(k * 0.9 + time * 5), a[2] + (b[2] - a[2]) * p];
      });
      view.line(coil, COLORS.gluon, 1.6, { opacity: 0.85, bias: -20 });
    }
    spots.forEach((p, i) => {
      view.ball(p, 15, hue(i), { bias: 20 });
      view.label(p, 'k-strong', quarks[i], { dy: 4, fill: '#ffffff' });
    });
    view.paint(kit.layer);

    // charges
    const third = (n: number) => (n > 0 ? `+${n}/3` : `−${-n}/3`);
    kit.text(328, 62, 'muatan', 'k-muted', 'middle');
    quarks.forEach((id, i) => { kit.circle(284 + i * 40, 80, 11, hue(i), '#f8fafc'); kit.text(284 + i * 40, 106, third(QUARKS[id].charge), 'k-text', 'middle'); });
    const total = now.charge === 0 ? '0' : now.charge > 0 ? `+${now.charge}` : `−${-now.charge}`;
    kit.text(328, 124, `jumlah ${total} e`, 'k-strong', 'middle');
    // masses
    kit.text(328, 154, 'massa (MeV)', 'k-muted', 'middle');
    const X = (mass: number) => (mass / 1700) * 116;
    kit.rect(270, 162, X(now.mass), 14, '#94a3b8', 'none', 2);
    kit.rect(270, 162, Math.max(1.5, X(now.parts)), 14, COLORS.gluon, 'none', 1);
    kit.text(328, 194, `barion: ${formatNumber(now.mass, 0)}`, 'k-text', 'middle');
    kit.text(328, 210, `ketiga kuark: ${formatNumber(now.parts, 0)}`, 'k-text', 'middle', COLORS.gluon);
    kit.text(328, 232, 'sisanya energi ikatan', 'k-muted', 'middle');

    kit.text(12, 18, now.name, 'k-strong');
    kit.text(388, 18, quarks.join(' '), 'k-strong', 'end');
    kit.text(12, 34, `umur: ${now.lives}`, 'k-text');
    kit.text(200, 272, now.name === 'Proton' ? 'Proton: satu-satunya barion yang stabil bila sendirian' : now.name === 'Neutron' ? 'Neutron: stabil di banyak inti, meluruh bila sendirian' : quarks.includes('s') ? 'Berisi kuark strange: cepat meluruh menjadi yang lebih ringan' : 'Barion berat ini meluruh hampir seketika', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Merah, hijau, biru: "muatan warna", bukan warna sebenarnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `muatan = ${quarks.map((id) => third(QUARKS[id].charge)).join(' ').replace(/^\+/, '')} = <b>${total}</b> (dalam satuan e)`,
      items: [
        { label: 'Bagian massa dari kuarknya sendiri', value: formatNumber(share, 1), unit: '%' },
        { label: 'Isi', value: quarks.map((id) => QUARKS[id].name).join(', '), unit: '' },
      ],
      note: 'Massa kuark hanya perkiraan. Untuk campuran yang bisa membentuk beberapa barion, ditampilkan yang paling ringan. Gerak kuark digambar bebas; di dunia kuantum tidak ada lintasan seperti ini.',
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
