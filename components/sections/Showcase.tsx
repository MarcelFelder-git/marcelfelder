"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Code2, Play, SquareArrowOutUpRight } from "lucide-react";
import { type Project } from "@/content/projects";
import { useContent } from "@/lib/content";
import { Reveal } from "@/components/motion/primitives";
import { GlitchText } from "@/components/motion/GlitchText";
import { LivePreview } from "@/components/projects/LivePreview";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCompactLayout } from "@/hooks/useCompactLayout";
import { CompactShowcase } from "@/components/sections/CompactShowcase";
import { sceneState } from "@/lib/scene/state";
import { activeStation, stationNearness } from "@/lib/scene/tunnel";
import { TUNNEL_VH_LEAD, TUNNEL_VH_PER_PROJECT } from "@/lib/scene/pacing";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Projekte — der Teil, den ein Recruiter zuerst liest.
 *
 * Drei Darstellungen desselben Inhalts:
 *
 *   1. Die Fahrt durch den 3D-Korridor. Die Tafeln haengen im Canvas, der
 *      Text laeuft als DOM darueber und wechselt an jeder Station.
 *   2. Eine flache Kartenliste als Rueckfallebene fuer `prefers-reduced-
 *      motion` — gleicher Inhalt, gleiche Links, ohne Fahrt.
 *   3. Auf schmalen Schirmen eine eigene Galerie, ein Projekt pro
 *      Abschnitt. Nicht die geschrumpfte Fahrt: die legt ihre Textkarte
 *      ueber den Screenshot und verdeckt genau das, was man sehen will.
 *
 * Das Register darunter gehoert zur Fahrt. Auf dem Telefon steht jedes
 * Projekt schon ausgeschrieben da, und dieselben acht Zeilen gleich
 * darunter noch einmal sind kein Register mehr, sondern eine Dublette.
 * Waehrend der Fahrt dagegen ist immer nur eine Station sichtbar, und
 * ohne das Register kaeme man per Tastatur nicht an alle Projekte.
 */
