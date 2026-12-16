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
 * Deshalb ein eigenes Layout statt einer geschrumpften Fahrt: ein Projekt
 * pro Abschnitt, das Bild zuerst und in voller Breite, die weiteren
 * Ansichten zum Wischen. Dieselben Inhalte, dieselben Links, nur in der
 * Form, die ein Telefon ohnehin schon kann.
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

  return (
    <article className="border-t border-rule bg-paper">
      <Gallery project={project} shots={shots} />

      <div className="px-6 pb-10 pt-7">
        <div className="flex items-baseline gap-3">
          <span
            aria-hidden
            className="font-mono text-[2.1rem] font-bold leading-none text-transparent"
            style={{ WebkitTextStroke: "1px rgba(56,189,248,0.35)" }}
          >
            {project.index}
          </span>
          <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.02em]">
            {project.title}
          </h3>
        </div>
        <p className="meta mt-2">
          {project.scope} · {project.year}
        </p>

        <p className="mt-5 text-pretty text-[17px] leading-snug text-ink">
          {project.tagline}
        </p>

        <ul className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="border border-rule bg-surface px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute"
            >
              {tech}
            </li>
          ))}
        </ul>

        {/* Der lange Text steht nicht im Weg.
            Auf dem Telefon sind `body` und `detail` zusammen gut zwanzig
            Zeilen. Wer acht Projekte durchsieht, scrollt daran vorbei und
            an den Knoepfen gleich mit. Also aufgeklappt nur, wenn jemand
            wirklich mehr wissen will - und zwar mit `details`, damit es
            ohne JavaScript funktioniert und die Suche den Text trotzdem
            findet. */}
        <details className="group mt-5 border-t border-rule-soft pt-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[13px] text-mute transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <ChevronDown
              className="size-4 shrink-0 transition-transform group-open:rotate-180"
              strokeWidth={1.75}
            />
            {t.showcase.more}
          </summary>
          <p className="mt-4 text-[14.5px] leading-relaxed text-mute">
            {project.body}
          </p>
          <p className="mt-4 border-l border-accent/50 pl-4 font-mono text-[12px] leading-relaxed text-faint">
            {project.detail}
          </p>
        </details>

        <CompactLinks project={project} />
      </div>
    </article>
  );
}

/**
 * Die Bilder eines Projekts, waagerecht zum Wischen.
 *
 * Kein Karussell mit Zeitschaltung: das nimmt dem Daumen die Kontrolle
 * und laesst Bilder laden, die niemand angesehen hat. Gewischt wird von
 * Hand, der Browser rastet selbst ein (`snap`), und die Punkte darunter
 * sagen nur, wie viele es noch sind.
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

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className={cn(
          "scanlines hud-corners flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-surface",
          // Die Leiste wuerde quer ueber dem Bild liegen und bei jedem
          // Wischen aufblitzen. Die Punkte darunter sagen dasselbe.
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
              // 2,6:1. Im Querformat deshalb mittig beschnitten statt links
              // angeschlagen - bei einem sehr breiten Bild faellt sonst die
              // halbe rechte Seite weg, und genau dort steht bei einem
              // Dashboard die Auswertung.
              className={cn(
                portrait
                  ? "object-contain object-center p-6"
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
        <div className="flex items-center justify-center gap-2 bg-paper py-3">
          {shots.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t.showcase.shot(i + 1, shots.length)}
              aria-current={i === active}
              className="p-2"
            >
              <span
                className={cn(
                  "block size-1.5 rounded-full transition-colors",
                  i === active ? "bg-accent" : "bg-rule",
                )}
              />
            </button>
          ))}
        </div>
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
    <div className="mt-7 flex flex-wrap items-center gap-3">
      {project.links.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noreferrer noopener"
          className="flex min-h-11 items-center gap-2 bg-accent px-4 py-2.5 text-sm font-medium text-paper"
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
          className="flex min-h-11 items-center gap-2 border border-rule px-4 py-2.5 text-sm text-mute"
        >
          <Code2 className="size-4" strokeWidth={1.75} />
          {t.showcase.source}
        </a>
      )}
      {project.linksNote ? (
        <span className="w-full text-[13px] leading-relaxed text-mute">
          {project.linksNote}
        </span>
      ) : (
        !project.links.live && (
          <span className="meta">{t.showcase.noDeploy}</span>
        )
      )}
      {project.aiAssisted && (
        <span className="meta w-full pt-1">{t.showcase.ai}</span>
      )}
    </div>
  );
}
