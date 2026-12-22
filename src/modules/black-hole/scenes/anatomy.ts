// Lanjut level: the radii around a non-rotating black hole drawn to scale (in units of r_s), an observer at r = x r_s, the
// Newtonian tidal estimate over 2 m, the Hawking temperature and the weak-field bending of light passing at b = 10 r_s.
import { formatFixed, formatNumber } from '../../../core/format';
import { SOLAR_MASS, hawkingTemperature, lightBending, schwarzschildRadius, tidalAcceleration, timeDilation } from '../../../core/physics/blackhole';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createStage, lengthParts, lengthText, sig4 } from './view';

interface AnatomyValues {
  mass: string;
  x: number;
}

const NAMES: Record<string, string> = {
  '10': 'Lubang hitam 10 massa Matahari',
  '1000': 'Lubang hitam 1.000 massa Matahari',
  '4300000': 'Sgr A*: 4,3 juta massa Matahari',
  '6500000000': 'M87*: 6,5 miliar massa Matahari',
};

const HEIGHT = 2; // m, separation of the two points in the tidal estimate
const MIN_TIDAL_RADIUS = 200; // m, below this 2 m is not small compared with r
const PHOTON_SPHERE = 1.5; // in r_s
const INNER_ORBIT = 3; // in r_s
const CX = 56;
const CY = 128;
const RS_PX = 15.5;

function orbitNote(x: number): string {
  if (x <= PHOTON_SPHERE) return 'Pengamat tepat di bola foton: di sini hanya cahaya yang bisa mengorbit melingkar, dan orbitnya tidak stabil.';
  if (x < INNER_ORBIT) return 'Pengamat di antara bola foton dan orbit stabil terdalam: orbit melingkar masih ada, tetapi tidak stabil. Gangguan kecil membuat benda jatuh ke dalam atau bergerak menjauh dari orbit itu.';
  if (x === INNER_ORBIT) return 'Pengamat tepat di orbit stabil terdalam, batas antara orbit melingkar yang stabil dan yang tidak stabil.';
  return 'Pengamat di luar orbit stabil terdalam: benda di sini bisa mengorbit melingkar dengan stabil.';
}

