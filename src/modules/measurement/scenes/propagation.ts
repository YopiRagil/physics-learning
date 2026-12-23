// Lanjut level: propagation of uncertainty for a rectangular plate with sides p and l (mm) measured with uncertainties dp and dl.
// Operations: the sum p + l (absolute uncertainties add), the product p l (relative uncertainties add) and the square p^2
// (relative uncertainty doubles). Each is shown worst case and in quadrature. The drawing keeps a fixed scale for the sides;
// the uncertainties are drawn magnified by a stated factor (1, 2 or 5 times a power of ten) chosen per setting so the
// shaded worst-case ring is visible but the inner rectangle never vanishes. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { powerRelative, productRelative, sumUncertainty } from '../../../core/physics/measurement';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, fmt, mountSvg, niceFloor, roundResult, sig3 } from './view';

const X0 = 42; // screen position of the fixed corner of the plate
const Y0 = 48;
const THICK = 14; // px, thickness of the plate
const MM = 1.3; // px per mm for the sides
const COL = 222;
const BAR_MAX = 170;

export interface PropagationValues {
  /** 'sum', 'product' or 'square' */
  operation: string;
  /** mm */
  p: number;
  /** mm */
  dp: number;
  /** mm */
  l: number;
  /** mm */
  dl: number;
}

/** Pure physics for this scene: value and absolute uncertainties in mm (sum) or mm² (product, square), relative as fractions. */
export function computePropagation({ operation, p, dp, l, dl }: PropagationValues) {
  if (operation === 'sum') {
    const value = p + l;
    const u = sumUncertainty(dp, dl);
    return { operation, value, worst: u.worst, quadrature: u.quadrature, relWorst: u.worst / value, relQuad: u.quadrature / value, relP: dp / p, relL: dl / l };
  }
  if (operation === 'product') {
    const value = p * l;
    const rel = productRelative(p, dp, l, dl);
    return { operation, value, worst: rel.worst * value, quadrature: rel.quadrature * value, relWorst: rel.worst, relQuad: rel.quadrature, relP: dp / p, relL: dl / l };
  }
  if (operation === 'square') {
    const value = p * p;
    const rel = powerRelative(p, dp, 2);
    return { operation, value, worst: rel * value, quadrature: rel * value, relWorst: rel, relQuad: rel, relP: dp / p, relL: dl / l };
  }
  throw new RangeError(`unknown operation ${operation}`);
}

/** Both sides and the uncertainties used: the square has p twice. */
function sidesOf({ operation, p, dp, l, dl }: PropagationValues) {
  return operation === 'square' ? { p, dp, l: p, dl: dp } : { p, dp, l, dl };
}

/** Factor by which the drawing magnifies the uncertainties. */
function magnification(values: PropagationValues): number {
  const { p, dp, l, dl } = sidesOf(values);
  return niceFloor(0.25 / Math.max(dp / p, dl / l));
}

/** Drawn sides and magnified uncertainties, px. */
function drawnSides(values: PropagationValues) {
  const { p, dp, l, dl } = sidesOf(values);
  const mag = magnification(values);
  return { w: p * MM, h: l * MM, ew: mag * dp * MM, eh: mag * dl * MM };
}

const pct = (fraction: number) => formatFixed(fraction * 100, 2);