export function Showcase() {
  const { PROJECTS, t } = useContent();
  const reduced = usePrefersReducedMotion();
  const compact = useCompactLayout();
  const [preview, setPreview] = useState<Project | null>(null);

  return (
    <section
      id="projects"
      className="relative"
      aria-labelledby="projects-heading"
    >
      {/* Schwelle, keine dritte Ueberschrift.
          Hier stand eine Display-Zeile in derselben Groesse wie die des
          Heros. Drei solche Bloecke hintereinander - Hero, Manifest,
          Projekte - lesen sich als drei Anfaenge; der Blick weiss nicht
          mehr, wo die Seite eigentlich begonnen hat. Die Ueberschrift
          bleibt als h2 erhalten (die Sektion braucht ihren Namen, und
          das Register im Dokument auch), nur traegt sie das Gewicht
          einer Zwischenzeile statt das eines Auftakts. Das eigentliche
          Ereignis danach ist der Korridor, und der braucht keine
          Ansage. */}
      <header className="relative px-6 pb-5 pt-[5vh] sm:px-10 lg:px-16 wide:pb-0 wide:py-[9vh]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent,rgba(var(--ground-rgb),0.95)_30%,rgba(var(--ground-rgb),0.95))]"
        />
        <div className="flex items-baseline gap-4 border-t border-rule pt-5">
          <p className="meta-accent shrink-0">{t.showcase.label}</p>
          <span aria-hidden className="h-px flex-1 bg-rule-soft" />
          {/* Auf einem Telefon lief dieser Satz rechts aus dem Bild:
              die Zeile ist eine Haarlinie zwischen zwei festen Enden, und
              "08 Stueck - vom Dashboard bis zum Klassenraum" ist dafuer
              zu lang. Gezaehlt wird dort ohnehin sichtbar mit, jede Karte
              traegt ihre Nummer. */}
          <p className="meta hidden shrink-0 wide:block">
            {t.showcase.count(String(PROJECTS.length).padStart(2, "0"))}
          </p>
        </div>
        {/* Wieder mit Gewicht.
            Sie war auf Zwischenzeilengroesse heruntergesetzt, als das
            Manifest noch daneben stand und der Anfang aus drei
            Ueberschriften bestand. Das Manifest sitzt inzwischen hinter
            den Projekten, also ist das hier die einzige Ueberschrift
            nach dem Hero - und die darf man sehen. */}
        <h2
          id="projects-heading"
          className="mt-5 max-w-2xl text-balance text-[clamp(1.7rem,3.4vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink wide:mt-6"
        >
          {t.showcase.heading.split(t.showcase.highlight)[0]}
          <span className="text-accent">{t.showcase.highlight}</span>
          {t.showcase.heading.split(t.showcase.highlight)[1]}
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute wide:mt-4">
          {compact
            ? t.showcase.subCompact
            : reduced
              ? t.showcase.subReduced
              : t.showcase.sub}
        </p>
      </header>

      {compact ? (
        <CompactShowcase />
      ) : reduced ? (
        <FlatList onPreview={setPreview} />
      ) : (
        <TunnelRide onPreview={setPreview} />
      )}

      {!compact && <ProjectIndex />}

      {preview?.links.live && (
        <LivePreview
          url={preview.links.live}
          title={preview.title}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}

/* ================================================================== */
/* Fahrt durch den Korridor                                            */
/* ================================================================== */

function TunnelRide({ onPreview }: { onPreview: (p: Project) => void }) {
  const { PROJECTS, t } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  const [station, setStation] = useState(0);
  // Wie nah man der aktuellen Station ist - treibt die Ankunftsanzeige.
  const [arrival, setArrival] = useState(0);

  // Der aktive Abschnitt wird aus demselben Fortschritt abgeleitet, der
  // auch die Kamera fuehrt - per rAF gelesen statt per Scroll-Listener,
  // damit Text und Kamera denselben Frame teilen und nicht auseinander
  // laufen.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const p = sceneState.tunnelProgress;
      // Welche Tafel gerade dran ist, rechnet die Tunnelgeometrie selbst
      // aus - dieselbe Funktion, die auch das Wanderlicht im Korridor
      // fuehrt. Vorher stand hier eine aus Fahrtweg und Stationsabstand
      // abgeleitete Naeherung samt Korrekturfaktor; die stimmte nur fuer
      // genau eine Projektanzahl.
      const index = activeStation(p);
      setStation((prev) => (prev === index ? prev : index));

      // Auf Hundertstel gerundet: sonst setzt jeder Frame neuen State und
      // React rendert 60-mal pro Sekunde fuer eine Balkenbreite.
      const near = Math.round(stationNearness(p, index) * 100) / 100;
      setArrival((prev) => (prev === near ? prev : near));

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const project = PROJECTS[station];

  return (
    <div
      ref={ref}
      data-tunnel
      // Beide Zahlen stehen in lib/scene/pacing.ts - zusammen mit den
      // uebrigen Stellschrauben fuer das Tempo der Seite.
      style={{
        height: `${PROJECTS.length * TUNNEL_VH_PER_PROJECT + TUNNEL_VH_LEAD}vh`,
      }}
      className="relative"
    >
      {/* Der Text steht immer auf der Gegenseite der aktuellen Tafel.
          Tafeln haengen abwechselnd links und rechts an der Wand; stuende
          der Text fest auf einer Seite, laege er bei jeder zweiten Station
          genau ueber dem Screenshot - beides unlesbar. */}
      <div
        className={cn(
          "sticky top-0 flex h-screen items-end px-6 pb-[13vh] transition-[justify-content] duration-500 sm:px-10 lg:px-16",
          // Die Karte wechselt von Station zu Station die Seite UND die
          // Hoehe.
          //
          // Nur die Seite zu tauschen reichte nicht: dieselbe Kante,
          // dieselbe Grundlinie, sechsmal hintereinander. Mit dem
          // Hoehensprung bekommt jede Station ein eigenes Bild, und weil
          // die Karte beim Stationswechsel ohnehin neu eingeblendet
          // wird, liest sich der Sprung als Schnitt und nicht als
          // Verrutschen.
          //
          // Der Hoehenwechsel gilt erst ab sm. Auf dem Telefon steht das
          // Geraet im Korridor oben und die Karte unten; wechselten sie
          // die Plaetze, laege die Karte auf dem Screenshot.
          //
          // Rechts zusaetzlicher Abstand: dort steht ab lg das fixierte
          // Seitenregister, und der Text soll nicht darunter laufen.
          station % 2 === 0
            ? "justify-end lg:pr-44"
            : "justify-start sm:items-start sm:pb-0 sm:pt-[15vh]",
        )}
      >
        <div className="relative w-full max-w-lg">
          {/* Zwei Unterlagen statt einer, weil die Aufgabe eine andere ist:
              Auf dem Telefon fuellt die Karte fast das ganze Bild, und das
              Geraet im Korridor steht zwangslaeufig dahinter - dort
              braucht es eine deckende Flaeche mit Kante, sonst laeuft der
              Screenshot durch den Text. Ab sm steht die Karte seitlich
              neben dem Geraet, und dann ist ein weicher Verlauf richtig:
              er begrenzt nichts, er nimmt nur Helligkeit weg. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-5 -inset-y-5 -z-10 border border-rule-soft bg-[rgba(var(--ground-rgb),0.93)] sm:hidden"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10 hidden bg-[radial-gradient(70%_70%_at_30%_60%,rgba(var(--ground-rgb),0.95),transparent_75%)] sm:block"
          />

          {/* Ankunftsanzeige: die Linie faerbt sich, waehrend man auf die
              Station zufaehrt, und steht voll, wenn man davor ist. Damit
              weiss man, ob die Tafel im Korridor gerade "die eigene" ist
              oder nur eine, an der man vorbeikommt. */}
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                arrival > 0.55 ? "text-accent" : "text-faint",
              )}
            >
              {t.showcase.station} {String(station + 1).padStart(2, "0")} /{" "}
              {String(PROJECTS.length).padStart(2, "0")}
            </span>
            <span className="relative h-px flex-1 bg-rule">
              <span
                className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-200"
                style={{ width: `${Math.round(arrival * 100)}%` }}
              />
            </span>
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-[0.18em] transition-opacity duration-300",
                arrival > 0.55 ? "text-accent opacity-100" : "opacity-0",
              )}
            >
              {t.showcase.arrived}
            </span>
          </div>

          {/* key erzwingt Remount bei Stationswechsel - der Glitch laeuft
              dadurch bei jedem Wechsel neu an. */}
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="mt-4"
          >
            <GlitchText
              as="h3"
              text={project.title}
              className="block text-[clamp(1.9rem,4vw,3.2rem)] font-semibold leading-none tracking-[-0.03em]"
            />
            <p className="meta mt-3">
              {project.scope} · {project.year}
            </p>

            <p className="mt-5 text-pretty text-[17px] leading-snug text-ink">
              {project.tagline}
            </p>
            {/* Hier stand der technische Zusatz (`detail`) und nicht
                die Beschreibung (`body`). Damit fehlte auf der Fahrt
                ausgerechnet der Satz, der erklaert, WAS das Projekt
                ueberhaupt ist - man las die Pointe, ohne den Witz zu
                kennen. `detail` steht weiterhin im Register unten und in
                den READMEs; hier hat der Platz nur fuer eines gereicht,
                und dann fuer das Wichtigere.

                Auf dem Telefon nur fuer Screenreader: dort kostet der
                Absatz genau die Zeilen, die der Karte den Platz nehmen,
                den das Geraet dahinter braucht. `sr-only` statt
                `hidden`, damit er trotzdem vorgelesen wird. */}
            <p className="mt-3 text-[14px] leading-relaxed text-mute max-sm:sr-only">
              {project.body}
            </p>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 6).map((tech) => (
                <li
                  key={tech}
                  className="border border-rule bg-surface/90 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute"
                >
                  {tech}
                </li>
              ))}
            </ul>

            <ProjectLinks project={project} onPreview={onPreview} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Flache Liste — Rueckfallebene ohne Bewegung                         */
