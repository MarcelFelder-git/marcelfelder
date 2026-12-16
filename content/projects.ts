/**
 * Echte Projekte, Inhalte aus den jeweiligen Repositories übernommen
 * (README, package.json, Deployment-URL). Nichts hier ist erfunden — wo eine
 * Angabe fehlt, fehlt sie auch im Repo.
 *
 * Reihenfolge ist Absicht: Fullstack und Cloud zuerst, Spielereien zuletzt.
 * Ein Recruiter, der nach einem Entwickler sucht, liest die ersten zwei
 * Karten und sonst nichts.
 */

export interface ProjectMedia {
  /** Standbild, immer vorhanden — trägt die Karte auch ohne Video. */
  image: string;
  /**
   * Weitere Ansichten desselben Projekts. Im Tunnel wechselt die Tafel
   * zwischen ihnen durch — aber nur die eine, an der man gerade steht.
   *
   * Bewusst optional: ein Projekt mit einem einzigen guten Screenshot
   * bleibt stehen, statt zwischen einem starken und zwei schwachen Bildern
   * zu wechseln. Reihenfolge ist die Reihenfolge im Wechsel; `image` ist
   * immer das erste Bild und muss hier nicht wiederholt werden.
   */
  stills?: string[];
  /**
   * Bestimmt die Darstellung: "landscape" füllt den Rahmen randlos,
   * "portrait" wird eingepasst und zentriert. Ein Handy-Screenshot
   * randlos zu beschneiden zeigt nur einen Streifen aus der Mitte.
   */
  orientation: "landscape" | "portrait";
  /** Kurzer, stummer Loop. Startet erst bei Hover/Fokus, nie automatisch. */
  video?: { mp4: string; webm: string };
  alt: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  /** Ein Satz, der das Produkt erklärt — nicht die Technik. */
  tagline: string;
  body: string;
  /** Der eine technisch interessante Punkt, der über "hab ich gebaut" hinausgeht. */
  detail: string;
  stack: string[];
  scope: string;
  year: string;
  /**
   * Beide Felder sind optional, weil nicht jedes Projekt beides hat.
   * Zesamme ist ein Geschenk an die Familie: das Repo bleibt privat und die
   * Welt hinter dem Fahrkarten-Login. Statt eines toten Knopfes steht dann
   * `linksNote` da und sagt, warum.
   */
  links: { live?: string; repo?: string };
  /** Ein Satz, wenn Live oder Quellcode fehlen. Steht an der Stelle der Knöpfe. */
  linksNote?: string;
  media: ProjectMedia;
  /** Marcel legt das in seinen READMEs selbst offen — hier konsistent dazu. */
  aiAssisted?: boolean;
}

