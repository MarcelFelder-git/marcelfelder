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
 *
 * Jeder Eintrag traegt seine Beschriftung mit. Auf dem Desktop bleibt
 * sie ungenutzt - dort laeuft eine Zeile aus Werten, durch Punkte
 * getrennt. Auf dem Telefon werden daraus die Zeilen eines Datenblatts,
 * und ein Wert ohne Feldnamen waere dort nur noch eine Behauptung. Eine
 * Liste fuer beides, damit die Angaben nicht auseinanderlaufen koennen.
 */
export const HERO_FACTS = [
  { label: "Rolle", value: "Frontend-Entwickler" },
  { label: "Stack", value: "React · Next.js · TypeScript" },
  { label: "Modell", value: "Vollzeit" },
  { label: "Ort", value: "Köln oder remote" },
  { label: "Start", value: "ab sofort" },
] as const;

/** Wird unter der Mailadresse gezeigt. Leere Felder fallen weg. */
export const CONTACT_FACTS = {
  /** z. B. "Frankfurt am Main, Umzug moeglich" */
  location: "Köln",
  availability: "Vollzeit, Köln oder remote, ab sofort",
} as const;

export const HERO_FACTS_EN = [
  { label: "Role", value: "Frontend developer" },
  { label: "Stack", value: "React · Next.js · TypeScript" },
  { label: "Terms", value: "Full-time" },
  { label: "Based in", value: "Cologne or remote" },
  { label: "Start", value: "available now" },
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