/* ================================================================== */

function FlatList({ onPreview }: { onPreview: (p: Project) => void }) {
  const { PROJECTS } = useContent();
  return (
    <div className="flex flex-col gap-px bg-rule">
      {PROJECTS.map((project, i) => (
        <Reveal key={project.id} className="bg-paper">
          <article
            className={cn(
              "grid items-stretch gap-px bg-rule lg:grid-cols-2",
              i % 2 === 1 && "lg:[&>*:first-child]:order-2",
            )}
          >
            <ProjectMediaFrame project={project} />
            <div className="flex flex-col justify-center bg-paper p-6 sm:p-10 lg:p-12">
              <div className="flex items-baseline gap-4">
                <span
                  aria-hidden
                  className="font-mono text-[clamp(2rem,4vw,3rem)] font-bold leading-none text-transparent"
                  style={{ WebkitTextStroke: "1px rgba(56,189,248,0.35)" }}
                >
                  {project.index}
                </span>
                <div>
                  <h3 className="text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold leading-tight tracking-[-0.02em]">
                    {project.title}
                  </h3>
                  <p className="meta mt-1.5">
                    {project.scope} · {project.year}
                  </p>
                </div>
              </div>

              <p className="mt-6 text-pretty text-[17px] leading-snug text-ink">
                {project.tagline}
              </p>
              <p className="mt-4 text-[14.5px] leading-relaxed text-mute">
                {project.body}
              </p>
              <p className="mt-5 border-l border-accent/50 pl-4 font-mono text-[12px] leading-relaxed text-faint">
                {project.detail}
              </p>

              <ul className="mt-6 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    className="border border-rule bg-surface px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <ProjectLinks project={project} onPreview={onPreview} />
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

/* ================================================================== */
/* Register — immer vorhanden, immer per Tastatur erreichbar           */
/* ================================================================== */

function ProjectIndex() {
  const { PROJECTS, t } = useContent();
  return (
    <div className="relative border-y border-rule bg-paper/90">
      {/* Rechts mehr Rand ab lg: dort klebt das Register der Seite, und
          der Pfeil der dritten Spalte lag bei 1440 px darunter. */}
      <div className="px-6 py-12 sm:px-10 lg:pl-16 lg:pr-32">
        <h3 className="meta mb-6">{t.showcase.register}</h3>
        {/* Dieselbe Struktur wie vorher, nur mit Luft und Bausteinen.
            Mit 20 px Innenabstand und einem 15-px-Titel las sich das
            Raster nach der Fahrt wie eine Notiz. Jetzt haben die Zellen
            Platz, der Titel Gewicht, und der Bereich steht als Chips da
            wie die Stack-Tags auf den Karten - dieselbe Sprache wie der
            Rest der Seite, statt Klartext mit Mittelpunkten. */}
        <ul className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, i) => (
            <RegisterCell key={project.id} project={project} alt={i % 2 === 1}>
                <span className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.08em] text-accent group-data-[alt]:group-hover:text-accent-alt">
                    {project.index}
                  </span>
                  {(project.links.live ?? project.links.repo) && (
                    <ArrowUpRight
                      className="size-4 shrink-0 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-data-[alt]:group-hover:text-accent-alt"
                      strokeWidth={1.75}
                    />
                  )}
                </span>
                <span className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.01em] text-ink">
                  {project.title}
                </span>
                <span className="mt-2.5 max-w-[30ch] text-[14.5px] leading-relaxed text-mute">
                  {project.tagline}
                </span>
                <span className="mt-auto flex flex-wrap gap-2 pt-5">
                  {project.scope.split(" · ").map((chip) => (
                    <span
                      key={chip}
                      className="border border-rule px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute transition-colors group-hover:border-accent/40 group-hover:text-ink group-data-[alt]:group-hover:border-accent-alt/40"
                    >
                      {chip}
                    </span>
                  ))}
                </span>
            </RegisterCell>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================================================================== */

/**
 * Eine Zelle im Register. Zesamme hat weder Live-Adresse noch oeffentliches
 * Repo, und ein <a> ohne href ist kein Link, sondern eine Falle: der Fokus
 * springt hinein, die Tastatur loest nichts aus. Ohne Ziel wird daraus
 * deshalb ein <div>, das sich nur noch nicht wie ein Knopf anfuehlt.
 */
function RegisterCell({
  project,
  alt,
  children,
}: {
  project: Project;
  alt: boolean;
  children: React.ReactNode;
}) {
  const href = project.links.live ?? project.links.repo;
  // Jede zweite Zelle zieht beim Hover den Zweitakzent, damit beide Farben
  // im Raster vorkommen, ohne dass es bunt wird.
  const shared = {
    "data-alt": alt ? "" : undefined,
    className: "group flex h-full flex-col p-7 transition-colors sm:p-8 lg:p-9",
  };
  return (
    <li className="bg-paper">
      {href ? (
        <a
          {...shared}
          className={`${shared.className} hover:bg-raise`}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
        >
          {children}
        </a>
      ) : (
        <div {...shared}>{children}</div>
      )}
    </li>
  );
}

/* ================================================================== */

function ProjectLinks({
  project,
  onPreview,
}: {
  project: Project;
  onPreview?: (p: Project) => void;
}) {
  const { t } = useContent();
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      {project.links.live && onPreview && (
        <button
          onClick={() => onPreview(project)}
          className="group flex items-center gap-2 bg-accent px-4 py-2.5 text-sm font-medium text-paper transition-transform hover:-translate-y-px"
        >
          {t.showcase.live}
          <SquareArrowOutUpRight className="size-4" strokeWidth={2} />
        </button>
      )}
      {/* Kein zweiter Knopf fuer dieselbe Adresse: "Neuer Tab" steht in
          der Leiste der Vorschau, wo man ihn braucht - naemlich dann,
          wenn einem der Rahmen zu eng wird. Zwei Schaltflaechen
          nebeneinander, die auf dieselbe URL zeigen, sind eine Entscheidung,
          die niemand treffen will. */}
      {project.links.repo && (
        <a
          href={project.links.repo}
          target="_blank"
          rel="noreferrer noopener"
          className="invert-hover flex items-center gap-2 border border-rule px-4 py-2.5 text-sm text-mute"
        >
          <Code2 className="size-4" strokeWidth={1.75} />
          {t.showcase.source}
        </a>
      )}
      {/* Fehlt ein Link, soll nicht einfach nichts dastehen. `linksNote`
          sagt in einem Satz, warum - das ist die ehrlichere Antwort als
          ein Knopf, der auf eine Anmeldemaske fuehrt. */}
      {/* Bewusst nicht `.meta`: das schreibt in 10-px-Versalien mit viel
          Sperrung, was bei einem Label geht und bei zwei Saetzen nicht
          mehr zu lesen ist. */}
      {project.linksNote ? (
        <span className="w-full max-w-[52ch] text-[13px] leading-relaxed text-mute">
          {project.linksNote}
        </span>
      ) : (
        !project.links.live && <span className="meta">{t.showcase.noDeploy}</span>
      )}
      {project.aiAssisted && (
        <span className="meta w-full pt-1">
          {t.showcase.ai}
        </span>
      )}
    </div>
  );
}

/**
 * Medienrahmen der flachen Liste: HUD-Eckwinkel, Scanlines, Duoton-Kante.
 * Bei vorhandenem Video übernimmt es bei Hover oder Fokus das Standbild.
 */
function ProjectMediaFrame({ project }: { project: Project }) {
  const { t } = useContent();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();
  const hasVideo = Boolean(project.media.video) && !reduced;
  const portrait = project.media.orientation === "portrait";

  const start = () => {
    if (!hasVideo || !videoRef.current) return;
    void videoRef.current.play().then(
      () => setPlaying(true),
      () => undefined,
    );
  };

  const stop = () => {
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
    setPlaying(false);
  };

  return (
    <div
      className={cn(
        "scanlines hud-corners group relative overflow-hidden bg-surface",
        portrait
          ? "aspect-[4/3] p-6 sm:p-10 lg:aspect-auto lg:py-14"
          : "aspect-[16/10] lg:aspect-auto",
      )}
      onPointerEnter={start}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
    >
      {portrait && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_50%,rgb(56_189_248/0.12),transparent_70%)]"
        />
      )}

      <Image
        src={project.media.image}
        alt={project.media.alt}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className={cn(
          "transition-all duration-500",
          portrait ? "object-contain object-center" : "object-cover object-left-top",
          "saturate-[0.75] group-hover:saturate-100",
          playing ? "opacity-0" : "opacity-100",
        )}
      />

      {hasVideo && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={project.media.image}
          aria-label={`${t.showcase.videoAlt}${project.title}`}
          className={cn(
            "absolute inset-0 size-full object-cover object-left-top transition-opacity duration-500",
            playing ? "opacity-100" : "opacity-0",
          )}
        >
          <source src={project.media.video!.webm} type="video/webm" />
          <source src={project.media.video!.mp4} type="video/mp4" />
        </video>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "linear-gradient(115deg, rgb(56 189 248 / 0.16), transparent 45%, rgb(168 85 247 / 0.18))",
          mixBlendMode: "screen",
        }}
      />

      <div
        aria-hidden
        className="edge-duotone pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-60"
      />

      {hasVideo && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: playing ? 0 : 1 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 bg-paper/85 px-2.5 py-1.5"
        >
          <Play className="size-3 text-accent" strokeWidth={2.5} />
          <span className="meta">{t.showcase.hoverLoop}</span>
        </motion.div>
      )}
    </div>
  );
}
