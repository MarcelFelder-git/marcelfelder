"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SplitHeading } from "@/components/motion/primitives";
import { useContent } from "@/lib/content";
import { EASE_OUT } from "@/lib/motion";

/**
 * Abbinder. Die Mailadresse ist das groesste Element der Seite - wer bis
 * hierher gescrollt hat, soll nicht nach einem Kontaktformular suchen.
 */
export function Outro() {
  const { CHAPTERS, CONTACT_EMAIL, CONTACT_FACTS, SOCIALS, t } =
    useContent();
  return (
    <footer
      id="kontakt"
      data-tone="light"
      className="relative px-6 pb-16 pt-[12vh] sm:px-10 lg:px-16 wide:pt-[24vh]"
      aria-labelledby="outro-heading"
    >
      {/* Verlauf statt Kante.
          Solange der Werdegang darueber stand, hat der seinen Uebergang
          ins Helle mitgebracht. Faellt er weg, weil er noch nicht
          ausgefuellt ist, stiess der Kontakt mit einer harten Linie an
          den dunklen Abschnitt darueber. Der Verlauf gehoert deshalb
          hierher, wo er in jedem Fall greift. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent,rgba(var(--ground-rgb),1)_16vh)]"
      />

      <div className="flex items-baseline gap-4 border-t border-rule pt-5">
        <p className="meta-accent shrink-0">{t.closing.threshold}</p>
        <span aria-hidden className="h-px flex-1 bg-rule-soft" />
      </div>

      <SplitHeading
        as="h2"
        id="outro-heading"
        text={t.closing.heading}
        className="chromatic mt-8 max-w-3xl text-balance text-[clamp(2rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.03em] wide:mt-10"
        highlight={[...t.closing.highlight]}
      />

      <Reveal delay={0.1}>
        {/* Schmal: die Adresse als Flaeche, randlos ueber die ganze
            Breite, schwarz auf dem hellen Grund dieses Abschnitts.
            Als unterstrichene Zeile war sie auf dem Telefon ein Link
            unter vielen; sie ist aber das Ziel der ganzen Seite. Die
            Paarung ist Tinte auf Papier des hellen Satzes, also 8,8:1 -
            flaechiges Cyan waere hier bei 4,47 und damit unter der
            AA-Schwelle fuer Fliesstextgroesse. */}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="-mx-6 mt-7 flex items-center justify-between gap-3 bg-ink px-6 py-5 text-paper sm:-mx-10 wide:hidden"
        >
          <span className="font-mono text-[clamp(1.05rem,4.6vw,1.5rem)]">
            {CONTACT_EMAIL}
          </span>
          <ArrowUpRight className="size-6 shrink-0" strokeWidth={1.75} />
        </a>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="group mt-10 hidden items-center gap-4 border-b border-rule pb-3 transition-colors hover:border-accent wide:inline-flex"
        >
          <span className="font-mono text-[clamp(1.05rem,5vw,1.75rem)] text-ink transition-colors group-hover:text-accent">
            {CONTACT_EMAIL}
          </span>
          <motion.span
            className="text-accent"
            initial={{ x: 0, y: 0 }}
            whileHover={{ x: 3, y: -3 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <ArrowUpRight className="size-6" strokeWidth={1.75} />
          </motion.span>
        </a>
        {/* Statt eines Knopfes, der eine allgemeine PDF herunterlaedt:
            die Unterlagen werden pro Stelle zugeschnitten, also fuehrt
            der Weg ueber dieselbe Mailadresse darueber. */}
        <p className="mt-3 text-[15px] text-mute">{t.closing.cvOnRequest}</p>
      </Reveal>

      {/* Fakten, die ein Recruiter als erstes sucht. Was nicht gesetzt
          ist, steht auch nicht da. */}
      {(CONTACT_FACTS.location || CONTACT_FACTS.availability) && (
        <Reveal delay={0.14}>
          <dl className="mt-8 flex flex-col gap-x-12 gap-y-2 sm:flex-row wide:mt-10">
            {CONTACT_FACTS.location && (
              <div className="flex items-baseline gap-3">
                <dt className="meta">{t.closing.location}</dt>
                <dd className="text-[15px] text-mute">
                  {CONTACT_FACTS.location}
                </dd>
              </div>
            )}
            {CONTACT_FACTS.availability && (
              <div className="flex items-baseline gap-3">
                <dt className="meta">{t.closing.available}</dt>
                <dd className="text-[15px] text-mute">
                  {CONTACT_FACTS.availability}
                </dd>
              </div>
            )}
          </dl>
        </Reveal>
      )}

      {/* Kurzfassung der drei Disziplinen.
          Der helle Abschnitt war vorher fast leer, und eine grosse
          leere Flaeche wirkt nicht ruhig, sondern unfertig. Hier steht
          in drei Spalten, was oben ueber drei Kapitel verteilt war. Wer
          bis hierher gescrollt ist, hat es gelesen; wer direkt hierher
          gesprungen ist, bekommt es in fuenf Sekunden. Die Inhalte
          kommen aus denselben Kapiteldaten, es gibt also keine zweite
          Wahrheit, die veralten koennte.
          Nur auf breiten Schirmen: auf schmalen stehen dieselben
          Disziplinen eine Bildschirmhoehe weiter oben als Klappleisten,
          mit mehr Inhalt als hier. Zwei Mal dasselbe untereinander ist
          keine Zusammenfassung mehr, sondern eine Dublette. */}
      <Reveal delay={0.17}>
        <dl className="mt-16 hidden gap-px border border-rule bg-rule wide:grid wide:grid-cols-3">
          {[...CHAPTERS]
            .sort((a, b) => a.index.localeCompare(b.index))
            .map((chapter) => (
              <div key={chapter.id} className="bg-paper p-6">
                <dt className="text-sm font-medium text-ink">
                  {chapter.caption}
                </dt>
                <dd className="mt-3 flex flex-wrap gap-1.5">
                  {chapter.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="border border-rule-soft px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute"
                    >
                      {skill}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
        </dl>
      </Reveal>

      {/* Profile als richtige Schaltflaechen statt als Kleingedrucktes
          in der Fusszeile. Wer sich das Portfolio ansieht, will danach
          in den Quellcode, und das soll ein Ziel sein, kein Suchspiel.
          Eintraege ohne Adresse fallen weg: ein Knopf, der auf "#"
          zeigt, ist schlechter als kein Knopf. */}
      <Reveal delay={0.2}>
        <div className="mt-10 flex flex-wrap gap-3 wide:mt-12">
          {SOCIALS.filter((s) => s.href).map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer noopener"
              className="invert-hover flex min-h-11 flex-1 items-center justify-center gap-2 border border-rule px-5 py-3 text-sm text-ink wide:flex-none wide:justify-start"
            >
              {s.label}
              <ArrowUpRight className="size-4" strokeWidth={1.75} />
            </a>
          ))}
        </div>
      </Reveal>

      <div className="mt-14 flex flex-col gap-4 border-t border-rule/70 pt-6 sm:flex-row sm:items-center sm:justify-between wide:mt-20 wide:pt-8">
        <span className="meta">
          © {new Date().getFullYear()} Marcel Felder. {t.closing.footer}
        </span>
        <a href="#top" className="meta transition-colors hover:text-accent">
          {t.closing.top}
        </a>
      </div>
    </footer>
  );
}
