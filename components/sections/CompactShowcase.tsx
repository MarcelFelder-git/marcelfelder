"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, Code2, SquareArrowOutUpRight } from "lucide-react";
import { type Project } from "@/content/projects";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Die Projekte auf einem schmalen Bildschirm.
 *
 * Der Korridor ist hier nicht einfach zu klein, er zeigt das Falsche: die
 * Textkarte liegt ueber dem Screenshot und verdeckt ihn fast ganz. Man
 * scrollt an acht Projekten vorbei und sieht von keinem ein Bild. Dazu
 * laedt er alle zweiunddreissig Screenshots als Texturen, also rund zwei
 * Megabyte ueber Mobilfunk, fuer Bilder, die verdeckt bleiben.
 *
 * ## Warum die Karten so knapp sind
 *
 * Die erste Fassung war ein Katalog: jedes Projekt ein ganzer
 * Bildschirm, Punktreihe unter der Galerie, Technikliste als Kacheln,
 * zwei Absaetze Text. Acht davon sind sieben Bildschirme Scrollweg, bis
 * man das letzte Projekt ueberhaupt gesehen hat. Auf einem Telefon liest
 * niemand ein Portfolio, er ueberfliegt es.
 *
 * Deshalb steht jetzt zuerst der Name, dann das Bild, dann ein Satz. Wer
 * mit dem Daumen durchzieht, liest acht Titel und sieht acht Bilder; wer
 * haengen bleibt, klappt auf. Die Reihenfolge ist Absicht: der Titel
 * traegt die Karte, nicht der Screenshot.
 *
 * Geladen wird jedes Bild erst, wenn es in die Naehe des Bildschirms
 * kommt (`loading="lazy"`). Wer nur bis Projekt zwei scrollt, laedt auch
 * nur die Bilder von Projekt eins und zwei.
 */
export function CompactShowcase() {
  const { PROJECTS } = useContent();
  return (
    <div className="flex flex-col">
      {PROJECTS.map((project) => (
        <CompactCard key={project.id} project={project} />
      ))}
    </div>
  );
}

function CompactCard({ project }: { project: Project }) {
  const { t } = useContent();
  const shots = [project.media.image, ...(project.media.stills ?? [])];
  const shown = project.stack.slice(0, 4);
  const hidden = project.stack.length - shown.length;

  return (
    <article className="border-t border-rule bg-paper px-6 pb-6 pt-5 sm:px-10">
      {/* Kopfzeile: Nummer, Name, Jahr in einer Zeile.
          Der Name steht ueber dem Bild und nicht darunter, damit beim
          Durchziehen eine Liste aus Namen entsteht statt einer Reihe
          unbeschrifteter Screenshots. */}
      <div className="flex items-baseline gap-2.5">
        <span className="shrink-0 font-mono text-[11px] tracking-[0.18em] text-accent">
          {project.index}
        </span>
        <h3 className="text-[1.3rem] font-semibold leading-tight tracking-[-0.02em]">
          {project.title}
        </h3>
        <span className="meta ml-auto shrink-0">{project.year}</span>
      </div>
      <p className="meta mt-1.5 normal-case tracking-[0.08em]">
        {project.scope}
      </p>

      <Gallery project={project} shots={shots} />

      <p className="mt-3.5 max-w-prose text-pretty text-[15px] leading-snug text-ink">
        {project.tagline}
      </p>

      {/* Der Stack als eine Zeile statt als Kachelfeld.
          Sechs geraenderte Kacheln sind auf 390 px drei Reihen hoch und
          sagen nicht mehr als dieselben Namen hintereinander. Mehr als
          vier werden gezaehlt; die vollstaendige Liste steht im
          aufgeklappten Teil. */}
      <p className="mt-2 font-mono text-[11px] leading-relaxed text-faint">
        {shown.join(" · ")}
        {hidden > 0 && <span className="text-accent"> +{hidden}</span>}
      </p>

      <CompactLinks project={project} />

      <details className="group mt-3 border-t border-rule-soft pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[13px] text-mute transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          <ChevronDown
            className="size-4 shrink-0 transition-transform group-open:rotate-180"
            strokeWidth={1.75}
          />
          {t.showcase.more}
        </summary>
        <p className="mt-3 max-w-prose text-[14.5px] leading-relaxed text-mute">
          {project.body}
        </p>
        <p className="mt-3 border-l border-accent/50 pl-3.5 font-mono text-[12px] leading-relaxed text-faint">
          {project.detail}
        </p>
        {project.stack.length > shown.length && (
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-faint">
            {project.stack.join(" · ")}
          </p>
        )}
        {project.aiAssisted && (
          <p className="meta mt-3 leading-relaxed">{t.showcase.ai}</p>
        )}
      </details>
    </article>
  );
}

