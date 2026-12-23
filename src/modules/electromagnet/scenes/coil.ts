// Dasar level: current through a coil makes a magnet; an iron core makes it far stronger, and the current turns it on, off and around.
import { EARTH_FIELD, fieldAt, rodField } from '../../../core/physics/electromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  turns: number;
  current: number; // A, negative = reversed
  distance: number; // cm
  core: string;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 156, scale: 1, yaw: 0.25, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kumparan pada paku besi menarik klip dan memutar jarum kompas, serta grafik medan terhadap arus', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { turns: 200, current: 2, distance: 15, core: 'iron' };
  let time = 0;

  const draw = (): Readout => {
    const iron = v.core === 'iron';
    const field = rodField(v.turns, v.current, iron);
    const near = fieldAt(field, v.distance / 100);
    const angle = Math.atan2(near, EARTH_FIELD); // from north
    const clips = Math.min(12, Math.round(25 * Math.abs(field)));

    kit.clear();
    view.box([0, -36, 0], [198, 6, 96], '#1e293b', { bias: -400 });
    // the rod lies along x: 10 cm is 64 px
    const [x0, x1] = [-94, -30];
    if (iron) view.line([[x0 - 4, 0, 0], [x1 + 4, 0, 0]], COLORS.iron, 11, { bias: -10 });
    const loops = Math.round(6 + v.turns / 25);
    const wire: Vec3[] = [];
    for (let i = 0; i <= loops * 16; i += 1) {
      const a = (i * Math.PI) / 8;
      wire.push([x0 + 8 + ((x1 - x0 - 16) * i) / (loops * 16), 9 * Math.cos(a), 9 * Math.sin(a)]);
    }
    for (let i = 0; i < loops; i += 1) {
      view.line(wire.slice(i * 16 + 8, i * 16 + 17), '#9a5518', 1.8, { bias: -30 });
      view.line(wire.slice(i * 16, i * 16 + 9), COLORS.copper, 2.2, { bias: 20 });
    }
    for (const [end, x] of [[wire[0], x0 + 8], [wire[wire.length - 1], x1 - 8]] as [Vec3, number][]) view.line([end, [x, -30, 24]], COLORS.copper, 2, { bias: 10 });
    view.box([(x0 + x1) / 2, -26, 34], [34, 13, 13], '#f97316', { bias: 30 });
    if (v.current !== 0) for (let i = 0; i < 8; i += 1) {
      const share = (((i / 8 + time * 0.05 * v.current) % 1) + 1) % 1;
      view.ball(wire[Math.floor(share * (wire.length - 1))], 2.2, COLORS.charge, { bias: 60 });
    }
    // poles
    if (Math.abs(field) > 0.003) {
      const right = field > 0;
      view.label([x1 + 4, 0, 0], 'k-strong', right ? 'U' : 'S', { dy: -14, fill: right ? COLORS.north : COLORS.south });
      view.label([x0 - 4, 0, 0], 'k-strong', right ? 'S' : 'U', { dy: -14, fill: right ? COLORS.south : COLORS.north });
    }
    for (let i = 0; i < clips; i += 1) {
      const [x, y] = [x1 + 2 + (i % 3) * 3 - 3, -9 - Math.floor(i / 3) * 7];
      view.line([[x - 1.5, y, (i % 3) * 3], [x + 1.5, y, (i % 3) * 3], [x + 1.5, y - 7, (i % 3) * 3], [x - 1.5, y - 7, (i % 3) * 3], [x - 1.5, y, (i % 3) * 3]], '#e2e8f0', 1.2, { bias: 50 });
    }
    // compass: north is away from the viewer; it trembles a little while running
    const cx = -62 + v.distance * 4.7;
    const a = angle + 0.04 * Math.sin(5 * time) * (time > 0 ? 1 : 0);
    view.cylinder([cx, -33, 0], 17, 5, '#f8fafc', { bias: 0 });
    const tip = (r: number, turn = 0): Vec3 => [cx + r * Math.sin(a + turn), -26, -r * Math.cos(a + turn)];
    view.face([tip(14), tip(3.5, Math.PI / 2), tip(3.5, -Math.PI / 2)], COLORS.north, { bias: 70 });
    view.face([tip(-14), tip(3.5, Math.PI / 2), tip(3.5, -Math.PI / 2)], COLORS.south, { bias: 70 });
    view.label([cx, -33, 19], 'k-text', 'kompas', { dy: 16 });
    view.paint(kit.layer);

    const top = niceMax(Math.max(0.001, rodField(v.turns, 3, iron)) * 1000);
    const { X, Y } = axes(kit, GRAPH, 3, top, 'arus (A)', 'medan di inti (mT)');
    kit.path(`M ${Array.from({ length: 31 }, (_, i) => i / 10).map((amps) => `${X(amps).toFixed(1)} ${Y(1000 * rodField(v.turns, amps, iron)).toFixed(1)}`).join(' L ')}`, COLORS.field, 2.2);
    kit.circle(X(Math.abs(v.current)), Y(Math.abs(field) * 1000), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Medan di inti ${formatNumber(Math.abs(field) * 1000, Math.abs(field) < 0.02 ? 1 : 0)} mT`, 'k-strong', 'start', COLORS.field);
    kit.text(388, 18, `kompas menyimpang ${formatFixed((Math.abs(angle) * 180) / Math.PI, 0)}°`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.turns, 0)} lilitan, ${formatNumber(Math.abs(v.current), 1)} A${v.current < 0 ? ', dibalik' : ''}`, 'k-text');
    kit.text(200, 272, v.current === 0 ? 'Arus mati: magnetnya hilang dan kompas menunjuk utara' : !iron ? 'Tanpa inti besi: medannya jauh lebih lemah' : v.current < 0 ? 'Arus dibalik: kutub utara dan selatan bertukar' : 'Arus menyala: paku besi menjadi magnet', 'k-strong', 'middle', v.current === 0 || !iron ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jumlah klip hanya gambaran kuatnya magnet.', 'k-muted', 'middle');
    return {
      formulaHtml: iron ? `tanpa inti: B<sub>0</sub> = μ<sub>0</sub> N I / L = ${formatNumber(Math.abs(rodField(v.turns, v.current, false)) * 1000, 2)} mT; dengan inti besi: <b>${formatNumber(Math.abs(field) * 1000, 0)} mT</b>` : `B = μ<sub>0</sub> N I / L = 4π × 10<sup>−7</sup> × ${formatNumber(v.turns, 0)} × ${formatNumber(Math.abs(v.current), 1)} / 0,1 = <b>${formatNumber(Math.abs(field) * 1000, 2)} mT</b>`,
      items: [
        { label: 'Medan di kompas', value: formatNumber(Math.abs(near) * 1e6, 1), unit: 'μT' },
        { label: 'Medan Bumi (mendatar)', value: '40', unit: 'μT' },
        { label: 'Inti besi memperkuat', value: iron && v.current !== 0 ? formatNumber(field / rodField(v.turns, v.current, false), 0) : iron ? '65' : '1', unit: 'kali' },
      ],
      note: 'Kumparan contoh sepanjang 10 cm pada batang berdiameter 8 mm. Penguatan batang pendek hanya sekitar 65 kali walaupun besinya sendiri jauh lebih mudah dimagnetkan. Medan di kompas dihitung seolah batangnya magnet kecil, jadi kasar bila jaraknya dekat. Jarak kompas digambar tidak sesuai skala.',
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
