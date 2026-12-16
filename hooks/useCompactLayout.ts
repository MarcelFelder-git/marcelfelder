"use client";

import { useEffect, useState } from "react";

/**
 * Bis hierher gilt die Seite als schmal. 900 px, nicht 768: der Korridor
 * braucht Platz nach links und rechts, weil die Geraete seitlich an der
 * Wand haengen. Auf einem Tablet im Hochformat (834 px) steht davon
 * genauso wenig im Bild wie auf einem Telefon.
 *
 * Dieselbe Zahl steht als `--breakpoint-wide: 901px` in app/globals.css
 * und heisst dort `max-wide:`. Beide muessen zusammen wandern: was der
 * Hook fuer schmal haelt, muss das CSS auch fuer schmal halten.
 */
const COMPACT = "(max-width: 900px)";

/**
 * Liest die Breite erst nach dem Mount.
 *
 * Auf dem Server gibt es kein `matchMedia`, und ein geratener Wert waere
 * schlimmer als keiner: React wuerfe beim Abgleich die halbe Sektion weg.
 * Der erste Client-Render ist deshalb der breite Fall, danach korrigiert
 * der Effekt. Sichtbar ist das nicht, weil die Projekte weit unterhalb
 * des ersten Bildschirms beginnen.
 */
export function useCompactLayout() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(COMPACT);
    setCompact(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCompact(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return compact;
}

/**
 * Dieselbe Frage, aber sofort beantwortet.
 *
 * Fuer alles, was ohnehin nur im Browser laeuft (die Szene wird mit
 * `ssr: false` geladen). Dort gibt es keinen Abgleich mit dem Server,
 * also darf der erste Render schon die Wahrheit kennen - und das ist
 * hier wichtig: wer den Korridor eine Umdrehung zu spaet abbestellt,
 * hat seine zweiunddreissig Screenshots schon angefordert.
 */
export function isCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(COMPACT).matches;
}

/**
 * Finger statt Maus. Nicht dasselbe wie "schmal": ein Touch-Notebook ist
 * breit und hat trotzdem keine Tastenkappe zu zeigen.
 */
export function useCoarsePointer() {
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    setCoarse(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCoarse(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return coarse;
}
