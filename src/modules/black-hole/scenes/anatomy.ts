// Lanjut level: the radii around a non-rotating black hole drawn to scale in 3D (in units of r_s), an observer at r = x r_s, the
// Newtonian tidal estimate over 2 m, the Hawking temperature and the weak-field bending of light passing at b = 10 r_s.
import { formatFixed, formatNumber } from '../../../core/format';
import { SOLAR_MASS, hawkingTemperature, lightBending, schwarzschildRadius, tidalAcceleration, timeDilation } from '../../../core/physics/blackhole';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, ballCircles, createStage, drawHole, facing, levelRing, lengthParts, lengthText, sig4 } from './view';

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
const RS_PX = 15.5;

function orbitNote(x: number): string {
  if (x <= PHOTON_SPHERE) return 'Pengamat tepat di bola foton: di sini hanya cahaya yang bisa mengorbit melingkar, dan orbitnya tidak stabil.';
  if (x < INNER_ORBIT) return 'Pengamat di antara bola foton dan orbit stabil terdalam: orbit melingkar masih ada, tetapi tidak stabil. Gangguan kecil membuat benda jatuh ke dalam atau bergerak menjauh dari orbit itu.';
  if (x === INNER_ORBIT) return 'Pengamat tepat di orbit stabil terdalam, batas antara orbit melingkar yang stabil dan yang tidak stabil.';
  return 'Pengamat di luar orbit stabil terdalam: benda di sini bisa mengorbit melingkar dengan stabil.';
}

export function createScene(host: HTMLElement): Scene<AnatomyValues> {
  // World origin: the centre of the hole. The first view keeps the distances along x at full length.
  const camera: Camera = { cx: 60, cy: 124, scale: 1, yaw: 0, pitch: 0.42 };
  const stage = createStage(host, 'Cakrawala, bola foton, orbit stabil terdalam, dan posisi pengamat di sekitar lubang hitam, digambar sesuai skala', camera);
  const { view } = stage;
  const orbit = attachOrbit(stage.svg, camera, () => void draw(values), { yaw: 0.15, pitch: [0.2, 0.5] });

  function draw({ mass, x }: AnatomyValues): Readout {
    const kg = Number(mass) * SOLAR_MASS;
    const rs = schwarzschildRadius(kg);
    const r = x * rs;
    const tidal = r >= MIN_TIDAL_RADIUS ? sig4(tidalAcceleration(kg, r, HEIGHT)) : null;
    const tidalHorizon = rs >= MIN_TIDAL_RADIUS ? sig4(tidalAcceleration(kg, rs, HEIGHT)) : null;
    const bend = lightBending(kg, 10 * rs);
    const bendText = formatNumber(bend, 4);
    const dotX = x * RS_PX;
    const distance = formatFixed(x, 1);

    stage.clear();
    stage.label(200, 17, NAMES[mass] ?? `Lubang hitam ${mass} massa Matahari`, 'bh-strong', 'middle');
    stage.label(200, 33, 'Jarak dari pusat sesuai skala, dalam satuan r_{s}', 'bh-muted', 'middle');

    view.line([[0, 0, 0], [322, 0, 0]], '#64748b', 1, { dash: '2 3', bias: -200 });
    for (const tick of [5, 10, 15, 20]) {
      view.line([[tick * RS_PX, 0, -7], [tick * RS_PX, 0, 7]], '#94a3b8', 1);
      view.label([tick * RS_PX, 0, 0], 'bh-muted', `${tick} r_{s}`, { dy: 18 });
    }
    levelRing(view, [0, 0, 0], INNER_ORBIT * RS_PX, COLORS.orbit, 2);
    // the photon sphere: a clear shell around the hole
    const shell = PHOTON_SPHERE * RS_PX;
    ballCircles(view, [0, 0, 0], shell, COLORS.photon, -1, { opacity: 0.6, bias: -8 });
    drawHole(view, camera, [0, 0, 0], RS_PX);
    view.face(facing(camera, [0, 0, 0], shell), COLORS.photon, { opacity: 0.14, stroke: COLORS.photon, bias: -5 });
    ballCircles(view, [0, 0, 0], shell, COLORS.photon, 1, { opacity: 0.55, bias: 6 });
    view.line([[dotX, 0, 0], [dotX, 58, 0]], COLORS.observer, 1, { bias: 40 });
    view.ball([dotX, 0, 0], 5, COLORS.observer, { bias: 45 });
    view.label([Math.min(dotX, 262), 58, 0], 'bh-text', `pengamat: r = ${distance} r_{s}`, { dy: -6, fill: COLORS.observer });
    view.paint(stage.layer);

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
    reset() {
      orbit.reset();
      draw(values);
    },
    destroy: stage.destroy,
  };
}
