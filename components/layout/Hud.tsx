"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { sceneState } from "@/lib/scene/state";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useModifierKey } from "@/hooks/useModifierKey";
import { useCoarsePointer } from "@/hooks/useCompactLayout";
import { usePalette } from "@/lib/store/usePalette";
import { useT } from "@/lib/content";
import { localePath, useLocale } from "@/lib/i18n";
import type { UI } from "@/content/ui";
import { cn } from "@/lib/utils";
import { CHAPTERS as CONTENT_CHAPTERS } from "@/content/resume";

/**
 * Seitenregister.
 *
 * Frueher standen hier nur die drei Kapitel, und der aktive Eintrag kam
 * aus dem Kapitel-Store. Der kennt aber nur Kapitel: im Hero und in den
 * Projekten blieb deshalb "Structure" markiert, also ein Abschnitt, der
 * hunderte Prozent Scrollweg entfernt lag. Ein Register, das auf etwas
 * zeigt, wo man nicht ist, ist schlimmer als keins.
 *
 * Jetzt sind alle Abschnitte drin, und der aktive wird direkt gemessen.
 * Die Reihenfolge ist die der Seite; die drei Kapitel kommen aus dem
 * Inhalt, damit das Register nicht auseinanderlaeuft, wenn sich dort
 * etwas aendert.
 */
const NAV_SECTIONS: {
  id: string;
  label: keyof UI["nav"];
  covers: string[];
}[] = [
  { id: "start", label: "start", covers: ["start"] },
  { id: "projects", label: "projects", covers: ["projects"] },
  {
    // Vier Abschnitte, ein Eintrag.
    //
    // Mit sieben Punkten war die Leiste selbst das Auffaelligste am
    // rechten Rand, und die vier Eintraege in der Mitte gehoeren
    // ohnehin zusammen: die These und die drei Disziplinen, die sie
    // ausfuehren. Der Sprung geht auf den Anfang dieser Strecke,
    // markiert wird sie auf ihrer ganzen Laenge.
    id: "fundament",
    label: "profile",
    covers: [
      "fundament",
      ...[...CONTENT_CHAPTERS]
        .sort((a, b) => a.index.localeCompare(b.index))
        .map((c) => c.id),
    ],
  },
  { id: "kontakt", label: "contact", covers: ["kontakt"] },
];

/**
 * Welcher Abschnitt gerade den Bildschirm fuellt.
 *
 * Bewertet wird die BEDECKUNG in Pixeln, nicht der Anteil des Abschnitts
 * selbst. Der Unterschied ist wichtig, weil die Abschnitte sehr
 * unterschiedlich hoch sind: der Projekttunnel ist gut vier Bildschirme
 * lang, der Kontakt einen halben. Nach Anteil gerechnet gewinnt immer
 * der kurze, obwohl der lange den ganzen Blick fuellt.
 *
 * Gemessen wird auf `scroll` und `resize`, jeweils auf den naechsten
 * Frame gebuendelt. Sieben Rechtecke pro Frame kosten nichts, und es
 * spart einen zweiten Beobachter neben dem, der ohnehin schon laeuft.
 */
function useActiveSection() {
  const [active, setActive] = useState(NAV_SECTIONS[0].id);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      let best = NAV_SECTIONS[0].id;
      let bestCover = -1;

      for (const section of NAV_SECTIONS) {
        let cover = 0;
        for (const id of section.covers) {
          const el = document.getElementById(id);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          cover += Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
        }
        if (cover > bestCover) {
          bestCover = cover;
          best = section.id;
        }
      }
      setActive((prev) => (prev === best ? prev : best));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return active;
}

/**
 * Instrumententafel.
 *
 * Fortschrittsbalken, Kapitelnavigation und ein Live-Readout. Balken und
 * Readout werden per rAF direkt ins DOM geschrieben - sie aendern sich in
 * jedem Frame, und ein React-Render pro Frame waere hier reine Verschwendung.
 * Nur der aktive Abschnitt laeuft ueber State, weil er sich selten aendert.
 */
