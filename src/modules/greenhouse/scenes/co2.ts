// Lanjut level: long-term warming against CO2 concentration, with the band of likely climate sensitivity (2.5 to 4 deg C) as a
// solid 3D shape and the chosen sensitivity as a ribbon across it. The axes lie in the front plane of the solid.
import { co2Forcing, equilibriumWarming } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';

const WIDTH = 330;
const DEPTH = 26;
const X = (ppm: number): number => ((ppm - 280) / 720 - 0.5) * WIDTH;
const Y = (t: number): number => (t / 8) * 220;

export function createScene(host: HTMLElement): Scene<{ co2: number; sensitivity: number }> {
  const camera: Camera = { cx: 215, cy: 250, scale: 1, yaw: 0, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Grafik kenaikan suhu kesetimbangan terhadap konsentrasi karbon dioksida', camera);
  let values = { co2: 420, sensitivity: 3 };

  const draw = (): Readout => {
    const { co2, sensitivity } = values;
    const forcing = co2Forcing(co2);
    const warming = equilibriumWarming(co2, sensitivity);
    const points = (s: number, z: number): Vec3[] => {
      const list: Vec3[] = [];
      for (let ppm = 280; ppm <= 1000; ppm += 30) list.push([X(ppm), Y(equilibriumWarming(ppm, s)), z]);
      return list;
    };
    /** Strip from the front plane to the back along the curve of sensitivity s. */
    const strip = (s: number, color: string, bias: number) => {
      const [front, back] = [points(s, 0), points(s, -DEPTH)];
      for (let i = 1; i < front.length; i += 1) view.face([front[i - 1], front[i], back[i], back[i - 1]], color, { bias });
    };
    kit.clear();
    floor(view, -WIDTH / 2, WIDTH / 2, 0, DEPTH, '#334155', -DEPTH / 2, 5);
    for (let t = 0; t <= 8; t += 2) {
      view.line([[-WIDTH / 2, Y(t), 0], [WIDTH / 2, Y(t), 0]], '#94a3b8', t === 0 ? 1 : 0.5, { bias: BEHIND / 2, opacity: t === 0 ? 1 : 0.6 });
      view.label([-WIDTH / 2, Y(t), 0], 'k-muted', `${t}`, { dx: -6, dy: 4, anchor: 'end' });
    }
    for (const ppm of [280, 420, 560, 1000]) view.label([X(ppm), -5, 0], 'k-muted', `${ppm}`, { dy: 12 });
    strip(4, '#7f3a40', -300);
    view.face([...points(4, 0), ...points(2.5, 0).reverse()], '#5c2a30', { bias: -200, stroke: '#a3535a' });
    strip(sensitivity, shade('#f87171', 0.85), -100);
    view.line(points(sensitivity, 0), '#f87171', 2.8, { bias: -50 });
    view.line([[X(co2), 0, 0], [X(co2), Y(warming), 0]], '#facc15', 1.8, { dash: '4 3', bias: 100 });
    view.ball([X(co2), Y(warming), 0], 6, '#facc15', { bias: 110 });
    view.paint(kit.layer);
    kit.text(215, 284, 'CO₂ (ppm)', 'k-muted', 'middle');
    kit.text(8, 18, 'Kenaikan suhu ΔT (°C)', 'k-muted');
    kit.text(60, 44, `ΔT = ${formatFixed(warming, 2)} °C pada ${co2} ppm`, 'k-strong');
    kit.text(60, 62, 'Pita: kepekaan 2,5 sampai 4 °C', 'k-muted');
    return {
      formulaHtml:
        `ΔF = 5,35 × ln(C/280) = <b>${formatFixed(forcing, 2)} W/m²</b>` +
        `<br>ΔT = S × log₂(C/280) = <b>${formatFixed(warming, 2)} °C</b>`,
      items: [
        { label: 'Konsentrasi CO₂ (C)', value: co2, unit: 'ppm' },
        { label: 'Forsing radiatif (ΔF)', value: formatFixed(forcing, 2), unit: 'W/m²' },
        { label: 'Kenaikan suhu jangka panjang (ΔT)', value: formatFixed(warming, 2), unit: '°C' },
      ],
      note: 'Ini kenaikan setelah Bumi mencapai keseimbangan baru, bukan pemanasan yang sudah terjadi hari ini. Gas rumah kaca lain tidak dihitung.',
    };
  };
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.14, pitch: [0.1, 0.35] });

  return {
    update(next) {
      values = next;
      return draw();
    },
    tick: () => draw(),
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