export const PROJECTS: Project[] = [
  {
    id: "solarsurge",
    index: "01",
    title: "SolarSurge",
    tagline:
      "Kühlt die Wohnung vor, solange die Sonne liefert. Nicht abends, wenn der Strom am teuersten ist.",
    body: "Dashboard und Mobile-App für eine Klimasteuerung, die den Solarüberschuss nutzt. Gibt es tagsüber Überschuss und wird es später heiß, kühlt die Wohnung schon am Mittag mit eigenem Strom vor. Der Abend bleibt angenehm, ohne teuren Netzstrom zur Spitzenlastzeit.",
    detail:
      "Der geteilte Reading-Typ aus packages/db läuft über import type bis in die Mobile-App durch. Ändert sich das Schema, meckert der Compiler und nicht der Browser.",
    stack: [
      "TypeScript",
      "Next.js App Router",
      "Expo / React Native",
      "Python (AWS Lambda)",
      "PostgreSQL / Prisma",
      "AWS CDK",
      "pnpm Monorepo",
      "GitHub Actions",
    ],
    scope: "Fullstack · Cloud · Mobile",
    year: "2026",
    links: {
      live: "https://solarsurge-web.vercel.app",
      repo: "https://github.com/MarcelFelder-git/solarsurge",
    },
    media: {
      image: "/projects/solarsurge-01.jpg",
      stills: ["/projects/solarsurge-02.jpg"],
      orientation: "landscape",
      alt: "SolarSurge-Dashboard mit Live-Metriken, Regelbedingungen und Verlaufsdiagramm",
    },
    aiAssisted: true,
  },
  {
    id: "solidarity",
    index: "02",
    title: "Solidarity",
    tagline:
      "Ein Geschichtsspiel für den Unterricht: Berlin 1933 bis 1938, Woche für Woche entscheiden, ob man wegsieht oder hilft.",
    body: "Entstanden am Küchentisch mit meiner Partnerin, die Gesellschaftslehre unterrichtet, und von Anfang an gegen ihr Feedback aus dem Klassenraum gebaut. Eine Klasse führt eine kleine Widerstandsgruppe durch Berlin: Zeitung der Woche, historische Quelle, eine Begegnung mit Entscheidung, Aufträge auf der Stadtkarte, dann die Nacht, in der die Aufträge ausgespielt werden. Punkte gibt es nicht für den Sieg über den Faschismus, sondern für Solidarität: wie vielen Menschen die Gruppe beigestanden hat. Kein Konto, kein Server, kein Tracking, läuft auf den Schul-iPads.",
    detail:
      "Jeder Text existiert zweimal, in leichter Sprache und ausführlich mit Originalzitaten. Damit wird Sprache zu Daten: Tests prüfen Satzlänge, verbotene Zeichen und vergessene Platzhalter. Die Balance ist simuliert statt geschätzt. Eine mutige Spielweise schaffte Kapitel 1 anfangs nur in 45 Prozent der Durchläufe, nach dem Nachjustieren in 93 Prozent, und ein Test wacht über die Zahl.",
    stack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS 4",
      "Zustand (persist)",
      "Web Audio API",
      "Piper TTS (Vorlesen)",
      "Vitest",
      "Playwright / WebKit",
    ],
    scope: "Serious Game · Unterricht · iPad",
    year: "2026",
    links: {
      live: "https://solidarity-game.vercel.app",
      repo: "https://github.com/MarcelFelder-git/solidarity",
    },
    media: {
      image: "/projects/solidarity-01.jpg",
      stills: [
        "/projects/solidarity-02.jpg",
        "/projects/solidarity-03.jpg",
        "/projects/solidarity-04.jpg",
      ],
      orientation: "landscape",
      alt: "Solidarity: Stadtkarte von Berlin mit geplanten Aufträgen und den Karten der Gefährten",
    },
    aiAssisted: true,
  },
  {
    id: "switchforge",
    index: "03",
    title: "SwitchForge",
    tagline:
      "Eine Tastatur, die man in 3D zusammenstellt und hört, bevor man sie kauft.",
    body: "Shop mit genau einem Produkt: einer Tastatur, die man selbst konfiguriert. Layout, Gehäusefarbe, Keycaps, Switches, Beleuchtung, Gravur. Tippt man auf der eigenen Tastatur, drückt das 3D-Modell dieselben Tasten und spielt den Klang der gewählten Switches, im Browser synthetisiert. Der Warenkorb geht an Stripe Checkout, ein Webhook macht aus der bezahlten Sitzung eine Bestellung mit Statusseite und Mini-Admin.",
    detail:
      "Der Preis wird auf Client und Server aus derselben pricing.ts gerechnet, der Client schickt nur Options-IDs. Der Stripe-Webhook ist idempotent: die Event-ID wird vor der Verarbeitung gespeichert und bei einem Fehler wieder entfernt. Sonst werden aus einem Retry drei Bestellungen.",
    stack: [
      "SvelteKit 2 / Svelte 5",
      "TypeScript",
      "Threlte / Three.js",
      "Web Audio API",
      "Stripe Checkout + Webhooks",
      "Neon Postgres / Drizzle",
      "Resend",
    ],
    scope: "Fullstack · 3D · Payments",
    year: "2026",
    links: {
      live: "https://switchforge.vercel.app",
      repo: "https://github.com/MarcelFelder-git/switchforge",
    },
    media: {
      image: "/projects/switchforge-01.jpg",
      stills: [
        "/projects/switchforge-02.jpg",
        "/projects/switchforge-03.jpg",
        "/projects/switchforge-04.jpg",
      ],
      orientation: "landscape",
      alt: "SwitchForge: 3D-Konfigurator einer mechanischen Tastatur mit Live-Preis",
    },
    aiAssisted: true,
  },
  {
    id: "hero-squad",
    index: "04",
    title: "Hero Squad",
    tagline:
      "Escape-Room für den Englischunterricht: Papier, QR-Code, iPad und ein Beamer im Flur.",
    body: "Gebaut für den Tag der offenen Tür, Englisch Klasse 6, ein bis drei Kinder an einem Gerät, etwa 25 Minuten. Die Gruppe liest die Geschichte auf einem gedruckten Arbeitsblatt, kreuzt an und malt die Lösung in ein Raster, bis daraus ein QR-Code wird. Der Scan öffnet das Spiel auf dem iPad: acht Level Wortschatz und Simple Past, nach jedem Level bringt eine Rakete ein Ausrüstungsteil. Jedes fertige Team erscheint live auf dem Beamer in der Hall of Heroes.",
    detail:
      "Das QR-Raster auf dem Arbeitsblatt erzeugt ein Skript und prüft sich dabei selbst: richtig ausgemalt lesbar, leer nicht lesbar, mit einem Fehler dank Fehlerkorrektur noch lesbar. Die Radio-Aufgabe ist mit Absicht stumm, weil fünfzehn iPads in einem Raum sonst durcheinander reden.",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Supabase (Realtime)",
      "qrcode / jsQR",
      "Web Audio API",
      "Web Speech API",
    ],
    scope: "Edtech · Escape Room · Klassenraum",
    year: "2026",
    links: {
      live: "https://hero-squad-escape.vercel.app",
      repo: "https://github.com/MarcelFelder-git/hero-squad-escape",
    },
    media: {
      image: "/projects/herosquad-01.jpg",
      stills: [
        "/projects/herosquad-02.jpg",
        "/projects/herosquad-03.jpg",
        "/projects/herosquad-04.jpg",
      ],
      orientation: "landscape",
      alt: "Hero Squad: Startbildschirm des Escape-Room-Spiels für den Englischunterricht",
    },
  },
  {
    id: "zesamme",
    index: "05",
    title: "Zesamme",
    tagline:
      "Eine 3D-Familienwelt zwischen Köln und Velten. Einloggen per QR-Fahrkarte, ganz ohne Passwort.",
    body: "Weihnachtsgeschenk für die Familie: eine gemeinsame Welt im Browser, die auf dem iPad genauso läuft wie am Rechner. Ein Dampfzug verbindet zwei Orte, dazwischen liegen ein Tal mit versteckten Orten, eine Plaza und Minispiele an Stationen, dazu Arena-Spiele für bis zu acht Leute gleichzeitig. Jede Person bekommt eine gedruckte Fahrkarte mit QR-Code, die Figuren sind aus echten Fotos entstanden.",
    detail:
      "Wie oft eine Figur ihre Position schickt, hängt an der Zahl der Leute im Raum. Jede Position kostet bei Supabase eine gesendete und n zugestellte Nachrichten, laufen alle gleichzeitig also n² pro Runde. Das Sendeintervall rechnet genau damit und bleibt unter dem Budget: zu zweit zehnmal pro Sekunde, zu acht knapp einmal.",
    stack: [
      "Next.js",
      "TypeScript",
      "React Three Fiber / three.js",
      "Rapier (Physik)",
      "Supabase (Auth, Realtime, Storage)",
      "Zustand",
      "Zod",
      "Playwright",
    ],
    scope: "3D · Realtime · Mobil",
    year: "2026",
    links: {},
    linksNote:
      "Geschenk an die Familie: das Repo bleibt privat, die Welt hinter dem Fahrkarten-Login. Eine ausführliche Projektseite kommt im Januar.",
    media: {
      image: "/projects/zesamme-01.jpg",
      stills: [
        "/projects/zesamme-02.jpg",
        "/projects/zesamme-03.jpg",
        "/projects/zesamme-04.jpg",
      ],
      orientation: "landscape",
      alt: "Zesamme: der Veltener Dorfplatz am Abend, Weihnachtsbaum und Lichterketten im Schnee",
    },
  },
  {
    id: "aurora",
    index: "06",
    title: "Aurora",
    tagline:
      "Zyklus-Tracking für zwei: eine Person trackt, eine Person unterstützt.",
    body: "Eine PWA für Endometriose-Schmerzmanagement und entzündungshemmende Ernährung. Kein Kinderwunsch-Kalender. Zwei Ansichten, live synchronisiert: eine zum Erfassen von Symptomen, eine für den Partner. Die zeigt, was gerade los ist und was bisher geholfen hat.",
    detail:
      "Row Level Security ist die echte Sicherheitsgrenze, nicht das Frontend: jede Tabelle ist über couple_id abgegrenzt und wird per SECURITY DEFINER gegen das eigene Profil geprüft.",
    stack: [
      "TypeScript",
      "Next.js 14",
      "Supabase (RLS, Realtime)",
      "Tailwind CSS",
      "Service Worker / PWA",
      "Web Push (VAPID)",
    ],
    scope: "Fullstack · Realtime · PWA",
    year: "2026",
    links: {
      live: "https://aurora-app-pied.vercel.app",
      repo: "https://github.com/MarcelFelder-git/aurora-app",
    },
    media: {
      image: "/projects/aurora-01.jpg",
      stills: [
        "/projects/aurora-02.jpg",
        "/projects/aurora-03.jpg",
        "/projects/aurora-04.jpg",
      ],
      orientation: "portrait",
      alt: "Aurora-App: Zyklusübersicht mit Symptomerfassung",
    },
    aiAssisted: true,
  },
  {
    id: "latent",
    index: "07",
    title: "Latent",
    tagline:
      "Eine Dunkelkammer im Browser: Foto rein, Emulsion wählen, entwickeln zusehen.",
    body: "Filmemulation, die vollständig auf der GPU läuft: Kennlinien pro Farbschicht, wellenlängenabhängige Halation, Korn, das auf die Belichtung reagiert, Scannerprofile. Nichts wird hochgeladen, es gibt kein Backend. Die App ist installierbar und läuft offline, weil es nichts gibt, wovon man abgeschnitten werden könnte.",
    detail:
      "Auf die Reihenfolge der fünf GPU-Pässe kommt es an. Das gestreute Licht wird auf die Belichtung addiert und läuft erst danach durch die Kennlinie, so wie Licht in Wirklichkeit vor der Entwicklung in der Emulsion streut. Legt man es stattdessen auf das fertige Bild, sieht man sofort, dass es ein Filter ist.",
    stack: [
      "TypeScript",
      "WebGL2 / GLSL",
      "React",
      "Vite",
      "Web Worker / OffscreenCanvas",
      "transformers.js (CLIP)",
      "Service Worker / PWA",
    ],
    scope: "Frontend · GPU · Farbwissenschaft",
    year: "2026",
    links: {
      live: "https://latent-mu-nine.vercel.app",
      repo: "https://github.com/MarcelFelder-git/Latent",
    },
    media: {
      image: "/projects/latent-01.jpg",
      stills: ["/projects/latent-02.jpg", "/projects/latent-03.jpg"],
      orientation: "landscape",
      alt: "Latent: entwickeltes Foto mit Kennlinie, Histogramm und Filmauswahl",
    },
    aiAssisted: true,
  },

  {
    id: "aufmischen",
    index: "08",
    title: "AUFMISCHEN",
    tagline:
      "Portfolio-Engine für eine Musikproduzentin, Inhalte lassen sich ohne Programmierkenntnisse pflegen.",
    body: "Portfolio-Website für eine Musikproduzentin aus dem Bekanntenkreis. Headless-Architektur: Musik, Audioreferenzen, Tourdaten und Biografie liegen in einem CMS, das Frontend liefert sie schnell aus.",
    detail:
      "Sanity als Headless CMS trennt Redaktion und Darstellung: Tourdaten lassen sich ändern, ohne dass ein Deploy nötig ist.",
    stack: [
      "Next.js",
      "Sanity CMS",
      "Framer Motion",
      "React Hook Form + Zod",
      "CSS Modules",
      "Vercel",
    ],
    scope: "Eigenes Projekt · Headless CMS",
    year: "2026",
    links: {
      live: "https://next-aufmischen-portfolio-v03.vercel.app",
      repo: "https://github.com/MarcelFelder-git/next-aufmischen_portfolio_v02",
    },
    media: {
      image: "/projects/aufmischen-01.jpg",
      stills: [
        "/projects/aufmischen-02.jpg",
        "/projects/aufmischen-03.jpg",
        "/projects/aufmischen-04.jpg",
        "/projects/aufmischen-05.jpg",
      ],
      orientation: "landscape",
      alt: "AUFMISCHEN Artist-Portfolio, Startansicht",
    },
  },
];

