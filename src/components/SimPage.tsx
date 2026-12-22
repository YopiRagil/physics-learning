'use client';

// The shared simulation page (layout A): stage on the left, sliders on the right, live formula below, level switch on top.
// Wires the manifest, the controller and the clock to the React components.
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FormulaPanel } from './FormulaPanel';
import { Lesson } from './Lesson';
import { LevelSwitch } from './LevelSwitch';
import { ModulePager } from './ModulePager';
import { Prerequisites } from './Prerequisites';
import { SliderControl } from './SliderControl';
import { Stage } from './Stage';
import { ThemeSwitch } from './ThemeSwitch';
import { isLevel } from '@/core/levels';
import { validateManifest } from '@/core/manifest';
import { createReadoutStore } from '@/core/readout-store';
import { MODULES } from '@/core/registry';
import { createClock, type Clock } from '@/core/sim-clock';
import { createController, type Controller } from '@/core/sim-controller';
import { playedSlider } from '@/core/sweep';
import type { Level, ModuleManifest, PhysContext, Slider, SliderValues } from '@/core/types';

/** Reads the level from the URL hash (modules/projectile/#lanjut opens that level); anything else gives null. */
function levelFromHash(): Level | null {
  const name = window.location.hash.replace(/^#/, '').toLowerCase();
  return isLevel(name) ? name : null;
}

export function SimPage({ moduleId }: { moduleId: string }) {
  const entry = useMemo(() => MODULES.find((m) => m.id === moduleId), [moduleId]);
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<Controller | null>(null);
  const clockRef = useRef<Clock | null>(null);
  const contextRef = useRef<PhysContext | null>(null);
  const store = useMemo(() => createReadoutStore(), []);

  const [manifest, setManifest] = useState<ModuleManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState<Level>('dasar');
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [values, setValues] = useState<SliderValues>({});
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);

  const showError = useCallback((cause: unknown) => {
    console.error(cause);
    setError(cause instanceof Error ? cause.message : String(cause));
  }, []);

  // Load and validate the manifest of this module.
  useEffect(() => {
    let cancelled = false;
    if (!entry) return;
    entry
      .load()
      .then((loaded) => {
        if (!cancelled) setManifest(validateManifest(loaded.default));
      })
      .catch(showError);
    return () => {
      cancelled = true;
    };
  }, [entry, showError]);

  // Tells other parts of the page (the assistant) which module, level and slider values are shown.
  const announce = useCallback(
    (current: ModuleManifest, controller: Controller, activeSliders: Slider[]) => {
      const now = controller.values;
      const detail: PhysContext = {
        moduleId: current.id,
        title: current.title,
        level: controller.level,
        values: activeSliders.map((slider) =>
          slider.kind === 'choice'
            ? { label: slider.label, value: slider.options.find((o) => o.value === now[slider.id])?.label ?? String(now[slider.id]) }
            : { label: slider.label, value: now[slider.id] as number, unit: slider.unit },
        ),
      };
      contextRef.current = detail;
      document.dispatchEvent(new CustomEvent('phys-context', { detail }));
    },
    [],
  );

  // Create the clock and the controller once the manifest is known; tear them down when leaving the page.
  useEffect(() => {
    if (!manifest) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeSliders: Slider[] = [];

    const clock: Clock = createClock({ onFrame: (dt) => controller.tick(dt) });
    const controller: Controller = createController({
      manifest,
      clock,
      mountScene: async (next) => {
        const host = hostRef.current;
        if (!host) throw new Error('Panggung simulasi belum siap');
        const module = await manifest.levels[next].scene();
        return module.createScene(host, { reduceMotion, level: next });
      },
      onReadout: (readout) => {
        store.set(readout);
        if (typeof readout.progress === 'number') setProgress(readout.progress);
        setRunning(clock.running);
      },
      onValues: setValues,
      onLevelChange: (next, nextSliders, nextValues) => {
        activeSliders = nextSliders;
        setLevel(next);
        setSliders(nextSliders);
        setValues(nextValues);
        setProgress(0);
        setSpeed(1);
        store.set(null);
        setRunning(clock.running);
        queueMicrotask(() => announce(manifest, controller, activeSliders));
      },
    });
    clockRef.current = clock;
    controllerRef.current = controller;

    // A widget that starts after this page (the assistant) can ask for the current context.
    const onContextRequest = () => {
      if (contextRef.current) document.dispatchEvent(new CustomEvent('phys-context', { detail: contextRef.current }));
    };
    document.addEventListener('phys-context-request', onContextRequest);

    // Links such as modules/projectile/#lanjut open that level.
    const onHashChange = () => {
      const next = levelFromHash();
      if (next && next !== controller.level) controller.setLevel(next).catch(showError);
    };
    window.addEventListener('hashchange', onHashChange);

    controller.setLevel(levelFromHash() ?? 'dasar').catch(showError);

    return () => {
      document.removeEventListener('phys-context-request', onContextRequest);
      window.removeEventListener('hashchange', onHashChange);
      controller.destroy();
      clockRef.current = null;
      controllerRef.current = null;
    };
  }, [manifest, store, announce, showError]);

  const syncRunning = () => setRunning(Boolean(clockRef.current?.running));

  const onSliderChange = useCallback(
    (id: string, raw: string | number) => {
      const controller = controllerRef.current;
      if (!controller || !manifest) return;
      controller.setValue(id, raw);
      // Write the normalized value back so junk input reverts and out-of-range input is clamped.
      setValues(controller.values);
      announce(manifest, controller, controller.level ? manifest.levels[controller.level].sliders : []);
    },
    [manifest, announce],
  );

  const onLevelChange = (next: Level) => {
    controllerRef.current?.setLevel(next).catch(showError);
    // Keep the URL in step with the level so a link to the same #level still works and a reload stays put.
    // replaceState does not fire hashchange and adds no history entry.
    window.history.replaceState(null, '', `#${next}`);
  };

  const config = manifest?.levels[level];
  // "Suhu benda (T, ...)" is short enough as "Suhu benda".
  const playHint = config && playedSlider(config)?.label.split(' (')[0];

  return (
    <main className="sim-page">
      {error && (
        <div className="sim-error" role="alert">
          Modul tidak bisa dimuat. Coba muat ulang halaman. ({error})
        </div>
      )}
      <header className="sim-header">
        <div className="top-row">
          <Link className="sim-back" href="/">
            ← Semua modul
          </Link>
          <ThemeSwitch />
        </div>
        {/* Same words as on the home card, and known before the manifest loads, so the heading never changes under the reader. */}
        <div className="sim-heading">
          <h1>{entry?.title}</h1>
          <p className="sim-summary">{entry?.summary}</p>
          <Prerequisites moduleId={moduleId} />
        </div>
        <LevelSwitch level={level} onChange={onLevelChange} />
      </header>
      <div className="sim-grid">
        <div className="sim-stage">
          <Stage
            playHint={playHint}
            timeline={config?.timeline === true}
            story={config?.timeline === true}
            running={running}
            progress={progress}
            speed={speed}
            onRun={() => {
              controllerRef.current?.run();
              syncRunning();
            }}
            onPause={() => {
              controllerRef.current?.pause();
              if (manifest && controllerRef.current) announce(manifest, controllerRef.current, sliders);
              syncRunning();
            }}
            onReset={() => {
              controllerRef.current?.reset();
              syncRunning();
            }}
            onSeek={(fraction) => {
              controllerRef.current?.seek(fraction);
              syncRunning();
            }}
            onSpeed={(next) => {
              setSpeed(next);
              controllerRef.current?.setSpeed(next);
            }}
            onStory={() => {
              controllerRef.current?.startStory();
              syncRunning();
            }}
          >
            <div ref={hostRef} className="sim-host" />
          </Stage>
        </div>
        <aside className="panel sim-controls" aria-label="Kontrol simulasi">
          {config && config.reviewed !== true && <p className="sim-badge">Draf belum diperiksa oleh pemeriksa fisika</p>}
          <div>
            {sliders.map((slider) => (
              <SliderControl key={`${level}-${slider.id}`} slider={slider} value={values[slider.id] ?? slider.default} onChange={onSliderChange} />
            ))}
          </div>
        </aside>
        <section className="sim-formula" aria-label="Rumus">
          <FormulaPanel store={store} running={running} />
        </section>
        <section className="panel sim-learn" aria-label="Penjelasan">
          {config ? <Lesson config={config} /> : !error && <p className="sim-loading">Memuat penjelasan…</p>}
        </section>
      </div>
      <ModulePager moduleId={moduleId} />
    </main>
  );
}
