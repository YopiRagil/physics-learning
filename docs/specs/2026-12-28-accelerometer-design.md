# Sensor Gerak di Ponsel (`accelerometer`)

Status: draft, `reviewed: false`. Needs a physics reviewer before public release.

## Scope
- **Dasar** (`scenes/feel.ts`): a phone with a mass on springs is tilted (the picture on the screen turns), pushed sideways and stopped, or dropped on a cushion. At rest 1 g, in free fall 0.
- **Menengah** (`scenes/spring.ts`): m a = k x; tilt angle from two axes; a car speeding up on a flat road and a car at rest on a slope give one axis the same reading.
- **Lanjut** (`scenes/mems.ts`): comb capacitor; answer to fast shaking and thermal noise; error of a position computed from a biased reading.

Not repeated: lift and free-fall flights (`apparent-weight`), free and damped oscillation (`vibration`), charging of capacitors (`capacitor`), precession (`gyroscope`), Coriolis force (`coriolis`). Everything is simulated; the sensors of the visitor's device are not used.

## Model
- Signs: phone axes X to the right side, Y to the top. Reading f = a − g (vectors), so an upright phone at rest reads Y = +1 g. The mass moves against f. Angle θ is counter-clockwise from upright (to the left): X = g sin θ, Y = g cos θ, θ = atan2(X, Y).
- Dasar push: a = A sin(2πt/T), T = 1 s, way A T²/2π. Fall: no air drag, then constant braking over 0.5 m, so the landing reading is 1 + h/0.5 g. Ringing of the mass is not drawn. The picture on the screen turns at 45° without hysteresis; real phones differ.
- Menengah: quasi-static x = m a/k, one horizontal axis. Twin slope sin α = a/g; the lengths of the total reading are √(a² + g²) and g.
- Lanjut example sensor: gap 2 µm, finger area 0.2 mm² a side, C0 = ε0 A/d = 885 fF, mass 5 µg, 300 K. Electrostatic force and fringe fields left out. Response 1/√((1−r²)² + (r/Q)²). Noise √(4 kB T ω0/(m Q)). Drift ½ b t² for a constant bias of one axis.
- g = 9.81 m/s².

## Exaggeration shown on screen
Sensor drawn huge inside the phone, way of the mass exaggerated in each scene. Push slowed 5 times, fall 7 times; shaking slowed 2 f times; the drift run lasts 8 s on screen. The cars run in real time.

## Sources (read through search summaries only)
- x = a/ω0² and noise √(4 kB T ω0/(m Q)): US patent 8861218, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8861218 ; damping form: US 7732302; dependence on mass, frequency and Q: https://pmc.ncbi.nlm.nih.gov/articles/PMC7411979
- Differential capacitance: US patent 9506946
- Tilt from the axes and atan2: Analog Devices AN-1057, https://www.analog.com/en/resources/app-notes/an-1057.html ; NXP AN3461, https://www.nxp.jp/docs/en/application-note/AN3461.pdf
- Bias ±40 mg and 100 µg/√Hz for the ICM-20690 in the Xiaomi Mi 8: https://www.unibw.de/lrt9/lrt-9.2/preprints/2021_iss_paper_mohamedbochkati.pdf
- Bias as the main part of the position error: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10490716/

## Not verified
- All dimensions, the mass, the spring constants and Q are example values without a source.
- The response formula is the standard driven oscillator; that tilt and acceleration cannot be told apart follows from f = a − g. No source was opened for either.
- That some devices use a reading near 0 as a sign of a fall, that phones combine the reading with GPS and a gyroscope, and the remark on hysteresis are general knowledge.

## Safety
The Dasar lesson says not to drop, throw or swing a real phone. No activity uses real equipment.
