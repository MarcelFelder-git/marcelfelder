"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Mail } from "lucide-react";
import { useContent } from "@/lib/content";
import { SplitHeading } from "@/components/motion/primitives";
import { SignalStrip } from "@/components/mobile/SignalStrip";
import { EASE_OUT } from "@/lib/motion";

/**
 * Hier wechselten drei Felder durch: Frontend-Entwicklung, Tontechnik,
 * Bauingenieurwesen, mit Zaehler "01_03". Ein Gutachter nannte die Zeile
 * "ohne klaren Job", ein anderer suchte genau an dieser Stelle Rolle,
 * Stack und Verfuegbarkeit und fand ein Bild. Beide hatten recht: die
 * Zeile war Dekor an dem Ort, an dem Fakten hingehoeren.
 *
 * Die drei Felder stehen weiter im Eyebrow darueber und im Text darunter.
 * Diese Zeile sagt jetzt nur noch, was ein Recruiter in drei Sekunden
 * wissen will. Inhalt in content/site.ts.
 *
 * ## Zwei Fassungen in einer Spalte
 *
 * Auf dem Telefon steht hier etwas anderes: der Name randlos und in
 * Versalien, darunter eine Signalleiste, die auf Beruehrung und
 * Scrollgeschwindigkeit reagiert, darunter ein Datenblatt statt einer
 * Zeile. Der Grund steht in SignalStrip - auf 390 px bleibt von der
 * 3D-Szene nichts uebrig, was den Stil tragen koennte.
 *
 * Umgeschaltet wird mit CSS, nicht mit JavaScript, und beide Fassungen
 * teilen sich dieselbe Ueberschrift. Beides ist Absicht:
 *
 *   - Der Hero ist das groesste Element der Seite und bestimmt den
 *     LCP-Wert. Haenge ich den Wechsel an einen Effekt, zeichnet der
 *     Browser erst die eine Fassung und tauscht sie nach der Hydration
 *     gegen die andere. Das verschiebt den LCP-Stempel nach hinten und
 *     erzeugt genau den Layoutsprung, den Core Web Vitals messen.
 *   - Eine zweite `h1` mit demselben Namen waere eine Dublette im
 *     Dokument. Die Ueberschrift steht deshalb einmal da und wechselt
 *     nur ihre Groesse; was sich wirklich unterscheidet - Eyebrow gegen
 *     Kopfzeile, Faktenzeile gegen Datenblatt - steht doppelt, aber das
 *     ist Fliesstext und keine Struktur.
 */