export function createScene(host: HTMLElement): Scene<PropagationValues> {
  const { root, svg } = mountSvg(host, 'Pelat persegi panjang p kali l dengan rentang ketidakpastian, dan batang perbandingan ketidakpastian');
  const title = svgEl('text', { class: 'ms-muted', x: 10, y: 14 });
  const labelP = svgEl('text', { class: 'ms-text', x: X0 });
  const labelL = svgEl('text', { class: 'ms-text', x: X0 });
  labelP.style.fill = COLORS.a;
  labelL.style.fill = COLORS.b;
  svg.append(title, labelP, labelL);

  const picture = createPicture3d(svg, { cx: X0, cy: Y0, scale: 1, yaw: 0.2, pitch: 0.2 }, (view) => {
    // the top left corner is fixed, the far edges carry the magnified uncertainty
    const { w, h, ew, eh } = drawnSides(values);
    const front = THICK / 2;
    const on = (x: number, y: number, z = front): Vec3 => [x, -y, z];
    const frame = (x: number, y: number) => [on(0, 0), on(x, 0), on(x, y), on(0, y), on(0, 0)];
    if (values.operation !== 'sum') {
      // worst-case range: a glass slab around the plate and a shaded ring on it
      view.box([(w + ew) / 2, -(h + eh) / 2, 0], [w + ew, h + eh, THICK - 2], COLORS.band, { opacity: 0.35, bias: -100 });
      view.face([...frame(w + ew, h + eh), ...frame(w - ew, h - eh).reverse()], COLORS.band, { opacity: 0.4, bias: 100 });
      for (const [x, y] of [[w + ew, h + eh], [w - ew, h - eh]]) view.line(frame(x, y), '#c4b5fd', 1.4, { dash: '4 3', bias: 110 });
    }
    view.box([w / 2, -h / 2, 0], [w, h, THICK], '#64748b');
    view.box([w / 2, -h, 0], [w, 3.5, THICK + 2], COLORS.a, { bias: 120 });
    view.box([w, -h / 2, 0], [3.5, h, THICK + 2], COLORS.b, { bias: 121 });
    // error bars: p's under the bottom edge at the right end, l's beside the right edge at the bottom end
    const yb = h + Math.max(8, eh + 6);
    const xb = w + Math.max(8, ew + 6);
    view.line([on(w - ew, yb), on(w + ew, yb)], COLORS.a, 1.5);
    view.line([on(xb, h - eh), on(xb, h + eh)], COLORS.b, 1.5);
    for (const side of [-1, 1]) {
      view.line([on(w + side * ew, yb - 4), on(w + side * ew, yb + 4)], COLORS.a, 1.5);
      view.line([on(xb - 4, h + side * eh), on(xb + 4, h + side * eh)], COLORS.b, 1.5);
    }
    // side labels under the drawing, one per line
    const lowest = Math.max(view.at(on(0, h + eh)).y, view.at(on(w + ew, yb)).y);
    labelP.setAttribute('y', fmt(lowest + 18));
    labelL.setAttribute('y', fmt(lowest + 33));
  }, 'ms-halo', { yaw: 0.3, pitch: [0.1, 0.35] });

  const opText = svgEl('text', { class: 'ms-strong', x: COL, y: 40 });
  const valueText = svgEl('text', { class: 'ms-text', x: COL, y: 58 });
  const worstText = svgEl('text', { class: 'ms-text', x: COL, y: 76 });
  const quadText = svgEl('text', { class: 'ms-text', x: COL, y: 92 });
  svg.append(opText, valueText, worstText, quadText);
  const bars = [0, 1, 2, 3].map((i) => {
    const y = 116 + 26 * i;
    const label = svgEl('text', { class: 'ms-muted', x: COL, y });
    const rect = svgEl('rect', { x: COL, y: y + 4, height: 8, rx: 2 });
    svg.append(label, rect);
    return { label, rect };
  });
  const resultWorst = svgEl('text', { class: 'ms-strong', x: COL, y: 230 });
  const resultQuad = svgEl('text', { class: 'ms-strong', x: COL, y: 246 });
  const note1 = svgEl('text', { class: 'ms-muted', x: 10, y: 272 });
  const note2 = svgEl('text', { class: 'ms-muted', x: 10, y: 288 });
  svg.append(resultWorst, resultQuad, note1, note2);

  let values: PropagationValues;
  let readout: Readout;

  function update(next: PropagationValues): Readout {
    values = next;
    picture.redraw();
    const { operation } = values;
    const square = operation === 'square';
    const { p, dp, l, dl } = sidesOf(values);
    const r = computePropagation(values);
    const mag = magnification(values);

    labelP.textContent = `p = ${formatNumber(p, 0)} ± ${formatFixed(dp, 1)} mm (sisi bawah)`;
    labelL.textContent = square ? 'sisi kanan juga p' : `l = ${formatNumber(l, 0)} ± ${formatFixed(dl, 1)} mm (sisi kanan)`;
    title.textContent = `${square ? 'Persegi p × p' : 'Persegi panjang p × l'}; ketidakpastian digambar ×${formatNumber(mag, 0)}`;

    const unit = operation === 'sum' ? 'mm' : 'mm²';
    const valueShown = formatNumber(r.value, 0);
    const absShown = (v: number) => (operation === 'sum' ? formatFixed(v, 2) : sig3(v));
    const worst = roundResult(r.value, r.worst);
    const quad = roundResult(r.value, r.quadrature);
    const name = operation === 'sum' ? 'Jumlah S = p + l' : operation === 'product' ? 'Hasil kali A = p × l' : 'Kuadrat A = p²';
    const symbol = operation === 'sum' ? 'S' : 'A';
    opText.textContent = name;
    valueText.textContent = `${symbol} = ${valueShown} ${unit}`;
    worstText.textContent = `Terburuk: ±${absShown(r.worst)} ${unit} (${pct(r.relWorst)} %)`;
    quadText.textContent = `Kuadratur: ±${absShown(r.quadrature)} ${unit} (${pct(r.relQuad)} %)`;
    resultWorst.textContent = `${symbol} = (${worst.value} ± ${worst.uncertainty}) ${unit}`;
    resultQuad.textContent = square ? '(kedua cara sama untuk p²)' : `${symbol} = (${quad.value} ± ${quad.uncertainty}) ${unit}`;
    resultQuad.setAttribute('class', square ? 'ms-muted' : 'ms-strong');

    // comparison bars, scaled to the largest bar
    const entries: [string, number, string][] =
      operation === 'sum'
        ? [
            [`Δp = ${formatFixed(dp, 2)} mm`, dp, COLORS.a],
            [`Δl = ${formatFixed(dl, 2)} mm`, dl, COLORS.b],
            [`Terburuk Δp + Δl = ${formatFixed(r.worst, 2)} mm`, r.worst, COLORS.band],
            [`Kuadratur √(Δp² + Δl²) = ${formatFixed(r.quadrature, 2)} mm`, r.quadrature, COLORS.result],
          ]
        : operation === 'product'
          ? [
              [`Δp/p = ${pct(r.relP)} %`, r.relP, COLORS.a],
              [`Δl/l = ${pct(r.relL)} %`, r.relL, COLORS.b],
              [`Terburuk Δp/p + Δl/l = ${pct(r.relWorst)} %`, r.relWorst, COLORS.band],
              [`Kuadratur = ${pct(r.relQuad)} %`, r.relQuad, COLORS.result],
            ]
          : [
              [`Δp/p = ${pct(r.relP)} %`, r.relP, COLORS.a],
              [`2 Δp/p = ${pct(r.relWorst)} %`, r.relWorst, COLORS.band],
            ];
    const largest = Math.max(...entries.map((e) => e[1]));
    bars.forEach((bar, i) => {
      const entry = entries[i];
      bar.label.setAttribute('visibility', entry ? 'visible' : 'hidden');
      bar.rect.setAttribute('visibility', entry ? 'visible' : 'hidden');
      if (!entry) return;
      bar.label.textContent = entry[0];
      bar.rect.setAttribute('width', fmt(Math.max(1, (entry[1] / largest) * BAR_MAX)));
      bar.rect.setAttribute('fill', entry[2]);
    });

    if (operation === 'sum') {
      note1.textContent = 'Pada jumlah, ketidakpastian mutlak (mm) yang digabung.';
      note2.textContent = 'Kuadratur lebih kecil: galat p dan l jarang sama-sama maksimum dan searah.';
    } else if (operation === 'product') {
      note1.textContent = 'Pada hasil kali, ketidakpastian relatif (%) yang digabung.';
      note2.textContent = 'Daerah ungu: rentang luas kasus terburuk.';
    } else {
      note1.textContent = 'p dikali dirinya sendiri: galat kedua faktor selalu searah,';
      note2.textContent = 'jadi Δ(p²)/p² = 2 Δp/p. Penggeser l dan Δl tidak dipakai.';
    }

    const items =
      operation === 'square'
        ? [
            { label: 'Operasi', value: 'Kuadrat (A = p²)' },
            { label: 'p', value: `${formatNumber(p, 0)} ± ${formatFixed(dp, 1)}`, unit: 'mm' },
            { label: 'Ketidakpastian relatif p (Δp/p)', value: pct(r.relP), unit: '%' },
          ]
        : [
            { label: 'Operasi', value: operation === 'sum' ? 'Jumlah (S = p + l)' : 'Hasil kali (A = p × l)' },
            { label: 'p', value: `${formatNumber(p, 0)} ± ${formatFixed(dp, 1)}`, unit: 'mm' },
            { label: 'l', value: `${formatNumber(l, 0)} ± ${formatFixed(dl, 1)}`, unit: 'mm' },
            { label: 'Ketidakpastian relatif p (Δp/p)', value: pct(r.relP), unit: '%' },
            { label: 'Ketidakpastian relatif l (Δl/l)', value: pct(r.relL), unit: '%' },
          ];
    items.push(
      { label: operation === 'sum' ? 'Hasil (S)' : 'Hasil (A)', value: valueShown, unit },
      { label: 'Ketidakpastian terburuk', value: absShown(r.worst), unit },
      { label: 'Ketidakpastian terburuk relatif', value: pct(r.relWorst), unit: '%' },
      { label: 'Ketidakpastian kuadratur', value: absShown(r.quadrature), unit },
      { label: 'Ketidakpastian kuadratur relatif', value: pct(r.relQuad), unit: '%' },
      { label: 'Hasil (terburuk)', value: `(${worst.value} ± ${worst.uncertainty})`, unit },
    );
    if (!square) items.push({ label: 'Hasil (kuadratur)', value: `(${quad.value} ± ${quad.uncertainty})`, unit });

    const formulaHtml =
      operation === 'sum'
        ? `S = p + l = ${formatNumber(p, 0)} + ${formatNumber(l, 0)} = <b>${valueShown}</b> mm<br>` +
          `ΔS<sub>terburuk</sub> = Δp + Δl = <b>${formatFixed(r.worst, 2)}</b> mm, ΔS<sub>kuadratur</sub> = √(Δp² + Δl²) = <b>${formatFixed(r.quadrature, 2)}</b> mm`
        : operation === 'product'
          ? `A = p × l = ${formatNumber(p, 0)} × ${formatNumber(l, 0)} = <b>${valueShown}</b> mm²<br>` +
            `ΔA/A<sub>terburuk</sub> = Δp/p + Δl/l = ${pct(r.relP)} % + ${pct(r.relL)} % = <b>${pct(r.relWorst)}</b> %, ΔA = <b>${sig3(r.worst)}</b> mm²<br>` +
            `ΔA/A<sub>kuadratur</sub> = √[(Δp/p)² + (Δl/l)²] = <b>${pct(r.relQuad)}</b> %, ΔA = <b>${sig3(r.quadrature)}</b> mm²`
          : `A = p² = ${formatNumber(p, 0)}² = <b>${valueShown}</b> mm²<br>` +
            `ΔA/A = 2 Δp/p = 2 × ${pct(r.relP)} % = <b>${pct(r.relWorst)}</b> %, ΔA = <b>${sig3(r.worst)}</b> mm²`;

    readout = {
      formulaHtml,
      items,
      note:
        `Gambar memperbesar ketidakpastian ×${formatNumber(mag, 0)}; ukuran sisi tidak diperbesar. ` +
        (operation === 'sum'
          ? 'Pada penjumlahan (dan pengurangan) ketidakpastian mutlak yang digabung. Kasus terburuk menganggap kedua galat searah; kuadratur menganggap galat p dan l bebas dan acak, sehingga hasilnya lebih kecil.'
          : operation === 'product'
            ? 'Pada perkalian (dan pembagian) ketidakpastian relatif yang digabung, bukan ketidakpastian mutlak. Kasus terburuk menganggap kedua galat searah; kuadratur menganggap galat p dan l bebas dan acak, sehingga hasilnya lebih kecil.'
            : 'Pada p² kedua faktor adalah pengukuran yang sama, jadi galatnya selalu searah: ketidakpastian relatif menjadi 2 Δp/p, baik dengan cara terburuk maupun kuadratur. Penggeser l dan Δl tidak dipakai.'),
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
