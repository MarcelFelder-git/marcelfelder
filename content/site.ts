/**
 * Zentrale Stelle fuer alles, was im Text mehrfach auftaucht.
 *
 * Alle Felder, die leer bleiben duerfen, werden auch nicht angezeigt.
 * Das ist Absicht: auf einer Seite, mit der man sich bewirbt, ist eine
 * fehlende Zeile besser als eine Zeile, in der "eintragen" steht, und ein
 * fehlender Knopf besser als einer, der ins Leere fuehrt.
 */

/**
 * ACHTUNG: Diese Adresse muss existieren und Post empfangen, bevor die
 * Seite live geht. Sie ist der einzige Rueckkanal auf der ganzen Seite.
 */
export const CONTACT_EMAIL = "marcel.felder.bln@gmail.com";

/*
 * Hier lag frueher der Lebenslauf zum Herunterladen. Er ist raus: die
 * Unterlagen werden pro Stelle zugeschnitten, und eine allgemeine PDF,
 * die unbemerkt veraltet, ist schlechter als gar keine. Wer ihn will,
 * schreibt eine Mail.
 */

/**
 * Die nuechterne Zeile unter der Headline.
 *
 * Rolle, Stack, Standort, Verfuegbarkeit - ohne Bild und ohne Satz. Der
 * Recruiter im Gutachten hat genau das gesucht und in der Headline nicht
 * gefunden: "Was kann die Person, und kann ich sie ueberhaupt
 * einstellen?" Beides steht jetzt in einer Zeile, bevor der Text anfaengt.
 */
export const HERO_FACTS = [
  "Frontend-Entwickler",
  "React · Next.js · TypeScript",
  "Vollzeit",
  "Köln oder remote",
  "ab sofort",
] as const;

/** Wird unter der Mailadresse gezeigt. Leere Felder fallen weg. */
export const CONTACT_FACTS = {
  /** z. B. "Frankfurt am Main, Umzug moeglich" */
  location: "Köln",
  availability: "Vollzeit, Köln oder remote, ab sofort",
} as const;

export const HERO_FACTS_EN = [
  "Frontend developer",
  "React · Next.js · TypeScript",
  "Full-time",
  "Cologne or remote",
  "available now",
] as const;

export const CONTACT_FACTS_EN = {
  location: "Cologne",
  availability: "Full-time, Cologne or remote, available now",
} as const;

/** Eintraege ohne `href` werden nicht gerendert. */
export const SOCIALS = [
  { label: "GitHub", href: "https://github.com/MarcelFelder-git" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/marcel-felder-036481384/",
  },
] as const;
