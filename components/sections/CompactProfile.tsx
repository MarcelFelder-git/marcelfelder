"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Marquee } from "@/components/motion/primitives";
import { LiveFps } from "@/components/sections/ChapterSection";
import { ControlBar } from "@/components/audio/ControlBar";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { Chapter } from "@/types";

/**
 * Fundament, Disziplinen und Werdegang auf einem schmalen Bildschirm.
 *
 * ## Was hier ersetzt wird
 *
 * Auf dem Desktop sind das vier eigene Abschnitte: das Manifest, dann
 * drei Kapitel mit je rund zwei Bildschirmen Hoehe, klebendem Textblock
 * und einer 3D-Szene, die waehrenddessen ueberblendet. Das ist die
 * Dramaturgie der Seite und auf einem grossen Schirm genau richtig.
 *
 * Auf einem Telefon sind es sechs bis acht Bildschirme Scrollweg fuer
 * drei Ueberschriften und drei Absaetze. Die Kapitelziffer, die dort als
 * 240 px hohe Kontur hinter dem Text liegt, ist bei 390 px Breite nur
 * noch ein Gitter ueber der Schrift, und die Szene dahinter sieht man vor
 * lauter Abdunklung kaum.
 *
 * Also dieselben Inhalte in einer Form, die ein Daumen bedienen kann:
 * die These als ein Satz, die drei Disziplinen als Klappleisten, der
 * Werdegang als Liste. Zugeklappt sind das vier Bildschirme weniger;
 * aufgeklappt steht alles da, was auch auf dem Desktop steht.
 *
 * ## Die Szene folgt dem, was offen ist
 *
 * `data-chapter` setzt der ScrollDriver in Szenengewichte um. Auf dem
 * Desktop entscheidet die Scrollposition, welches Modell laeuft; hier ist
 * jeder Abschnitt nur eine Leiste hoch, da waere das ein Flackern.
 * Deshalb traegt die Kennung nur die GEOEFFNETE Leiste: wer Tontechnik
 * aufklappt, bekommt die Chladni-Platte in den Hintergrund. Ist nichts
 * offen, bleibt die Szene stehen, in der man zuletzt war.
 */
export function CompactProfile() {
  const { MANIFEST, CHAPTERS, STACK_MARQUEE, STACK_MARQUEE_B, t } =
    useContent();
  const ordered = [...CHAPTERS].sort((a, b) => a.index.localeCompare(b.index));

  /* Beide Baender in einem: Werkzeuge aus der Entwicklung und alles
     davor, hintereinander statt gegeneinander. Zusammengesetzt hier und
     nicht im Inhalt, damit die Desktop-Fassung ihre zwei Baender
     behaelt. */
  const stack = useMemo(
    () => [...STACK_MARQUEE, ...STACK_MARQUEE_B],
    [STACK_MARQUEE, STACK_MARQUEE_B],
  );

  return (
    <section
      id="fundament"
      className="relative px-6 pb-[8vh] pt-[7vh] sm:px-10"
      aria-label={t.manifest.threshold}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-6 inset-y-0 -z-10 bg-[linear-gradient(to_bottom,rgba(var(--ground-rgb),0.86),rgba(var(--ground-rgb),0.96))] sm:-inset-x-10"
      />

      <Threshold label={t.manifest.threshold} />

      {/* Fuenf Zeilen werden ein Satz.
          Auf dem Desktop deckt der Scrollfortschritt sie einzeln auf,
          jede bekommt ihren Moment. Das braucht Hoehe, die hier keiner
          hat: fuenf Display-Zeilen sind auf einem Telefon ein ganzer
          Bildschirm fuer zwoelf Woerter. Als Absatz gelesen sagen sie
          dasselbe in einem Drittel der Flaeche, und der Akzent markiert
          weiter, worauf es hinauslaeuft. */}
      <p className="mt-6 text-balance text-[clamp(1.6rem,7.2vw,2.4rem)] font-medium leading-[1.14] tracking-[-0.03em]">
        {MANIFEST.map((line, i) => (
          <span
            key={line.text}
            className={line.accent ? "text-accent" : "text-ink"}
          >
            {line.text}
            {i < MANIFEST.length - 1 ? " " : ""}
          </span>
        ))}
      </p>

      <Threshold label={t.manifest.disciplines} className="mt-14" />
      <div className="mt-5 border border-rule bg-surface/70">
        {ordered.map((chapter) => (
          <DisciplineRow key={chapter.id} chapter={chapter}>
            {/* Das Mischpult steht dort, wo man hoert, was es tut.
                Eingeklappt ist es eine Pille; den Ton startet nur, wer
                ihn startet. */}
            {chapter.id === "signal" ? <ControlBar /> : null}
          </DisciplineRow>
        ))}
      </div>

      <Track />

      {/* Ein Band statt zwei. Zwei gegenlaeufige Zeilen sind auf 390 px
          Breite kein Gegenlauf mehr, sondern zwei Zeilen, die sich
          gegenseitig unruhig machen. */}
      <div className="-mx-6 mt-14 border-y border-rule py-4 sm:-mx-10">
        <Marquee items={stack} duration={52} />
      </div>
    </section>
  );
}