export function createScene(host: HTMLElement): Scene<AnatomyValues> {
  const stage = createStage(host, 'Cakrawala, bola foton, orbit stabil terdalam, dan posisi pengamat di sekitar lubang hitam, digambar sesuai skala');

  function draw({ mass, x }: AnatomyValues): Readout {
    const kg = Number(mass) * SOLAR_MASS;
    const rs = schwarzschildRadius(kg);
    const r = x * rs;
    const tidal = r >= MIN_TIDAL_RADIUS ? sig4(tidalAcceleration(kg, r, HEIGHT)) : null;
    const tidalHorizon = rs >= MIN_TIDAL_RADIUS ? sig4(tidalAcceleration(kg, rs, HEIGHT)) : null;
    const bend = lightBending(kg, 10 * rs);
    const bendText = formatNumber(bend, 4);
    const dotX = CX + x * RS_PX;
    const distance = formatFixed(x, 1);

    stage.clear();
    stage.label(200, 17, NAMES[mass] ?? `Lubang hitam ${mass} massa Matahari`, 'bh-strong', 'middle');
    stage.label(200, 33, 'Jarak dari pusat sesuai skala, dalam satuan r_{s}', 'bh-muted', 'middle');

    stage.line(CX, CY, 378, CY, '#475569', 1, '2 3');
    for (const tick of [5, 10, 15, 20]) {
      stage.line(CX + tick * RS_PX, CY - 3, CX + tick * RS_PX, CY + 3, '#94a3b8', 1);
      stage.label(CX + tick * RS_PX, CY + 18, `${tick} r_{s}`, 'bh-muted', 'middle');
    }
    stage.ring(CX, CY, INNER_ORBIT * RS_PX, COLORS.orbit, '5 3');
    stage.ring(CX, CY, PHOTON_SPHERE * RS_PX, COLORS.photon, '2 3');
    stage.circle(CX, CY, RS_PX, COLORS.hole, COLORS.horizon);
    stage.line(dotX, 68, dotX, CY, COLORS.observer, 1);
    stage.circle(dotX, CY, 4.5, COLORS.observer, '#0f172a');
    stage.label(Math.min(dotX, 325), 62, `pengamat: r = ${distance} r_{s}`, 'bh-text', 'middle', COLORS.observer);

    const legend: [string, string][] = [
      [COLORS.horizon, `Cakrawala r_{s} = ${lengthText(rs)}`],
      [COLORS.photon, `Bola foton 1,5 r_{s} = ${lengthText(PHOTON_SPHERE * rs)}`],
      [COLORS.orbit, `Orbit stabil terdalam 3 r_{s} = ${lengthText(INNER_ORBIT * rs)}`],
      [COLORS.observer, `Pengamat r = ${lengthText(r)}`],
    ];
    legend.forEach(([color, content], i) => {
      stage.circle(16, 211 + i * 20, 4, color);
      stage.label(26, 215 + i * 20, content, 'bh-muted');
    });

    // Light ray passing at b = 10 r_s: 3.5 px per r_s, drawn with the computed angle.
    stage.label(325, 194, 'Cahaya lewat', 'bh-text', 'middle', COLORS.light);
    stage.line(325, 210, 388, 210, '#64748b', 1, '3 3');
    stage.line(268, 210, 325, 210, COLORS.light, 2);
    stage.arrow(325, 210, 325 + 62 * Math.cos(bend), 210 + 62 * Math.sin(bend), COLORS.light, 2);
    stage.line(325, 210, 325, 245, '#64748b', 1, '2 2');
    stage.circle(325, 245, 3.5, COLORS.hole, COLORS.horizon);
    stage.label(319, 232, 'b = 10 r_{s}', 'bh-muted', 'end');
    stage.label(325, 270, `membelok ${bendText} rad`, 'bh-muted', 'middle');

    const meaningless = 'tidak bermakna';
    return {
      formulaHtml:
        `r<sub>s</sub> = 2GM / c² = <b>${lengthText(rs)}</b><br>` +
        (tidal ? `Δg = 2GMh / r³ = <b>${tidal} m/s²</b> untuk h = ${HEIGHT} m` : `Δg = 2GMh / r³ ${meaningless} di sini`),
      items: [
        { label: 'Radius cakrawala (rₛ)', ...lengthParts(rs) },
        { label: 'Bola foton (1,5 rₛ)', ...lengthParts(PHOTON_SPHERE * rs) },
        { label: 'Orbit stabil terdalam (3 rₛ)', ...lengthParts(INNER_ORBIT * rs) },
        { label: 'Jarak pengamat (r)', ...lengthParts(r) },
        { label: 'Faktor waktu pengamat diam', value: formatFixed(timeDilation(x), 4) },
        tidal ? { label: 'Pasang surut di r (h = 2 m)', value: tidal, unit: 'm/s²' } : { label: 'Pasang surut di r (h = 2 m)', value: meaningless },
        tidalHorizon ? { label: 'Pasang surut di cakrawala (h = 2 m)', value: tidalHorizon, unit: 'm/s²' } : { label: 'Pasang surut di cakrawala (h = 2 m)', value: meaningless },
        { label: 'Suhu Hawking', value: sig4(hawkingTemperature(kg)), unit: 'K' },
        { label: 'Pembelokan cahaya di b = 10 rₛ', value: bendText, unit: 'rad' },
      ],
      note: `${orbitNote(x)} Model lubang hitam tidak berputar; pasang surut memakai rumus Newton dan pembelokan cahaya memakai hampiran medan lemah.`,
    };
  }

  let values: AnatomyValues = { mass: '10', x: 3 };
  return {
    update(next) {
      values = next;
      return draw(values);
    },
    tick: () => draw(values),
    reset() {},
    destroy: stage.destroy,
  };
}
