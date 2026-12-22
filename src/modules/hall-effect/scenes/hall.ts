// Dasar level: a Hall slab in 3D, seen from the side the field B points to. Current I flows to the right (+x), B is perpendicular
// to the slab and points toward the viewer (+z of the physics; up, +y, in the picture). The carriers drift (electrons to the left,
// holes to the right), the magnetic force pushes both kinds to the near ("bawah", -y) edge, and the opposite charge is left on
// the far ("atas", +y) edge. A voltmeter shows V_H = V_top - V_bottom from hallVoltage() in core/physics/hall-effect.ts: positive
// for electrons, negative for holes. The thickness is fixed at 100 μm. Animated: the voltage builds up while carriers are pushed
// aside, then F_E balances F_B and the carriers run straight. The pace and the number of charges are illustrative. Before it is
// played the picture shows the steady state.
import { hallCoefficient, hallVoltage } from '../../../core/physics/hall-effect';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import {
  COLORS,
  COPPER_NOTE,
  MODEL_NOTE,
  carrierColor,
  carrierName,
  materialOf,
  mountSvg,
  rich,
  sci3,
  toAmpere,
  toTesla,
  hallParts,
  hallText,
  hallCoefficientText,
  COPPER_STAGE_LINES,
  WIDTH_TEXT,
} from './view';

export interface HallValues {
  material: string;
  /** Current, mA. */
  current: number;
  /** Field, mT. */
  field: number;
}

/** Fixed thickness of the slab on this level, μm. */
const DASAR_THICKNESS_UM = 100;

/** Slab in the picture: length along x, width between the edges along z, thickness along y (not to scale), px. */
const SLAB = { length: 200, width: 108, thick: 10 };
/** Meter to the right of the slab, stage px. */
const METER = { x: 346, y: 128, r: 21 };
/** Build-up time constant and drift speed on screen (illustrative), s and px/s. */
const BUILD_UP = 1.6;
const DRIFT = 34;
const SWERVE = 20; // px/s toward the edge while there is no Hall field yet

