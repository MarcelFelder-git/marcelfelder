import { Hero } from "@/components/sections/Hero";
import { Showcase } from "@/components/sections/Showcase";
import { Foundation } from "@/components/sections/Foundation";
import { Outro } from "@/components/sections/Closing";

/**
 * Server Component.
 *
 * Reihenfolge ist die eigentliche Aussage: Projekte kommen VOR dem
 * Fundament mit seinen drei Disziplinen. Wer eine Entwicklerstelle zu
 * besetzen hat, will erst sehen, was gebaut wurde, und dann warum es
 * anders gebaut wurde als bei anderen.
 *
 * Zwei der drei Abschnitte entscheiden selbst, in welcher Form sie
 * erscheinen: auf einem Telefon zeigt `Showcase` eine Liste statt der
 * Fahrt durch den Korridor, und `Foundation` einen Abschnitt mit
 * Klappleisten statt vier eigener Abschnitte. Das ist kein kleineres
 * Layout, sondern ein anderes - siehe die Kopfkommentare dort.
 */
export default function Home() {
  return (
    <main id="top">
      <Hero />
      <Showcase />
      <Foundation />

      {/* Die Werkstatt (Agent + Traeger-Solver) gibt es nicht mehr.
          Sie lag eine Weile ausgehaengt im Repo, "fuer den Fall". Der
          Fall kam nicht, dafuer zeigte die Befehlspalette weiter einen
          Sprung dorthin. Toter Code ist kein Vorrat, sondern ein Anlass
          fuer genau solche Fehler. Letzter Stand im Verlauf:
          git show e9f8a0c:components/sections/Workshop.tsx */}
      {/* Der Werdegang steht im Fundament, nicht hier.
          Als eigener Abschnitt am Ende war er eine hohe Zeitleiste
          zwischen der Fahrt und dem Kontakt, und er hat den Schluss von
          einer Seite mit einem klaren Ziel in eine mit zwei verwandelt.
          Jetzt endet die Seite dort, wo sie enden soll. */}
      <Outro />
    </main>
  );
}
