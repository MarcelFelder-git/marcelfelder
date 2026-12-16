"use client";

import { Manifest } from "@/components/sections/Manifest";
import { ChapterSection } from "@/components/sections/ChapterSection";
import { CompactProfile } from "@/components/sections/CompactProfile";
import { ControlBar } from "@/components/audio/ControlBar";
import { useCompactLayout } from "@/hooks/useCompactLayout";
import { useContent } from "@/lib/content";

/**
 * Die Mitte der Seite: These, drei Disziplinen, Werdegang.
 *
 * Auf breiten Schirmen sind das vier eigene Abschnitte mit eigener
 * Dramaturgie - das Manifest und drei ueberhohe Kapitel, durch die man
 * scrollt, waehrend die Szene dahinter uebergibt.
 *
 * Auf schmalen Schirmen ist derselbe Inhalt ein Abschnitt mit
 * Klappleisten. Nicht weil dort weniger Platz ist, sondern weil dort
 * anders gelesen wird: ein Telefon in der Hand ist kein kleiner Desktop,
 * sondern ein Geraet, auf dem man ueberfliegt und sich einzelne Dinge
 * herausgreift. Siehe CompactProfile.
 *
 * Die Entscheidung faellt erst nach dem Mount (siehe useCompactLayout).
 * Sichtbar ist der Wechsel nicht: dieser Abschnitt beginnt mehrere
 * Bildschirme unterhalb des ersten.
 *
 * Die Reihenfolge der Kapitel kommt aus ihrer Nummer, nicht aus der
 * Reihenfolge in content/resume.ts - so bleibt die inhaltliche
 * Gruppierung dort unabhaengig von der Dramaturgie hier.
 */
export function Foundation() {
  const { CHAPTERS } = useContent();
  const compact = useCompactLayout();
  const ordered = [...CHAPTERS].sort((a, b) => a.index.localeCompare(b.index));

  if (compact) return <CompactProfile />;

  return (
    <>
      {/* Erst die Projekte, dann die These dahinter.
          Umgekehrt lagen zwischen "wer bin ich" und "was habe ich
          gebaut" zwei Ueberschriftenbloecke, und genau dazwischen will
          niemand lesen, der eine Stelle zu besetzen hat. */}
      <Manifest />

      {ordered.map((chapter, i) => (
        <ChapterSection
          key={chapter.id}
          chapter={chapter}
          // Seitenwechsel je Kapitel: der Blick springt, statt drei Mal
          // dieselbe Spalte herunterzulaufen.
          side={i % 2 === 0 ? "left" : "right"}
        >
          {/* Das Mischpult steht dort, wo man hoert, was es tut - nicht
              fest ueber der ganzen Seite. Ein Regler, dessen Wirkung man
              nicht sieht, ist kein Bedienelement, sondern Dekor. */}
          {chapter.id === "signal" ? <ControlBar /> : null}
        </ChapterSection>
      ))}
    </>
  );
}