/** Haarlinie mit Miniaturbeschriftung, wie an jedem Abschnittswechsel. */
function Threshold({
  label,
  right,
  className,
}: {
  label: string;
  right?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-baseline gap-3 border-t border-rule pt-4 ${className ?? ""}`}
    >
      <p className="meta-accent shrink-0">{label}</p>
      <span aria-hidden className="h-px flex-1 bg-rule-soft" />
      {right && <p className="meta shrink-0">{right}</p>}
    </div>
  );
}

function DisciplineRow({
  chapter,
  children,
}: {
  chapter: Chapter;
  children?: ReactNode;
}) {
  const { t } = useContent();
  const [open, setOpen] = useState(false);

  // Ein Sprung aus der Befehlspalette auf #signal landet sonst auf einer
  // zugeklappten Leiste: man ist am Ziel und sieht nichts davon.
  useEffect(() => {
    const check = () => {
      if (window.location.hash === `#${chapter.id}`) setOpen(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [chapter.id]);

  return (
    <details
      id={chapter.id}
      open={open}
      // Nur die offene Leiste beansprucht den Hintergrund. Siehe den
      // Kopfkommentar dieser Datei.
      data-chapter={open ? chapter.id : undefined}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group scroll-mt-20 border-b border-rule last:border-b-0"
    >
      <summary className="flex cursor-pointer list-none items-stretch gap-3.5 p-3.5 [&::-webkit-details-marker]:hidden">
        {/* Die Nummer als Feld, und wenn die Leiste offen ist, als
            flaechiges Cyan. Damit sieht man von oben, welche der drei
            gerade aufgeschlagen ist - und welches Modell deshalb hinter
            der Seite laeuft. */}
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center border font-mono text-[13px] font-medium transition-colors",
            open
              ? "border-accent bg-accent text-paper"
              : "border-rule text-accent",
          )}
        >
          {chapter.index}
        </span>
        <span className="min-w-0 flex-1 self-center">
          <span className="meta block">{chapter.caption}</span>
          <span className="mt-1 block text-[15.5px] font-medium leading-snug text-ink">
            {chapter.headline}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 self-center text-faint transition-transform group-open:rotate-180"
          strokeWidth={1.75}
        />
      </summary>

      <div className="px-3.5 pb-5">
        <p className="max-w-prose text-[14.5px] leading-relaxed text-mute">
          {chapter.body}
        </p>

        {/* Kompetenzen als Zeile statt als Kachelfeld: sechs geraenderte
            Kacheln sind hier drei Reihen hoch und sagen nicht mehr. */}
        <p className="mt-3 font-mono text-[11px] leading-relaxed text-faint">
          {chapter.skills.join(" · ")}
        </p>

        {/* Zeilen statt drei Spalten.
            Auf dem Desktop stehen die Messwerte nebeneinander, dort ist
            eine Spalte fast zweihundert Pixel breit. Hier waeren es
            knapp neunzig, und "OSZILLATOREN" in Versalien mit Sperrung
            ist breiter als das. Untereinander, Wert rechts, liest sich
            dasselbe ohne Umbruch mitten im Wort. */}
        <dl className="mt-4 border border-rule bg-surface">
          {chapter.metrics.map((m) => (
            <div
              key={m.label}
              className="flex items-baseline justify-between gap-4 border-b border-rule-soft px-3 py-2.5 last:border-b-0"
            >
              <dt className="meta leading-relaxed">{m.label}</dt>
              <dd className="shrink-0 font-mono text-[16px] text-ink">
                {/* Gemessen wird nur, solange jemand hinsieht. Die Leiste
                    steht auch zugeklappt im Dokument, und ein Zaehler,
                    der hinter einer geschlossenen Klappe jeden Frame
                    misst, kostet Akku fuer nichts. */}
                {m.live === "fps" && open ? (
                  <LiveFps fallback={m.value} />
                ) : (
                  m.value
                )}
                <span className="text-accent">{m.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 max-w-prose border-l-2 border-accent/45 pl-3.5 font-mono text-[12px] leading-relaxed text-faint">
          <span className="meta-accent mb-1 block">{t.manifest.scene}</span>
          {chapter.aside}
        </p>

        {children ? <div className="mt-5">{children}</div> : null}
      </div>
    </details>
  );
}

/**
 * Der Werdegang als Liste statt als Vierer-Raster.
 *
 * Entwuerfe (siehe `VitaEntry.draft`) fallen weg; bleibt nichts uebrig,
 * faellt das ganze Band weg.
 */
function Track() {
  const { VITA, t } = useContent();
  const entries = VITA.filter((entry) => !entry.draft);
  if (entries.length === 0) return null;

  return (
    <div className="mt-14">
      <Threshold label={t.manifest.track} right={t.manifest.since} />
      <ol className="mt-5">
        {entries.map((entry) => (
          <li
            key={entry.title}
            className="border-b border-rule-soft py-4 last:border-b-0"
          >
            <p className="meta">{entry.period}</p>
            <h3 className="mt-1.5 text-[15px] font-medium leading-snug text-ink">
              {entry.title}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-accent">
              {entry.org}
            </p>
            <p className="mt-1.5 max-w-prose text-[12.5px] leading-relaxed text-faint">
              {entry.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
