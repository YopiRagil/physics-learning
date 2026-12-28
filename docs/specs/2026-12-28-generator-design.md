# Generator dan Listrik Tiga Fase (`generator`)

Status: draft, `reviewed: false`. Needs a physics reviewer before public release.

## Scope
- **Dasar** (`scenes/hand.ts`): a magnet turned between two coils in series feeds 0 to 4 lamps. Faster gives more; a lamp makes the crank harder to turn (Lenz, energy).
- **Menengah** (`scenes/three.ts`): three coils 120° apart and f = p n / 60; phase and line voltage; neutral current of a star connection.
- **Lanjut** (`scenes/grid.ts`): constant three-phase power against pulsing single-phase power; load angle and pull-out; grid frequency, inertia and droop.

Not repeated: EMF of a rotating coil (`magnetism`), rotating field, slip and one-phase motors (`electric-motor`), reactance and RLC (`ac`), turbines (`hydropower`), transmission (`transformer`).

## Model
- Dasar: flux linkage λ = 0.135 cos θ Wb, e = 0.135 ω sin θ, coils 2 Ω, lamps 12 Ω each in parallel (6 V, 3 W), crank 5 cm. Mean crank force = mean electrical power / (ω r). Inductance, friction and the change of lamp resistance with temperature are left out. Example machine.
- Sign: θ is the angle of the north pole from the coil axis. Positive current makes a field along +x. For 0 < θ < 180° the flux falls, the current is positive, and the torque m × B is against the rotation.
- Three phases: v_k = sin(θ − k 120°), order A, B, C. V_line = √3 V_phase. I_N = √(A² + B² + C² − AB − BC − CA) for currents in phase with their own voltages.
- Power: p = V I [cos φ − cos(2ωt − φ)]; the three-phase sum is 3 V I cos φ.
- Synchronous generator: P = 3 V E sin δ / X in phase values, so V_line E_line / X. Example: 11 kV, X = 1.1 Ω, 120 MVA, H = 4 s, two poles. Swing equation (2 H S / ω0) δ'' = Pm − P − D δ', D = 7.5 MW s/rad, turbine power raised over 5 s; RK4, 0.01 s. Round rotor, no resistance, infinitely strong grid, constant E.
- Grid: one equivalent mass, df/dt = f0 (Δturbine − Δload) / (2 H). Droop 5%, valve delay 0.5 s, no secondary control, no load damping. Start at 60% of the running capacity. The run stops outside 47 to 52 Hz.

## Slow-down shown on screen
Dasar 10×; Menengah two cycles in 10 s (250× at 50 Hz); power 300×; load angle in real time, seen from the turning frame; frequency in real time with only the wheel slowed 100×.

## Sources
- Three-phase power, zero neutral current, constant power: https://en.wikipedia.org/wiki/Mathematics_of_three-phase_electric_power
- 230/400 V and the former 220/380 V: https://en.wikipedia.org/wiki/IEC_60038 ; 380/220 V in Indonesia: https://repository.itpln.ac.id/5989/5/BAB%20II.pdf ; SPLN T6.001:2013 as cited by a forum answer: https://community.se.com/t5/Expert-on-Demand-for-Standards/Mengapa-ada-perbedaan-voltase-pengenal-230-400-dg-220-380/td-p/399983
- 50 Hz in Indonesia: https://wiki.openstreetmap.org/wiki/Power_networks/Indonesia
- Pull-out at 90° and E V / X per phase: https://my.ece.utah.edu/~ece3600/ECE3600_Week07_F22.pdf , https://home.engineering.iastate.edu/jdm/OldClasses/ee303_spring2019/G1b.pdf
- Swing equation: https://en.wikipedia.org/wiki/Swing_equation ; H of about 2 to 10 s: arXiv 2004.02951, 1312.6435
- Hub dynamo, 6 V 3 W, alternating current: https://en.wikipedia.org/wiki/Hub_dynamo

Most of these were read through search summaries, not in full.

## Not verified
- The official SPLN text and the frequency clauses of Permen ESDM 20/2020. A secondary article (https://journal.unimar-amni.ac.id/index.php/ocean/article/download/5853/4548/28866) gives 47 to 52 Hz; the lesson calls it an example limit.
- The 5% droop, the 0.5 s valve delay, X, D and all machine data are example values without a source.
- f = p n / 60 is the standard definition; no source was opened for it.

## Safety
Every level says that mains and three-phase wiring can kill and is only for qualified electricians. No activity uses real equipment.
