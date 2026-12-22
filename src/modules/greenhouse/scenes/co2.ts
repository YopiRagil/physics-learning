// Lanjut level: long-term warming against CO2 concentration, with the band of likely climate sensitivity (2.5 to 4 deg C).
import { co2Forcing, equilibriumWarming } from '../../../core/physics/greenhouse';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const X = (ppm: number): number => 50 + ((ppm - 280) / 720) * 330;
const Y = (t: number): number => 250 - (t / 8) * 220;

export function createScene(host: HTMLElement): Scene<{ co2: number; sensitivity: number }> {
  const kit = createKit(host, 'Grafik kenaikan suhu kesetimbangan terhadap konsentrasi karbon dioksida');
  let readout: Readout;
  return {
    update({ co2, sensitivity }) {
      const forcing = co2Forcing(co2);
      const warming = equilibriumWarming(co2, sensitivity);
      const points = (s: number) => {
        const list: string[] = [];
        for (let ppm = 280; ppm <= 1000; ppm += 20) list.push(`${X(ppm).toFixed(1)} ${Y(equilibriumWarming(ppm, s)).toFixed(1)}`);
        return list;
      };
      kit.clear();
      for (let t = 0; t <= 8; t += 2) {
        kit.line(50, Y(t), 380, Y(t), 'var(--c-stage-muted)', t === 0 ? 1 : 0.3);
        kit.text(44, Y(t) + 4, `${t}`, 'k-muted', 'end');
      }
      for (const ppm of [280, 420, 560, 1000]) kit.text(X(ppm), 266, `${ppm}`, 'k-muted', 'middle');
      kit.text(215, 284, 'CO₂ (ppm)', 'k-muted', 'middle');
      kit.text(8, 18, 'Kenaikan suhu ΔT (°C)', 'k-muted');
      kit.path(`M ${points(4).join(' L ')} L ${points(2.5).reverse().join(' L ')} Z`, 'none', 0, 'rgba(248,113,113,0.25)');
      kit.path(`M ${points(sensitivity).join(' L ')}`, '#f87171', 2.5);
      kit.line(X(co2), 250, X(co2), Y(warming), '#facc15', 1.5, '4 3');
      kit.circle(X(co2), Y(warming), 5, '#facc15');
      kit.text(60, 44, `ΔT = ${formatFixed(warming, 2)} °C pada ${co2} ppm`, 'k-strong');
      kit.text(60, 62, 'Pita: kepekaan 2,5 sampai 4 °C', 'k-muted');
      readout = {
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
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
