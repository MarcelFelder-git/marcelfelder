"use client";

import { useEffect, useRef } from "react";
import { audioEngine } from "@/lib/audio/engine";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * Die Linie unter dem Namen.
 *
 * ## Warum sie da ist
 *
 * Auf dem Desktop traegt die 3D-Szene den Stil: man scrollt durch einen
 * Korridor, die Modelle uebergeben einander, der Zeiger bringt Last auf.
 * Auf einem Telefon faellt das alles weg - die Szene liegt hinter einer
 * Abdunklung, die den Text lesbar haelt, und ein Zeiger existiert nicht.
 * Uebrig blieb graue Schrift auf Schwarz.
 *
 * Das hier ist der Ersatz, und zwar bewusst keine kleine 3D-Szene: ein
 * Canvas in 2D, ein Pfad, kein Shader, keine Textur, keine Bibliothek.
 * Es laeuft auf jedem Geraet und kostet weniger als das Bild, das
 * darunter steht.
 *
 * ## Was sie zeigt
 *
 * Drei Quellen, in dieser Reihenfolge:
 *
 *   1. Laeuft die Audio-Engine, ist es ihr echtes Spektrum. Dieselbe
 *      512-Punkt-FFT, aus der auch die Platte im Hintergrund und der
 *      Analyzer neben den Fadern lesen. Nichts davon ist nachgestellt.
 *   2. Beruehrt jemand die Flaeche, laeuft ein Impuls von dieser Stelle
 *      nach aussen und klingt ab. Das ist die Antwort auf das, was dem
 *      Telefon fehlt: einen Zeiger, dem die Szene folgen koennte.
 *   3. Sonst traegt die Scrollgeschwindigkeit die Linie. Schnell
 *      gewischt schlaegt sie aus, im Stillstand beruhigt sie sich auf
 *      eine leise Grundschwingung.
 *
 * Bei `prefers-reduced-motion` wird einmal gezeichnet und nichts bewegt:
 * eine ruhige Linie statt gar keiner.
 */

/** Stuetzstellen der Kurve. 96 reichen auf 390 px, das sind vier Pixel. */
const N = 96;

type Impulse = { pos: number; born: number };