export function createScene(host: HTMLElement): Scene<HallValues> {
  const { root, svg } = mountSvg(
    host,
    'Keping Hall dilihat dari atas: arus ke kanan, medan magnet keluar halaman, pembawa muatan terdorong ke tepi bawah, dan voltmeter yang membaca tegangan Hall',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let values: HallValues;
  /** Seconds since the current was switched on; null before the run: the picture shows the steady state. */
  let time: number | null = null;
  const camera: Camera = { cx: 164, cy: 122, scale: 1, yaw: 0, pitch: 0.95 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): void {
    const m = materialOf(values.material);
    const vh = hallVoltage(m, toAmpere(values.current), toTesla(values.field), DASAR_THICKNESS_UM * 1e-6);
    const sign = m.sign;
    const color = carrierColor(m);
    const share = time === null ? 1 : 1 - Math.exp(-time / BUILD_UP); // of the final Hall voltage
    const steady = share > 0.985;
    layer.replaceChildren();

    rich(layer, 'he-strong', 8, 16, m.name);
    rich(layer, 'he-muted', 8, 30, `pembawa muatan: ${carrierName(m)} (${sign < 0 ? 'negatif' : 'positif'})`, 'start', color);
    rich(layer, 'he-text', 392, 16, `B = ${values.field} mT`, 'end', COLORS.field);
    rich(layer, 'he-small', 392, 30, 'tegak lurus keping, ke arahmu', 'end');

    const [x, z, top] = [SLAB.length / 2, SLAB.width / 2, SLAB.thick / 2];
    view.box([0, 0, 0], [SLAB.length, SLAB.thick, SLAB.width], '#64748b', { bias: -500 });
    // edge strips: the near edge takes the carriers' sign, the far edge the opposite sign, stronger as the voltage builds up
    const edgeColor = (s: number) => (s < 0 ? COLORS.electron : COLORS.hole);
    const strip = (z0: number, z1: number, s: number) =>
      view.face([[-x, top, z0], [x, top, z0], [x, top, z1], [-x, top, z1]], edgeColor(s), { bias: -400, opacity: 0.35 * share });
    strip(-z, -z + 15, -sign);
    strip(z - 15, z, sign);
    const charge = (p: Vec3, s: number, r: number, bias: number) => {
      view.ball(p, r, edgeColor(s), { bias });
      view.label(p, 'he-sign', s < 0 ? '−' : '+', { dy: 3.2 });
    };
    const slots = [0, 1, 2, 5, 6, 7]; // slots 3 and 4 stay free for the Hall contacts
    const order = [2, 5, 0, 7, 1, 6];
    const collected = Math.round(share * order.length);
    for (const slot of slots) {
      if (order.indexOf(slot) >= collected) continue;
      const at = -x + 14 + (slot * (2 * x - 28)) / 7;
      charge([at, top + 4, -z + 8], -sign, 5, 100);
      charge([at, top + 4, z - 8], sign, 5, 100);
    }

    // field arrows through the slab
    for (const fx of [-75, -25, 25, 75]) for (const fz of [-22, 22]) view.arrow([fx, top, fz], [fx, top + 32, fz], COLORS.field, 1.8, { bias: 300, opacity: 0.55 });

    // carriers: they drift along x and swerve to the near edge as long as F_B is larger than F_E
    const drift = sign < 0 ? -1 : 1;
    const t = time ?? 0;
    const span = SLAB.length - 24;
    const lanes = [-30, -14, 2, 18, 32];
    lanes.forEach((lane, i) => {
      for (const start of [0, 0.5]) {
        const phase = ((t * DRIFT) / span + start + i * 0.21) % 1;
        const age = (phase * span) / DRIFT; // s since this carrier entered
        // sideways way since it entered: integral of SWERVE exp(-t / BUILD_UP)
        const entered = Math.max(0, t - age);
        const aside = time === null ? 0 : SWERVE * BUILD_UP * (Math.exp(-entered / BUILD_UP) - Math.exp(-t / BUILD_UP));
        const p: Vec3 = [drift * (phase * span - span / 2), top + 5, Math.min(z - 10, lane + aside)];
        const followed = i === 2 && start === 0;
        if (!followed) {
          charge(p, sign, 5, 200);
          continue;
        }
        charge(p, sign, 7, 400);
        view.arrow([p[0] + drift * 8, p[1], p[2]], [p[0] + drift * 27, p[1], p[2]], color, 2.5, { bias: 500 });
        view.label([p[0] + drift * 27, p[1], p[2]], 'he-small', 'v', { dx: drift * 5, dy: 3, fill: color });
        view.arrow([p[0], p[1], p[2] + 8], [p[0], p[1], p[2] + 34], COLORS.force, 3, { bias: 500 });
        view.label([p[0], p[1], p[2] + 34], 'he-small', 'F_{B}', { dx: 11, dy: 0, fill: COLORS.force });
        if (share > 0.05) {
          view.arrow([p[0], p[1], p[2] - 8], [p[0], p[1], p[2] - 8 - 26 * share], COLORS.electric, 3, { bias: 500 });
          view.label([p[0], p[1], p[2] - 8 - 26 * share], 'he-small', 'F_{E}', { dx: 11, dy: 6, fill: COLORS.electric });
        }
      }
    });

    // current leads
    view.line([[-x - 44, 0, 0], [-x, 0, 0]], COLORS.current, 3);
    view.arrow([-x - 40, 0, 0], [-x - 4, 0, 0], COLORS.current, 3, { bias: 10 });
    view.line([[x, 0, 0], [x + 30, 0, 0]], COLORS.current, 3);
    view.arrow([x + 2, 0, 0], [x + 30, 0, 0], COLORS.current, 3, { bias: 10 });
    view.label([-x - 44, 0, 0], 'he-text', `I = ${values.current} mA`, { dy: -9, anchor: 'start', fill: COLORS.current });

    // Hall contacts and the voltmeter beside the slab
    for (const side of [-1, 1]) {
      const contact = view.at([8, 0, side * z]);
      const y = METER.y + side * 60;
      layer.append(svgEl('polyline', { class: 'he-wire', points: `${contact.x.toFixed(1)},${contact.y.toFixed(1)} ${contact.x.toFixed(1)},${y} ${METER.x},${y} ${METER.x},${METER.y + side * METER.r}` }));
      view.box([8, 2, side * z], [10, 12, 6], '#e2e8f0', { bias: 50 });
    }
    view.label([8, 0, -z], 'he-small', 'tepi atas (+y)', { dx: 14, dy: -17, anchor: 'start' });
    view.label([8, 0, z], 'he-small', 'tepi bawah (−y)', { dx: 14, dy: 17, anchor: 'start' });
    view.paint(layer);
    // the needle swings to the right for a positive and to the left for a negative voltage
    const needle = (sign < 0 ? 1 : -1) * share * 0.9;
    layer.append(
      svgEl('circle', { cx: METER.x, cy: METER.y, r: METER.r, fill: '#1e293b', stroke: '#e2e8f0', 'stroke-width': 1.8 }),
      svgEl('line', { x1: METER.x, y1: METER.y + 6, x2: (METER.x + 20 * Math.sin(needle)).toFixed(1), y2: (METER.y + 6 - 20 * Math.cos(needle)).toFixed(1), stroke: COLORS.curve, 'stroke-width': 2 }),
    );
    rich(layer, 'he-small', METER.x, METER.y + 16, 'V', 'middle');
    // polarity at the terminals: the far contact is higher for electrons, lower for holes
    rich(layer, 'he-strong', METER.x + 12, METER.y - 25, sign < 0 ? '+' : '−', 'start', edgeColor(-sign));
    rich(layer, 'he-strong', METER.x + 12, METER.y + 34, sign < 0 ? '−' : '+', 'start', edgeColor(sign));

      // result
      rich(layer, 'he-text', 200, 216, 'V_{H} = V_{atas} − V_{bawah} =', 'end');
      rich(layer, 'he-big', 206, 217, steady ? hallText(vh) : hallText(vh * share), 'start', COLORS.curve);
      rich(
        layer,
        'he-text',
        200,
        236,
        !steady
          ? 'Muatan menumpuk di tepi: F_{E} tumbuh sampai menyamai F_{B}'
          : sign < 0
          ? 'V_{H} positif: tepi bawah bermuatan negatif, jadi pembawanya elektron'
          : 'V_{H} negatif: tepi bawah bermuatan positif, jadi pembawanya lubang',
        'middle',
      );
      rich(layer, 'he-small', 200, 254, `tebal keping t = ${DASAR_THICKNESS_UM} μm (tetap), lebar w = ${WIDTH_TEXT}; jumlah tanda muatan hanya ilustrasi`, 'middle');
      if (m.id === 'copper') {
        rich(layer, 'he-small', 200, 270, COPPER_STAGE_LINES[0], 'middle');
        rich(layer, 'he-small', 200, 282, COPPER_STAGE_LINES[1], 'middle');
      } else {
        rich(layer, 'he-small', 200, 270, 'Model satu pembawa muatan; nilai bahan dibulatkan', 'middle');
        rich(layer, 'he-small', 200, 282, 'dan ilustratif. Gaya listrik F_{E} mengimbangi gaya magnet F_{B}.', 'middle');
      }

  }

  return {
    update(next: HallValues) {
      values = next;
      time = null;
      draw();
      const m = materialOf(values.material);
      const vh = hallVoltage(m, toAmpere(values.current), toTesla(values.field), DASAR_THICKNESS_UM * 1e-6);
      const rh = hallCoefficient(m);
      const vhText = hallText(vh);
      const sign = m.sign;
      const parts = hallParts(vh);
      const nText = sci3(m.density);
      const magnitude = hallText(Math.abs(vh), false);
      const formulaHtml =
        `R<sub>H</sub> = 1 / (n q) = 1 / (${nText} m<sup>−3</sup> × (${sign < 0 ? '−' : '+'}e)) = <b>${hallCoefficientText(rh)} m<sup>3</sup>/C</b>` +
        `<br>|V<sub>H</sub>| = I B / (n e t) = ${values.current} mA × ${values.field} mT / (${nText} m<sup>−3</sup> × e × ${DASAR_THICKNESS_UM} μm) = ${magnitude}` +
        `<br>V<sub>H</sub> = V<sub>atas</sub> − V<sub>bawah</sub> = −R<sub>H</sub> I B / t = <b>${vhText}</b>` +
        `<br>${sign < 0 ? 'V<sub>H</sub> &gt; 0 → pembawa muatan negatif (elektron)' : 'V<sub>H</sub> &lt; 0 → pembawa muatan positif (lubang)'}`;

      readout = {
        formulaHtml,
        items: [
          { label: 'Bahan', value: m.name },
          { label: 'Arus (I)', value: values.current, unit: 'mA' },
          { label: 'Medan magnet (B)', value: values.field, unit: 'mT' },
          { label: 'Tebal keping (t, tetap)', value: DASAR_THICKNESS_UM, unit: 'μm' },
          { label: 'Konsentrasi pembawa (n)', value: nText, unit: 'm⁻³' },
          { label: 'Tegangan Hall (V_H = V_atas − V_bawah)', value: parts.value, unit: parts.unit },
          { label: 'Koefisien Hall (R_H)', value: hallCoefficientText(rh), unit: 'm³/C' },
          { label: 'Jenis pembawa dari tanda V_H', value: sign < 0 ? 'elektron (negatif)' : 'lubang (positif)' },
        ],
        note: `${m.id === 'copper' ? `${COPPER_NOTE} ` : ''}${MODEL_NOTE} Jumlah tanda muatan dan lama penumpukannya di gambar hanya ilustrasi; sebenarnya keadaan tunak tercapai jauh lebih cepat daripada satu detik. Pada tegangan Hall yang tetap, gaya listrik dari muatan di tepi mengimbangi gaya magnet, sehingga pembawa berikutnya bergerak lurus.`,
      };
      return readout;
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      draw();
      return readout;
    },
    reset() {
      time = null;
      orbit.reset();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