export function Hero() {
  const { PROFILE, PROJECTS, HERO_FACTS, CONTACT_EMAIL, t } = useContent();

  // Der Hero faehrt beim Scrollen langsamer weg als die Seite und blendet
  // aus - dadurch uebernimmt die 3D-Szene die Buehne, statt dass Text und
  // Modell gemeinsam nach oben rutschen.
  const ref = useRef<HTMLElement>(null);

  /**
   * Gemessen an der EIGENEN Hoehe, nicht am Dokument.
   *
   * Vorher stand hier `useScroll()` ohne Ziel, also der Fortschritt der
   * ganzen Seite. Das Ausblenden lief damit ueber 10 % der Gesamtlaenge -
   * bei elf Bildschirmen sind das gut anderthalb. Der Hero hing also noch
   * halb im Bild, waehrend das Manifest darunter schon anfing: zwei
   * Textbloecke gleichzeitig, ohne Kante dazwischen. Und die Zahl driftete
   * bei jeder Aenderung der Seitenlaenge mit.
   *
   * Jetzt laeuft der Fortschritt von "Hero steht oben" bis "Hero ist
   * oben raus". Der Hero ist damit weg, bevor das Manifest da ist -
   * genau das ist der saubere Schnitt.
   */
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const opacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  return (
    <section
      ref={ref}
      id="start"
      data-hero
      className="relative flex min-h-[100svh] flex-col justify-center px-6 py-14 sm:px-10 lg:px-16 wide:py-24"
    >
      <motion.div style={{ y, opacity }} className="relative max-w-4xl">
        {/* Scrim: die Szene liegt direkt hinter der Type, ohne Abdunklung
            waere der Text auf hellen Stellen des Modells unlesbar. Ein
            gerichteter Verlauf statt eines Radials - er deckt die Textspalte
            zuverlaessig ab und laeuft nach rechts aus, wo das Modell frei
            stehen soll. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-24 -inset-y-28 -z-10 bg-[linear-gradient(102deg,rgba(var(--ground-rgb),0.97)_0%,rgba(var(--ground-rgb),0.94)_42%,rgba(var(--ground-rgb),0.55)_72%,transparent_100%)]"
        />

        {/* --- Kopfzeile, nur schmal --------------------------------- */}
        {/* Statt des Eyebrows: Kuerzel, Jahr, Ort als Zeile mit
            Haarlinie, wie der Kopf eines Zeichnungsblatts. Der Eyebrow
            selbst waere hier zwei Zeilen lang und wuerde dem Namen die
            Luft nehmen, die er randlos braucht. */}
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] wide:hidden">
          <span
            className="size-1.5 shrink-0 rounded-full bg-accent"
            style={{ animation: "blink 2.4s ease-in-out infinite" }}
          />
          <span className="shrink-0 text-accent">
            {t.meta.ogCity} · {new Date().getFullYear()}
          </span>
          <span aria-hidden className="h-px flex-1 bg-rule" />
          <span className="shrink-0 text-faint">
            {String(PROJECTS.length).padStart(2, "0")} {t.showcase.label}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent wide:flex"
        >
          <span
            className="size-1.5 rounded-full bg-accent"
            style={{ animation: "blink 2.4s ease-in-out infinite" }}
          />
          {/* Hier stand "Rev. 03" davor: die interne Nummer des
              Entwurfs, die aus dem Arbeitsprozess in den sichtbaren Text
              gerutscht war. Fuer Besucher ohne Bedeutung, also weg. */}
          {t.hero.eyebrow}
        </motion.div>

        {/* --- Der Name --------------------------------------------- */}
        {/* Schmal: Versalien, 17,5 vw, beide Woerter bis fast an die
            Raender. Die Designregel der Seite haelt flaechige Farbe und
            randlose Type auf dem Desktop zurueck; auf einem Geraet, das
            man dreissig Zentimeter vor dem Gesicht haelt, ist genau das
            die richtige Antwort auf das Format. Ab 901 px gilt wieder
            die gemischte Schreibung in der alten Staffelung. */}
        <SplitHeading
          as="h1"
          text={PROFILE.claim}
          // Steht beim Laden immer im Bild und darf deshalb nicht auf
          // einen Sichtbereichs-Ausloeser warten. Siehe `immediate`.
          immediate
          delay={0.05}
          highlight={[...t.hero.highlight]}
          className="chromatic mt-5 text-balance text-[min(21.5vw,116px)] font-semibold uppercase leading-[0.84] tracking-[-0.05em] wide:mt-7 wide:text-[clamp(3rem,min(10.5vw,13vh),9.5rem)] wide:normal-case wide:leading-[0.95] wide:tracking-[-0.03em]"
        />

        {/* --- Signalleiste, nur schmal ------------------------------ */}
        <div className="-mx-6 mt-5 border-y border-rule-soft bg-surface/40 sm:-mx-10 wide:hidden">
          <SignalStrip className="block h-[78px] w-full touch-none" />
          <p className="meta -mt-2 px-6 pb-2.5 sm:px-10">{t.hero.strip}</p>
        </div>

        {/* --- Datenblatt, nur schmal -------------------------------- */}
        {/* Dieselben Angaben wie in der Zeile darunter, nur mit
            Feldnamen und Punktlinie. Eine Zeile aus fuenf durch Punkte
            getrennten Werten ist auf 390 px drei Zeilen Fliesstext, in
            denen nichts mehr eine Ueberschrift hat. */}
        <dl className="mt-5 flex flex-col gap-1.5 font-mono text-[12px] wide:hidden">
          {HERO_FACTS.map((fact) => (
            <div key={fact.label} className="flex items-baseline gap-2">
              <dt className="shrink-0 uppercase tracking-[0.16em] text-faint">
                {fact.label}
              </dt>
              <span
                aria-hidden
                className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-rule"
              />
              <dd className="shrink-0 text-right text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-8 hidden flex-wrap items-baseline gap-x-3 gap-y-1.5 font-mono text-[13px] wide:flex"
        >
          <span className="text-faint">$</span>
          {HERO_FACTS.map((fact, i) => (
            <span key={fact.label} className="flex items-baseline gap-x-3">
              {i > 0 && <span className="text-faint">·</span>}
              <span className={i === 0 ? "text-ink" : "text-mute"}>
                {fact.value}
              </span>
            </span>
          ))}
        </motion.div>

        <motion.p
          // Kein Einblenden, nur eine kleine Bewegung.
          //
          // Dieser Absatz war das groesste sichtbare Element der Seite,
          // und ein Element mit Deckkraft 0 gilt als nicht gezeichnet:
          // der Browser hat LCP erst gestempelt, als die Animation
          // durch war. Mit 1,05 s Verzoegerung plus 0,7 s Dauer hinter
          // einem Ladebildschirm, der auf three.js wartete, waren das
          // gemessene 3,7 Sekunden. Eine Verschiebung kostet nichts,
          // weil gezeichnet trotzdem sofort wird.
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
          className="mt-5 max-w-xl text-pretty text-[14.5px] leading-relaxed text-mute wide:mt-8 wide:text-lg"
        >
          {PROFILE.summary}
        </motion.p>

        {/* Direkter Weg zu den Projekten - wer eine Stelle zu besetzen
            hat, soll nicht erst durch drei Kapitel scrollen muessen. */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: EASE_OUT }}
          className="mt-7 flex flex-wrap items-center gap-2.5 wide:mt-9 wide:gap-3"
        >
          {/* Schmal nimmt der Knopf die ganze Breite und traegt
              flaechiges Cyan - auf einem Telefon ist das kein Bruch mit
              der Zurueckhaltung der Seite, sondern das einzige Ziel, das
              man mit dem Daumen trifft, ohne hinzusehen. */}
          <a
            href="#projects"
            className="group flex min-h-13 flex-1 items-center justify-center gap-2 bg-accent px-5 py-3 text-[15px] font-medium text-paper transition-transform hover:-translate-y-px wide:min-h-11 wide:flex-none wide:text-sm"
          >
            {t.hero.cta}
            <ArrowDown
              className="size-4 transition-transform group-hover:translate-y-0.5"
              strokeWidth={2}
            />
          </a>

          {/* Nur auf schmalen Schirmen.
              Auf dem Desktop steht der Kontakt eine Scrollbewegung und ein
              Register weit weg, und das Seitenregister zeigt ihn die
              ganze Zeit an. Auf einem Telefon gibt es kein Register, und
              wer jemanden einstellen will, soll nicht erst an acht
              Projekten vorbei, um eine Adresse zu finden. */}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label={t.hero.mail}
            className="flex min-h-13 items-center justify-center gap-2 border border-rule bg-paper/60 px-5 text-[15px] text-ink wide:hidden"
          >
            <Mail className="size-4" strokeWidth={1.75} />
            <span className="sr-only">{t.hero.mail}</span>
          </a>
        </motion.div>
      </motion.div>

      {/* --- Fusszeile des Heros ------------------------------------ */}
      {/* Nur auf breiten Schirmen.
          Sie klebt am unteren Rand des Heros, und der ist auf einem
          Telefon mit Datenblatt und Signalleiste voll: die Zeile lag
          quer ueber dem Knopf. Ihr Inhalt ist ohnehin eine Randnotiz
          zur Szene, der Pfeil am Hauptknopf sagt dasselbe. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="absolute inset-x-6 bottom-8 hidden items-end justify-between sm:inset-x-10 lg:inset-x-16 wide:flex"
      >
        <div className="flex items-center gap-3">
          <ArrowDown
            className="size-4 animate-bounce text-accent"
            strokeWidth={2}
          />
          <span className="meta">{t.hero.footLeft}</span>
        </div>

        <span className="meta hidden text-right sm:block">
          {t.hero.footRight[0]}
          <br />
          {t.hero.footRight[1]}
        </span>
      </motion.div>
    </section>
  );
}