/* ================================================================== */
/* Englisch                                                            */
/* ================================================================== */

/**
 * Nur die Texte, nicht die Daten.
 *
 * Links, Bilder, Stack und Jahr gibt es einmal, oben in PROJECTS. Hier
 * stehen die englischen Fassungen der Saetze, und `projectsFor` legt
 * sie ueber die deutschen Eintraege. So kann eine Adresse nicht in
 * einer Sprache stimmen und in der anderen veralten.
 */
type ProjectText = Pick<Project, "tagline" | "body" | "detail" | "scope"> & {
  alt: string;
  /** Nur bei den Projekten, die keinen Live- oder Repo-Link haben. */
  linksNote?: string;
};

const EN: Record<string, ProjectText> = {
  solarsurge: {
    tagline:
      "Cools the flat down while the sun is still delivering. Not in the evening, when power costs the most.",
    body: "Dashboard and mobile app for a climate control that runs on solar surplus. If there's surplus at midday and it's going to get hot later, the flat gets pre-cooled on its own power. The evening stays comfortable, without expensive grid power at peak time.",
    detail:
      "The shared Reading type from packages/db travels via import type all the way into the mobile app. If the schema changes, the compiler complains, not the browser.",
    scope: "Fullstack · Cloud · Mobile",
    alt: "SolarSurge dashboard with live metrics, rule conditions and history chart",
  },
  solidarity: {
    tagline:
      "A history game for the classroom: Berlin 1933 to 1938, deciding week by week whether to look away or help.",
    body: "This one started at the kitchen table. My partner teaches social studies and wanted something her classes could play on the school iPads, so it was shaped by classroom feedback from day one. A class leads a small resistance group through Berlin: the newspaper of the week, a historical source, an encounter with a decision, missions planned on a map, then a night where those missions play out. The score isn't beating fascism, it's solidarity: how many people the group stood by. No accounts, no server, no tracking.",
    detail:
      "Every text exists twice, in plain language and in a fuller version with original quotes. That turns language into data: tests check sentence length, forbidden characters and leftover placeholders. The balance is simulated, not guessed. A bold playstyle finished chapter 1 in only 45 percent of runs at first, 93 percent after retuning, and a test now guards that number.",
    scope: "Serious game · Classroom · iPad",
    alt: "Solidarity: map of Berlin with planned missions and the cards of your companions",
  },
  switchforge: {
    tagline:
      "A keyboard you build in 3D and hear before you buy it.",
    body: "A shop with exactly one product: a keyboard you configure yourself. Layout, case colour, keycaps, switches, lighting, engraving. Type on your own keyboard and the 3D board presses the same keys and plays the sound of the switches you picked, synthesised in the browser. The cart hands over to Stripe Checkout, and a webhook turns the paid session into an order with a status page and a mini admin.",
    detail:
      "Pricing runs on client and server from the same pricing.ts; the client only ever sends option IDs. The Stripe webhook is idempotent: the event id is stored before processing and removed again on failure. Otherwise one retry turns into three orders.",
    scope: "Fullstack · 3D · Payments",
    alt: "SwitchForge: 3D configurator for a mechanical keyboard with live pricing",
  },
  "hero-squad": {
    tagline:
      "An escape room for English class: paper, a QR code, an iPad and a beamer in the hallway.",
    body: "Built for the school's open day, English year 6, one to three kids on a device, about 25 minutes. The group reads the story on a printed worksheet, ticks the answers and colours them into a grid until it turns into a QR code. Scanning it opens the game on the iPad: eight levels of vocabulary and simple past, and after each one a rocket drops a piece of gear. Every team that finishes shows up live on the beamer in the Hall of Heroes.",
    detail:
      "A script generates the QR grid on the worksheet and checks itself while doing it: solved correctly it scans, blank it doesn't, and with one mistake the error correction still gets it through. The radio task is silent on purpose, because fifteen iPads in one room would otherwise all talk over each other.",
    scope: "Edtech · Escape room · Classroom",
    alt: "Hero Squad: title screen of the escape room game for English class",
  },
  zesamme: {
    tagline:
      "A 3D world for my family, between Cologne and Velten. You log in with a QR ticket, no password.",
    body: "A Christmas present: a shared world in the browser that runs on an iPad as well as it does on a desktop. A steam train connects two places, and in between there's a valley with hidden spots, a plaza, minigames at stations around the world and arena games for up to eight people at once. Everyone got a printed ticket with a QR code, and the characters were built from real photos.",
    detail:
      "How often a character sends its position depends on how many people are in the room. Every position costs Supabase one message sent and n delivered, so if everyone walks at once that's n² per round. The send interval does exactly that maths and stays under budget: ten times a second for two people, just under once a second for eight.",
    scope: "3D · Realtime · Mobile",
    alt: "Zesamme: the village square in Velten at night, Christmas tree and fairy lights in the snow",
    linksNote:
      "A present for my family, so the repo stays private and the world stays behind the ticket login. A proper project page is coming in January.",
  },
  aurora: {
    tagline: "Cycle tracking for two: one person tracks, one person supports.",
    body: "A PWA for endometriosis pain management and anti-inflammatory nutrition. Not a fertility calendar. Two views, synced live: one for logging symptoms, one for the partner. That one shows what's going on right now and what has helped so far.",
    detail:
      "Row Level Security is the real security boundary, not the frontend: every table is scoped by couple_id and checked against the user's own profile via SECURITY DEFINER.",
    scope: "Fullstack · Realtime · PWA",
    alt: "Aurora app: cycle overview with symptom logging",
  },
  latent: {
    tagline:
      "A darkroom in the browser: drop in a photo, pick an emulsion, watch it develop.",
    body: "Film emulation that runs entirely on the GPU: characteristic curves per colour layer, wavelength-dependent halation, grain that reacts to exposure, scanner profiles. Nothing gets uploaded, there is no backend. The app installs and works offline, because there's nothing to be cut off from.",
    detail:
      "The order of the five GPU passes is what matters. Scattered light is added to the exposure and only then runs through the characteristic curve, the way light scatters in the emulsion before development. Put it on the finished image instead and you can tell it's a filter right away.",
    scope: "Frontend · GPU · Colour science",
    alt: "Latent: developed photo with characteristic curve, histogram and film selection",
  },
  aufmischen: {
    tagline:
      "Portfolio engine for a music producer. She keeps the content up to date herself.",
    body: "Portfolio site for a music producer I know. Headless architecture: music, audio references, tour dates and bio live in a CMS, the frontend serves them fast.",
    detail:
      "Sanity as a headless CMS separates editing from presentation: she changes tour dates without anyone needing to deploy.",
    scope: "Personal project · Headless CMS",
    alt: "AUFMISCHEN artist portfolio, start view",
  },
};

export function projectsFor(locale: "de" | "en"): Project[] {
  if (locale === "de") return PROJECTS;
  return PROJECTS.map((p) => {
    const t = EN[p.id];
    if (!t) return p;
    return { ...p, ...t, media: { ...p.media, alt: t.alt } };
  });
}