export function SignalStrip({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // --- Zustand ----------------------------------------------------
    let phase = 0;
    /** 0..1, wie stark die Linie gerade ausschlaegt. */
    let energy = 0;
    let lastScroll = window.scrollY;
    /** Aus der Scrollgeschwindigkeit, laeuft von selbst wieder gegen 0. */
    let scrollEnergy = 0;
    const impulses: Impulse[] = [];
    const smooth = new Float32Array(N);

    const onScroll = () => {
      const now = window.scrollY;
      const d = Math.abs(now - lastScroll);
      lastScroll = now;
      // 60 px in einem Frame sind eine schnelle Wischbewegung.
      scrollEnergy = Math.min(1, scrollEnergy + d / 90);
    };

    const onPoint = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / Math.max(1, r.width);
      if (x < 0 || x > 1) return;
      impulses.push({ pos: x * (N - 1), born: performance.now() });
      // Mehr als vier gleichzeitig sieht niemand, kostet aber jeden
      // Frame.
      if (impulses.length > 4) impulses.shift();
    };

    const draw = (now: number) => {
      // Auf breiten Schirmen steht die Leiste auf `display: none`, und
      // eine Flaeche ohne Ausdehnung hat eine Breite von 0. Ohne diese
      // Zeile liefe die Schleife mit den Teilstrichen unten mit einer
      // Schrittweite von w/12 = 0 - also endlos, und der Hauptthread
      // steht. Genau das ist einmal passiert: die Desktop-Seite war
      // tot, obwohl die Leiste dort gar nicht zu sehen ist.
      if (w <= 0 || h <= 0) {
        frame = requestAnimationFrame(draw);
        return;
      }

      const spectrum = audioEngine.getSpectrum();
      const running = audioEngine.isRunning;

      phase += 0.022;
      scrollEnergy *= 0.93;
      const target = running ? 1 : 0.16 + scrollEnergy * 0.84;
      energy += (target - energy) * 0.12;

      // Abgelaufene Impulse wegwerfen, bevor gerechnet wird.
      for (let i = impulses.length - 1; i >= 0; i--) {
        if (now - impulses[i].born > 1400) impulses.splice(i, 1);
      }

      ctx.clearRect(0, 0, w, h);

      const mid = h / 2;
      // Nie bis an den Rand: eine Kurve, die oben abgeschnitten wird,
      // sieht nach Fehler aus, nicht nach Ausschlag.
      const room = h * 0.38;

      for (let i = 0; i < N; i++) {
        let v: number;

        if (running) {
          // Logarithmische Bin-Auswahl, dieselbe Kurve wie im Analyzer
          // neben den Fadern - sonst zeigen zwei Anzeigen desselben
          // Signals verschiedene Bilder.
          const bin = Math.min(
            spectrum.length - 1,
            Math.floor(Math.pow(i / N, 2) * spectrum.length * 0.8) + 1,
          );
          v = (spectrum[bin] / 255) * 2 - 0.25;
        } else {
          // Zwei gegenlaeufige Wellen: eine einzelne Sinuskurve liest
          // sich als Bildschirmschoner, zwei als Signal.
          v =
            Math.sin(i * 0.19 + phase) * 0.6 +
            Math.sin(i * 0.071 - phase * 0.63) * 0.4;
        }

        for (const imp of impulses) {
          const age = (now - imp.born) / 1000;
          const d = i - imp.pos;
          // Gauss um den Beruehrpunkt, der mit der Zeit breiter wird
          // und dabei abklingt - eine Welle, die auslaeuft.
          const width = 3 + age * 26;
          const shape = Math.exp(-(d * d) / (width * width));
          v += shape * Math.cos(d * 0.55 - age * 11) * Math.exp(-age * 2.4) * 2.4;
        }

        const amp = v * energy;
        smooth[i] += (amp - smooth[i]) * 0.3;
      }

      // --- Mittellinie ------------------------------------------------
      ctx.strokeStyle = "rgba(56,189,248,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid + 0.5);
      ctx.lineTo(w, mid + 0.5);
      ctx.stroke();

      // --- Teilung ----------------------------------------------------
      // Ueber die Anzahl gezaehlt, nicht ueber die Schrittweite: eine
      // Schleife, deren Schritt aus einer gemessenen Breite kommt, haelt
      // nicht mehr an, sobald diese Breite null ist.
      ctx.fillStyle = "rgba(128,128,136,0.45)";
      const TICKS = 12;
      for (let i = 0; i <= TICKS; i++) {
        ctx.fillRect(Math.round((w / TICKS) * i), mid - 3, 1, 6);
      }

      // --- Kurve ------------------------------------------------------
      const step = w / (N - 1);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const x = i * step;
        const y = mid - smooth[i] * room;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(0.55, "#38bdf8");
      grad.addColorStop(1, "#a855f7");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.stroke();

      frame = requestAnimationFrame(draw);
    };

    let frame = 0;

    if (reduced) {
      // Einmal zeichnen, dann stehen lassen.
      energy = 0.4;
      draw(performance.now());
      cancelAnimationFrame(frame);
      return () => {
        /* nichts zu raeumen */
      };
    }

    // Nur rechnen, solange die Leiste im Bild ist. Sie steht ganz oben
    // auf der Seite: ohne das liefe sie waehrend der ganzen Fahrt durch
    // acht Projekte weiter.
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        const next = entry.isIntersecting;
        if (next === visible) return;
        visible = next;
        if (visible) frame = requestAnimationFrame(draw);
        else cancelAnimationFrame(frame);
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", onPoint);
    canvas.addEventListener("pointermove", onPoint);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPoint);
      canvas.removeEventListener("pointermove", onPoint);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      // Keine Beschriftung und kein Alternativtext: die Linie sagt
      // nichts, was nicht im Text daneben steht. Ein Screenreader soll
      // hier nichts vorlesen muessen.
      className={className}
    />
  );
}
