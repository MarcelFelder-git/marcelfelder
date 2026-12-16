"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Code2, SquareArrowOutUpRight, X } from "lucide-react";
import { type Project } from "@/content/projects";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Die Projekte auf einem schmalen Bildschirm: ein Deck aus Tafeln.
 *
 * ## Woher das kommt
 *
 * Erst war hier der geschrumpfte Korridor. Der legt seine Textkarte ueber
 * den Screenshot und verdeckt genau das, was man sehen will, und er laedt
 * dafuer alle zweiunddreissig Screenshots als Texturen.
 *
 * Dann eine Liste aus Karten. Die war sachlich richtig und vollkommen
 * belanglos: acht gleich aussehende Bloecke untereinander, fuenf
 * Bildschirme Scrollweg, kein Bild groesser als ein Drittel der Flaeche.
 *
 * Jetzt eine Tafel pro Projekt, waagerecht zu wischen, eine pro Blick.
 * Das ist die Bauform, die ein Telefon von sich aus beherrscht, und sie
 * macht aus acht Eintraegen acht Plakate. Der ganze Abschnitt ist dabei
 * einen Bildschirm hoch statt fuenf.
 *
 * ## Duoton nur auf den Nachbarn
 *
 * Die Nachbartafeln liegen in Cyan und Violett, die angesehene in echten
 * Farben (siehe `.duotone` in globals.css). Das ist kein Effekt um des
 * Effekts willen, sondern loest zwei Dinge auf einmal: man sieht, dass
 * links und rechts etwas weitergeht, und der Screenshot, auf den man
 * gerade schaut, bleibt der Beleg, der er sein soll. Ein eingefaerbtes
 * Dashboard waere ein Bild von einem Projekt, kein Projekt.
 */