export function Hud() {
  const barRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const modifier = useModifierKey();
  const coarse = useCoarsePointer();
  const togglePalette = usePalette((s) => s.toggle);
  const t = useT();
  const locale = useLocale();
  const other = locale === "de" ? "en" : "de";

  const activeSection = useActiveSection();

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const p = sceneState.progress;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`;
      }
      if (readoutRef.current) {
        readoutRef.current.textContent = `${(p * 100).toFixed(1).padStart(5, "0")}%`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      {/* Fortschrittsbalken, ganz oben — 2px, keine Rundung, ein Ton */}
      <div
        data-chrome="topbar"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5 bg-rule"
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-accent"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Kopfzeile. Der Verlauf dahinter ist kein Dekor: Inhalt scrollt
          unter ihr durch, und ohne Abdunklung kollidiert die Type. */}
      <div
        aria-hidden
        data-chrome="topbar"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-24 bg-gradient-to-b from-paper via-paper/75 to-transparent"
      />
      <header
        data-chrome="topbar"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 sm:px-10 lg:px-16"
      >
        <a
          href="#top"
          className="pointer-events-auto font-mono text-sm font-medium tracking-tight text-ink transition-colors hover:text-accent"
        >
          MF
        </a>
        <div className="flex items-center gap-4">
          <span className="meta hidden sm:inline">
            {t.nav.scroll} <span ref={readoutRef}>000.0%</span>
          </span>
          {/* Ein Schalter, kein Schild: oeffnet die Palette auch ohne
              Tastatur. Beschriftet mit der Taste dieses Rechners, und
              erst nach dem Mount - vorher ist nicht bekannt, welche.

              Auf einem Telefon gibt es diese Taste nicht. Eine
              Tastenkappe "Strg K" ueber einem Touchscreen ist ein
              Versprechen, das das Geraet nicht halten kann; der Knopf
              heisst dort, was er tut.

              Auf schmalen Schirmen faellt er ganz weg. Dort navigiert
              die Leiste am unteren Rand, und ein zweiter Weg in
              dieselben vier Abschnitte - verpackt in ein Eingabefeld
              fuer Befehle, das ohne Tastatur umstaendlich ist - waere
              ein Knopf zu viel in einer Kopfzeile, die ohnehin nur
              zwoelf Zeichen breit sein darf. Die Palette selbst bleibt:
              wer eine Tastatur ansteckt, erreicht sie weiter mit dem
              Kuerzel. */}
          <button
            type="button"
            onClick={togglePalette}
            aria-label={t.nav.paletteOpen}
            className="pointer-events-auto hidden min-h-9 border border-rule bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-mute transition-colors hover:border-ink hover:text-ink wide:block"
          >
            {coarse ? (
              <span>{t.nav.menu}</span>
            ) : modifier ? (
              <kbd className="font-mono tracking-normal">
                {modifier === "Strg" && locale === "en" ? "Ctrl" : modifier} K
              </kbd>
            ) : (
              <span className="opacity-0">Strg K</span>
            )}
          </button>
          {/* Sprachwechsel als echter Link auf die andere Adresse. Kein
              Schalter im Zustand: die englische Seite muss unter /en
              verlinkbar sein, sonst nuetzt sie in einer englischen
              Bewerbung nichts. */}
          <a
            href={localePath(other)}
            hrefLang={other}
            lang={other}
            aria-label={t.nav.switchTo}
            className="pointer-events-auto border border-rule bg-paper px-2 py-1 font-mono text-[10px] text-mute transition-colors hover:border-ink hover:text-ink"
          >
            {t.nav.switchShort}
          </a>
        </div>
      </header>

      {/* Kapitelnavigation, rechts mittig — nummeriert wie ein Register,
          nicht wie ein Tab-Set. */}
      {/* Echte Sprungmarken statt Schaltflaechen mit scrollIntoView:
          Links lassen sich mit der Tastatur ansteuern, in einem neuen
          Tab oeffnen und kopieren, und sie funktionieren auch, wenn das
          JavaScript noch nicht geladen ist. */}
      <nav
        aria-label={t.nav.railLabel}
        // Eigene Kennung, weil das Register auf halber Hoehe klebt und
        // die Kopfzeile oben: am Seitenende liegt hinter dem einen
        // laengst Helles, waehrend ueber der anderen noch Dunkles steht.
        // Ausgeblendet wird es dort nicht, nur umgefaerbt. "Kontakt" ist
        // genau dann der aktive Eintrag, und ein Register, das am Ziel
        // verschwindet, ist keins.
        data-chrome="rail"
        className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex"
      >
        {NAV_SECTIONS.map((section) => {
          const current = section.id === activeSection;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={current ? "true" : undefined}
              className="group flex items-center gap-3"
            >
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300",
                  current ? "text-ink" : "text-faint group-hover:text-mute",
                )}
              >
                {t.nav[section.label]}
              </span>
              <span
                className={cn(
                  "block h-px transition-all duration-500",
                  current
                    ? "w-10 bg-accent"
                    : "w-4 bg-faint group-hover:w-7 group-hover:bg-mute",
                )}
              />
            </a>
          );
        })}
      </nav>

      <MobileRail active={activeSection} />
    </>
  );
}

/**
 * Dasselbe Register, unten, fuer schmale Schirme.
 *
 * Das Register am rechten Rand erscheint erst ab 1024 px. Darunter hatte
 * die Seite gar keine Navigation: elf Bildschirme Inhalt, und der
 * einzige Weg zurueck war Wischen. Auf einem Telefon gehoert so etwas an
 * den unteren Rand, weil dort der Daumen liegt.
 *
 * Gezeigt wird sie nicht immer:
 *
 *   - Im Hero nicht. Dort ist man gerade angekommen, es gibt noch nichts
 *     zu navigieren, und die Leiste wuerde den ersten Eindruck mit einer
 *     Bedienleiste zustellen.
 *   - Im Kontakt nicht. Der Abschnitt IST das Ziel der Leiste, er traegt
 *     seinen eigenen Weg nach oben, und er ist der einzige helle Teil
 *     der Seite: eine dunkle Leiste davor waere ein Fremdkoerper.
 *
 * Gemessen mit einem IntersectionObserver statt mit einem
 * Scroll-Listener - der Browser beantwortet genau diese Frage von sich
 * aus, und zwar ohne pro Frame Rechtecke zu messen.
 */
function MobileRail({ active }: { active: string }) {
  const t = useT();
  const [pastHero, setPastHero] = useState(false);
  const [atContact, setAtContact] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("start");
    const contact = document.getElementById("kontakt");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === hero) {
            // Nicht `isIntersecting`: der Hero ist fast einen ganzen
            // Bildschirm hoch, und die Leiste soll kommen, sobald man
            // ihn halb verlassen hat, nicht erst ganz.
            setPastHero(entry.intersectionRatio < 0.5);
          } else {
            setAtContact(entry.isIntersecting);
          }
        }
      },
      { threshold: [0, 0.5, 1] },
    );

    if (hero) io.observe(hero);
    if (contact) io.observe(contact);
    return () => io.disconnect();
  }, []);

  const show = pastHero && !atContact;

  return (
    <nav
      aria-label={t.nav.jump}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/92 backdrop-blur-sm transition-[transform,visibility] duration-300 wide:hidden",
        // `invisible` zusaetzlich zur Verschiebung: eine Leiste, die
        // unter dem Bildrand steht, aber im Tastaturfokus bleibt, ist
        // eine Falle - der Fokus springt auf etwas, das niemand sieht.
        show ? "visible translate-y-0" : "invisible translate-y-full",
      )}
      // Auf Geraeten mit Gestenbalken liegt die unterste Zeile sonst
      // unter dem Balken und ist nicht zu treffen.
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex">
        {NAV_SECTIONS.map((section) => {
          const current = section.id === active;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={current ? "true" : undefined}
              className={cn(
                "relative flex min-h-12 flex-1 items-center justify-center border-r border-rule-soft font-mono text-[10px] uppercase tracking-[0.14em] last:border-r-0",
                current ? "text-accent" : "text-mute",
              )}
            >
              {current && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px bg-accent"
                />
              )}
              {t.nav[section.label]}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Fadenkreuz-Reticle, das dem Zeiger traege folgt.
 *
 * Der native Cursor bleibt bewusst sichtbar - ihn zu verstecken macht eine
 * Seite schick und unbedienbar. Das Reticle liegt nur daneben und markiert,
 * wo die Last auf dem Tragwerk sitzt. Eckmarken statt Kreis - ein Fadenkreuz
 * ist ein Messwerkzeug, kein Aufkleber.
 */
export function Reticle() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Auf Touch-Geraeten gibt es keinen Zeiger, den man markieren koennte.
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { ...pos };
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);

  if (!enabled) return null;

  return (
    <motion.div
      ref={ref}
      aria-hidden
      data-chrome="scene"
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="pointer-events-none fixed left-0 top-0 z-30 size-10"
    >
      {/* vier Eckwinkel statt eines Kreises */}
      <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-accent/50" />
      <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-accent/50" />
      <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-accent/50" />
      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-accent/50" />
      <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 bg-accent" />
    </motion.div>
  );
}