/**
 * Die Bilder eines Projekts, waagerecht zum Wischen.
 *
 * Kein Karussell mit Zeitschaltung: das nimmt dem Daumen die Kontrolle
 * und laesst Bilder laden, die niemand angesehen hat. Gewischt wird von
 * Hand, der Browser rastet selbst ein (`snap`).
 *
 * Statt einer Punktreihe unter dem Bild steht der Zaehler jetzt IM Bild.
 * Die Reihe war eine eigene Zeile pro Projekt, also acht Zeilen auf der
 * Seite, und sie sagte dasselbe wie "2/4" in der Ecke. Angetippt wird
 * sie ohnehin selten: gewischt wird am Bild.
 */
function Gallery({ project, shots }: { project: Project; shots: string[] }) {
  const { t } = useContent();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const portrait = project.media.orientation === "portrait";

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setActive((prev) => (prev === i ? prev : i));
  }, []);

  return (
    <div className="relative mt-3">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className={cn(
          "scanlines hud-corners flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-surface",
          // Die Leiste wuerde quer ueber dem Bild liegen und bei jedem
          // Wischen aufblitzen. Der Zaehler in der Ecke sagt dasselbe.
          "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
        // Hochformat-Screenshots (Aurora ist eine Telefon-App) randlos zu
        // beschneiden zeigt einen Streifen aus der Mitte. Also hoeher und
        // eingepasst statt gefuellt.
        style={{ aspectRatio: portrait ? "4 / 5" : "16 / 10" }}
        role="group"
        aria-roledescription={t.showcase.gallery}
      >
        {shots.map((src, i) => (
          <div key={src} className="relative w-full shrink-0 snap-center">
            <Image
              src={src}
              alt={
                i === 0
                  ? project.media.alt
                  : `${project.media.alt} (${t.showcase.shot(i + 1, shots.length)})`
              }
              fill
              sizes="100vw"
              loading="lazy"
              // Die Screenshots sind unterschiedlich breit: von 16:10 bis
              // 2,6:1. Im Querformat deshalb oben angeschlagen - dort
              // steht bei einem Dashboard die Kopfzeile mit den Werten.
              className={cn(
                portrait
                  ? "object-contain object-center p-5"
                  : "object-cover object-top",
              )}
            />
          </div>
        ))}
        <div
          aria-hidden
          className="edge-duotone pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-60"
        />
      </div>

      {shots.length > 1 && (
        /* Sichtbar nur als Ziffernpaar, vorgelesen als ganzer Satz.
           "2/4" ergibt im Screenreader keinen Sinn, "Bild 2 von 4" schon -
           und `aria-live`, weil sich der Wert beim Wischen aendert, ohne
           dass etwas den Fokus bekommt. */
        <p
          className="pointer-events-none absolute right-2 top-2 border border-rule bg-paper/85 px-1.5 py-0.5 font-mono text-[10px] text-mute"
          aria-live="polite"
        >
          <span aria-hidden>
            {active + 1}/{shots.length}
          </span>
          <span className="sr-only">
            {t.showcase.shot(active + 1, shots.length)}
          </span>
        </p>
      )}
    </div>
  );
}

/**
 * Auf dem Telefon fuehrt "Live-Vorschau" nicht in einen Rahmen in der
 * Seite: ein Dashboard fuer grosse Schirme in einem 390 px breiten iframe
 * ist unlesbar und wirkt wie ein Fehler. Also die echte Adresse, neuer
 * Tab, voller Bildschirm.
 */
function CompactLinks({ project }: { project: Project }) {
  const { t } = useContent();
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {project.links.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noreferrer noopener"
          className="flex min-h-11 items-center gap-2 bg-accent px-4 text-sm font-medium text-paper"
        >
          {t.showcase.open}
          <SquareArrowOutUpRight className="size-4" strokeWidth={2} />
        </a>
      )}
      {project.links.repo && (
        <a
          href={project.links.repo}
          target="_blank"
          rel="noreferrer noopener"
          className="flex min-h-11 items-center gap-2 border border-rule px-4 text-sm text-mute"
        >
          <Code2 className="size-4" strokeWidth={1.75} />
          {t.showcase.source}
        </a>
      )}
      {project.linksNote ? (
        <span className="w-full pt-1 text-[13px] leading-relaxed text-mute">
          {project.linksNote}
        </span>
      ) : (
        !project.links.live && (
          <span className="meta">{t.showcase.noDeploy}</span>
        )
      )}
    </div>
  );
}