export function CompactShowcase() {
  const { PROJECTS, t } = useContent();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<Project | null>(null);

  /**
   * Welche Tafel in der Mitte steht.
   *
   * Nicht `scrollLeft / breite`: die Tafeln sind in vw bemessen, der
   * Abstand dazwischen in px, und die Spur hat links und rechts eine
   * Polsterung. Aus dieser Mischung die Breite zurueckzurechnen geht
   * schief, sobald sich eine der drei Zahlen aendert. Gemessen wird
   * deshalb, welches Kind der Mitte am naechsten liegt.
   */
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const centre = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i] as HTMLElement;
      const d = Math.abs(child.offsetLeft + child.offsetWidth / 2 - centre);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setActive((prev) => (prev === best ? prev : best));
  }, []);

  const goTo = (i: number) => {
    const el = trackRef.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({
      left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        // Die Polsterung links und rechts ist das Gegenstueck zu
        // `snap-center`: ohne sie kann die erste Tafel nie in die Mitte
        // einrasten, weil links von ihr nichts mehr ist, wohin die Spur
        // scrollen koennte.
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[9vw] pb-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-roledescription={t.showcase.deck}
      >
        {PROJECTS.map((project, i) => (
          <Tile
            key={project.id}
            project={project}
            active={i === active}
            onOpen={() => setSheet(project)}
          />
        ))}
      </div>

      <Rail
        active={active}
        total={PROJECTS.length}
        goTo={goTo}
        label={t.showcase.station}
      />

      {sheet && <Sheet project={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}

/* ================================================================== */
/* Eine Tafel                                                          */
/* ================================================================== */

function Tile({
  project,
  active,
  onOpen,
}: {
  project: Project;
  active: boolean;
  onOpen: () => void;
}) {
  const { t } = useContent();
  const portrait = project.media.orientation === "portrait";

  return (
    <article
      // Keine feste Hoehe: die Spur ist ein Flex-Container, also sind
      // alle Tafeln so hoch wie die hoechste. Mit einer gesetzten Hoehe
      // in svh stand auf jeder Tafel ein Loch zwischen Text und
      // Knopfreihe, weil der Inhalt kuerzer ist als ein Bildschirm.
      className={cn(
        "relative flex w-[82vw] shrink-0 snap-center flex-col border bg-surface transition-colors duration-300",
        active ? "border-accent/45" : "border-rule",
      )}
      // Die Nachbartafeln sind nicht nur farblich zurueckgenommen,
      // sondern auch aus dem Lesefluss: ihr Inhalt steht da, aber die
      // Aufmerksamkeit gehoert der Mitte.
      aria-current={active ? "true" : undefined}
    >
      {/* Flacher als die Tafel hoch ist.
          Vorher nahm das Bild die ganze uebrige Hoehe, und ein 2,1:1
          breiter Screenshot in einem hochkant stehenden Rahmen verliert
          unter `cover` fast zwei Drittel seiner Breite - vom Dashboard
          blieb ein Ausschnitt aus der Mitte. In einem Rahmen, der selbst
          quer liegt, faellt links und rechts nur noch ein Rand weg. */}
      <div
        className="duotone relative aspect-[7/5] shrink-0 overflow-hidden"
        data-duo={active ? "off" : "on"}
      >
        <Image
          src={project.media.image}
          alt={project.media.alt}
          fill
          sizes="82vw"
          // Die erste Tafel steht beim Laden im Bild. Sie ist damit ein
          // Kandidat fuer das groesste sichtbare Element und darf nicht
          // auf den Sichtbereichs-Ausloeser warten.
          priority={project.index === "01"}
          loading={project.index === "01" ? undefined : "lazy"}
          className={cn(
            portrait ? "object-contain object-top p-4" : "object-cover object-top",
          )}
        />
        {/* Verlauf nach unten, damit Ziffer und Ueberschrift auf jedem
            Screenshot stehen koennen - auch auf einem hellen. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,var(--color-surface)_6%,rgba(14,16,24,0.72)_42%,transparent)]"
        />
        {/* Die Nummer als Kontur, halb aus dem Bild heraus. Dieselbe
            Bauform wie die Kapitelziffern auf dem Desktop. */}
        <span
          aria-hidden
          className="absolute -left-1 bottom-1 select-none font-mono text-[4.6rem] font-bold leading-none tracking-tighter text-transparent"
          style={{ WebkitTextStroke: "1px rgba(56,189,248,0.55)" }}
        >
          {project.index}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 pt-3">
        <h3 className="text-[1.4rem] font-semibold uppercase leading-none tracking-[-0.03em] text-ink">
          {project.title}
        </h3>
        <p className="meta mt-2">
          {project.scope} · {project.year}
        </p>
        <p className="mt-2.5 line-clamp-2 text-[14px] leading-snug text-mute">
          {project.tagline}
        </p>

        <div className="mt-auto flex items-stretch gap-2 pt-3.5">
          <button
            type="button"
            onClick={onOpen}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 bg-accent text-[14px] font-medium text-paper"
          >
            {t.showcase.more}
          </button>
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${t.showcase.open}: ${project.title}`}
              className="flex min-h-12 w-12 items-center justify-center border border-rule text-mute"
            >
              <SquareArrowOutUpRight className="size-4" strokeWidth={1.75} />
            </a>
          )}
          {project.links.repo && (
            <a
              href={project.links.repo}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${t.showcase.source}: ${project.title}`}
              className="flex min-h-12 w-12 items-center justify-center border border-rule text-mute"
            >
              <Code2 className="size-4" strokeWidth={1.75} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/* ================================================================== */
/* Fortschritt                                                         */
/* ================================================================== */

/**
 * Acht Striche statt acht Punkte.
 *
 * Punkte sagen nur "es gibt mehr". Striche in voller Breite sagen
 * zusaetzlich, wie weit man ist - dieselbe Information, die auf dem
 * Desktop die Stationsanzeige im Korridor traegt.
 */
function Rail({
  active,
  total,
  goTo,
  label,
}: {
  active: number;
  total: number;
  goTo: (i: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 px-6 pb-2">
      <span className="meta shrink-0">
        {label} {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
      <div className="flex flex-1 gap-1">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`${label} ${i + 1}`}
            aria-current={i === active}
            // Die Flaeche zum Treffen ist hoeher als der Strich, den man
            // sieht. Ein 2 px hoher Knopf ist mit dem Daumen nicht zu
            // bedienen.
            className="h-8 flex-1"
          >
            <span
              className={cn(
                "block h-0.5 w-full transition-colors duration-300",
                i === active ? "bg-accent" : "bg-rule",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* Blatt mit allen Angaben                                             */
/* ================================================================== */

/**
 * Was nicht auf die Tafel passt, faehrt von unten hoch.
 *
 * Ein natives `dialog` mit `showModal`, kein nachgebauter Overlay: damit
 * bringt der Browser Fokusfalle, Escape und das Stilllegen des Hintergrunds
 * selbst mit. Nachgebaut ist beides schlechter und dreimal so lang.
 */
function Sheet({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { t } = useContent();
  const ref = useRef<HTMLDialogElement>(null);
  const shots = [project.media.image, ...(project.media.stills ?? [])];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Der Hintergrund darf nicht mitscrollen, solange das Blatt oben
    // liegt - sonst wischt man darunter die Tafeln weiter.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        // Klick auf den Rand schliesst. `e.target === dialog` trifft nur
        // den Bereich ausserhalb des Inhalts, weil der Inhalt ein
        // eigenes Element ist.
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-label={project.title}
      className="m-0 mt-auto max-h-[88svh] w-full max-w-none border-t border-accent/40 bg-paper text-ink backdrop:bg-paper/85 backdrop:backdrop-blur-sm"
    >
      <div className="max-h-[88svh] overflow-y-auto overscroll-contain px-6 pb-10 pt-5">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="meta-accent">
              {project.index} · {project.year}
            </p>
            <h3 className="mt-1.5 text-[1.5rem] font-semibold uppercase leading-none tracking-[-0.03em]">
              {project.title}
            </h3>
            <p className="meta mt-2 normal-case tracking-[0.08em]">
              {project.scope}
            </p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t.showcase.close}
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center text-mute"
          >
            <X className="size-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Hier in echten Farben und in voller Breite: das ist die
            Stelle, an der jemand den Screenshot wirklich ansieht. */}
        <Gallery project={project} shots={shots} />

        <p className="mt-5 text-[15px] leading-snug text-ink">
          {project.tagline}
        </p>
        <p className="mt-4 text-[14.5px] leading-relaxed text-mute">
          {project.body}
        </p>
        <p className="mt-4 border-l border-accent/50 pl-3.5 font-mono text-[12px] leading-relaxed text-faint">
          {project.detail}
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

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer noopener"
              className="flex min-h-12 flex-1 items-center justify-center gap-2 bg-accent px-4 text-[15px] font-medium text-paper"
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
              className="flex min-h-12 items-center justify-center gap-2 border border-rule px-4 text-[15px] text-mute"
            >
              <Code2 className="size-4" strokeWidth={1.75} />
              {t.showcase.source}
            </a>
          )}
        </div>

        {project.linksNote ? (
          <p className="mt-3 text-[13px] leading-relaxed text-mute">
            {project.linksNote}
          </p>
        ) : (
          !project.links.live && (
            <p className="meta mt-3">{t.showcase.noDeploy}</p>
          )
        )}
        {project.aiAssisted && (
          <p className="meta mt-3 leading-relaxed">{t.showcase.ai}</p>
        )}
      </div>
    </dialog>
  );
}

/**
 * Die weiteren Ansichten eines Projekts, waagerecht zu wischen.
 *
 * Kein Karussell mit Zeitschaltung: das nimmt dem Daumen die Kontrolle
 * und laedt Bilder, die niemand angesehen hat. Der Zaehler steht im
 * Bild; eine Punktreihe darunter waere eine eigene Zeile fuer dieselbe
 * Aussage.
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
    <div className="relative mt-5">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="scanlines hud-corners flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-surface [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
              className={cn(
                portrait
                  ? "object-contain object-center p-5"
                  : "object-cover object-top",
              )}
            />
          </div>
        ))}
      </div>

      {shots.length > 1 && (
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
