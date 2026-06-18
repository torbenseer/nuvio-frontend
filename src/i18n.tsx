import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import { loadRuntimeConfig } from "./config";

export const supportedLocales = ["de", "en"] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

const resources = {
  de: {
    translation: {
      appName: "Nuvio",
      today: "Nächster Schritt",
      settings: "Einstellungen",
      logout: "Abmelden",
      login: {
        heading: "Lernen, ohne dich zu überfordern.",
        subheading:
          "Nuvio hilft dir, Themen in kleinen Schritten zu verstehen, zu üben und wieder aufzugreifen. Ruhig, klar und ohne Punktesystem.",
        afterLogin: "Nach dem Login wartet ein einzelner nächster Schritt auf dich. Kein Tagesziel, keine Serie, kein Aufholen.",
        trust: "Du kannst Aufgaben jederzeit als unsicher markieren oder für später lassen.",
        demoHint: "Demo-Zugang kann als vorbereiteter Testaccount genutzt werden.",
        email: "E-Mail",
        password: "Passwort",
        submit: "Einloggen",
        submitting: "Wird angemeldet",
        invalid: "Das passt noch nicht: E-Mail oder Passwort prüfen.",
        network: "Login ist gerade nicht erreichbar. Versuch es gleich noch einmal.",
      },
      todayScreen: {
        helper: "Du musst heute nicht viel schaffen. Ein klarer Einstieg reicht.",
        primaryIntro: "Ein kleiner Startpunkt ist vorbereitet.",
        secondaryIntro: "Oder nimm dir etwas noch Kleineres.",
        empty: "Noch nichts vorbereitet. Wähle ein Thema, das dich gerade interessiert.",
        loadError: "Dein nächster Schritt lädt gerade nicht. Deine Lernarbeit bleibt erhalten.",
        retry: "Erneut laden",
        startPath: "Thema wählen",
        task: "Mit kleinem Schritt starten",
        review: "Kurz auffrischen",
        progressOnly: "Wo du gerade bist",
        minutes: "ca. {{count}} Min.",
        chooseTopic: "Thema wählen",
        badDayTitle: "Heute darf es klein sein.",
        badDayHelper: "Wenn wenig Energie da ist, zählt ein leichter Einstieg genauso.",
        badDayTask: "Eine leichte Aufgabe",
        badDayReview: "Nur wiederholen",
        badDayDone: "Für jetzt fertig",
        badDayDoneNote: "In Ordnung. Nuvio wartet hier weiter.",
        doneHint: "Du kannst später genau hier weitermachen.",
        type: {
          task: "Denkimpuls",
          review: "Kleine Wiederholung",
          startPath: "Neues Thema",
          progress: "Orientierung",
        },
      },
      startPath: {
        heading: "Thema starten",
        eyebrow: "Neuer Themenbereich",
        empty: "Gerade ist noch kein Thema verfügbar.",
        loadError: "Die Themen sind gerade nicht erreichbar.",
        start: "Thema starten",
        startWithTask: "Einstieg vorbereiten",
        starting: "Wird gestartet",
        nodes: "{{count}} Gedanken",
        firstNode: "Start: {{title}}",
        assessmentQuestion: "Wie vertraut fühlt sich das Thema gerade an?",
        assessmentHelp: "Deine Auswahl hilft Nuvio, den Einstieg passend klein zu machen. Es ist keine Einstufung.",
        chooseFirst: "Wähle aus, wie vertraut es sich anfühlt.",
        miniExplanation: "Kurz einordnen",
        usefulness: "Warum hilft das?",
        assessment: {
          new: {
            label: "Neu für mich",
            hint: "Bitte langsam und mit einfachen Einstiegen.",
          },
          rough: {
            label: "Schon mal gesehen",
            hint: "Ich kenne Teile davon, brauche aber Orientierung.",
          },
          confident: {
            label: "Ich will es festigen",
            hint: "Ich möchte prüfen, ob es wirklich sitzt.",
          },
        },
      },
      task: {
        heading: "Kleiner Denkimpuls",
        reviewHeading: "Kleine Wiederholung",
        loading: "Der Denkimpuls wird geladen.",
        reviewLoading: "Die kleine Wiederholung wird geladen.",
        unavailable: "Dieser Denkimpuls ist gerade nicht verfügbar.",
        answer: "Antwort",
        answerHelp: "Es muss nicht perfekt formuliert sein. Hier reicht eine Zahl.",
        answerPlaceholder: "Zum Beispiel: 4",
        answerRequired: "Schreib einen Gedanken oder markiere die Aufgabe als unsicher.",
        submit: "Antwort prüfen",
        submitting: "Wird geprüft",
        unsure: "Unsicher",
        skip: "Für später überspringen",
        duplicate: "Diese Antwort ist schon angekommen.",
        reviewIntro: "Manche Gedanken werden leichter, wenn sie später noch einmal auftauchen.",
      },
      feedback: {
        heading: "Rückmeldung",
        correctTitle: "Das passt.",
        incorrectTitle: "Noch nicht ganz.",
        unsureTitle: "Gut markiert.",
        skippedTitle: "Für später gemerkt.",
        correct: "Du hast den wichtigen Gedanken getroffen.",
        incorrect: "Du bist nah dran. Achte auf den nächsten Umformungsschritt.",
        unsure: "Diese Stelle kommt später in einer leichteren Form wieder.",
        skipped: "Du verlierst nichts. Nuvio legt diese Aufgabe beiseite.",
        reviewScheduled: "Nuvio bringt diesen Gedanken später ruhig wieder.",
        return: "Weiter zum nächsten kleinen Schritt",
        done: "Für jetzt fertig",
      },
      progress: {
        title: "Wo du gerade bist",
        activePaths: "Aktive Themen",
        practiced: "Schon angeschaut",
        reviewDue: "Wartet aufs Auffrischen",
        retained: "Sitzt gerade",
        reviewsDue: "Zum Auffrischen",
        empty: "Sobald du startest, erscheint hier eine ruhige Orientierung.",
      },
      settingsScreen: {
        language: "Sprache",
        languageHelp: "Bestimmt die Sprache der Oberfläche und Hinweise.",
        timezone: "Zeitzone",
        timezoneHelp: "Damit Nuvio Tageswechsel ruhig und passend zu deinem Alltag behandelt.",
        save: "Änderungen speichern",
        saving: "Wird gespeichert ...",
        saved: "Gespeichert",
        saveError: "Das hat gerade nicht geklappt. Versuch es noch einmal.",
      },
      errors: {
        forbidden: "Diese Stelle ist gerade nicht zugänglich.",
        notFound: "Diese Stelle ist gerade nicht verfügbar.",
        conflict: "Diese Aktion wurde schon verarbeitet.",
        validation: "Prüfe die Eingabe und versuch es noch einmal.",
        network: "Die Verbindung ist abgebrochen. Deine Eingabe bleibt erhalten.",
        contract: "Die API-Antwort passt noch nicht zum Frontend-Vertrag.",
        unknown: "Das hat gerade nicht geklappt. Versuch es bitte erneut.",
      },
    },
  },
  en: {
    translation: {
      appName: "Nuvio",
      today: "Next step",
      settings: "Settings",
      logout: "Log out",
      login: {
        heading: "Learn without overwhelming yourself.",
        subheading:
          "Nuvio helps you understand, practice, and revisit topics in small steps. Quiet, clear, and without points.",
        afterLogin: "After login, one next step is waiting. No daily target, no streak, no catching up.",
        trust: "You can mark work as unsure or leave it for later at any time.",
        demoHint: "A demo can be used through a prepared test account.",
        email: "Email",
        password: "Password",
        submit: "Log in",
        submitting: "Logging in",
        invalid: "That did not work yet. Check your email or password.",
        network: "Login is not reachable right now. Try again in a moment.",
      },
      todayScreen: {
        helper: "You do not need to do much today. One clear entry point is enough.",
        primaryIntro: "A small starting point is ready.",
        secondaryIntro: "Or choose something even smaller.",
        empty: "Nothing is prepared yet. Choose a topic that interests you right now.",
        loadError: "Your next step is not loading right now. Your learning work is kept.",
        retry: "Load again",
        startPath: "Choose topic",
        task: "Start with a small step",
        review: "Refresh briefly",
        progressOnly: "Where you are",
        minutes: "about {{count}} min",
        chooseTopic: "Choose topic",
        badDayTitle: "Today can stay small.",
        badDayHelper: "When energy is low, a light entry point still counts.",
        badDayTask: "One light prompt",
        badDayReview: "Only revisit",
        badDayDone: "Done for now",
        badDayDoneNote: "All right. Nuvio will wait here.",
        doneHint: "You can continue right here later.",
        type: {
          task: "Thinking prompt",
          review: "Small revisit",
          startPath: "New topic",
          progress: "Orientation",
        },
      },
      startPath: {
        heading: "Start topic",
        eyebrow: "New topic area",
        empty: "No topic is available right now.",
        loadError: "Topics are not reachable right now.",
        start: "Start topic",
        startWithTask: "Prepare entry point",
        starting: "Starting",
        nodes: "{{count}} thoughts",
        firstNode: "Starts with: {{title}}",
        assessmentQuestion: "How familiar does this topic feel right now?",
        assessmentHelp: "Your choice helps Nuvio make the entry point suitably small. It is not a placement test.",
        chooseFirst: "Choose how familiar it feels.",
        miniExplanation: "Quick orientation",
        usefulness: "Why this helps:",
        assessment: {
          new: {
            label: "New to me",
            hint: "Please go slowly with simple entry points.",
          },
          rough: {
            label: "Seen it before",
            hint: "I know parts of it, but need orientation.",
          },
          confident: {
            label: "I want to solidify it",
            hint: "I want to check whether it really holds.",
          },
        },
      },
      task: {
        heading: "Small thinking prompt",
        reviewHeading: "Small revisit",
        loading: "The thinking prompt is loading.",
        reviewLoading: "The small revisit is loading.",
        unavailable: "This thinking prompt is not available right now.",
        answer: "Answer",
        answerHelp: "It does not need to be perfectly phrased. A number is enough here.",
        answerPlaceholder: "For example: 4",
        answerRequired: "Write a thought or mark this as unsure.",
        submit: "Check answer",
        submitting: "Checking",
        unsure: "Unsure",
        skip: "Leave for later",
        duplicate: "This answer has already arrived.",
        reviewIntro: "Some thoughts get easier when they return later.",
      },
      feedback: {
        heading: "Feedback",
        correctTitle: "That fits.",
        incorrectTitle: "Not quite yet.",
        unsureTitle: "Marked well.",
        skippedTitle: "Saved for later.",
        correct: "You reached the important thought.",
        incorrect: "You are close. Pay attention to the next transformation step.",
        unsure: "This spot will return later in an easier form.",
        skipped: "You lose nothing. Nuvio sets this aside.",
        reviewScheduled: "Nuvio will bring this thought back calmly later.",
        return: "Continue to the next small step",
        done: "Done for now",
      },
      progress: {
        title: "Where you are",
        activePaths: "Active topics",
        practiced: "Already seen",
        reviewDue: "Waiting to refresh",
        retained: "Sits right now",
        reviewsDue: "To refresh",
        empty: "A quiet orientation appears here after you start.",
      },
      settingsScreen: {
        language: "Language",
        languageHelp: "Sets the language of the interface and guidance.",
        timezone: "Timezone",
        timezoneHelp: "This helps Nuvio handle day changes calmly around your actual day.",
        save: "Save changes",
        saving: "Saving ...",
        saved: "Saved",
        saveError: "That did not work right now. Try again.",
      },
      errors: {
        forbidden: "This spot is not accessible right now.",
        notFound: "This spot is not available right now.",
        conflict: "This action has already been handled.",
        validation: "Check the input and try again.",
        network: "The connection dropped. Your input is kept.",
        contract: "The API response does not match the frontend contract yet.",
        unknown: "That did not work right now. Please try again.",
      },
    },
  },
};

export function resolveInitialLocale(userLocale?: string | null): SupportedLocale {
  const config = loadRuntimeConfig();
  const candidates = [
    userLocale,
    ...(typeof navigator === "undefined" ? [] : navigator.languages),
    config.defaultLocale,
  ].filter(Boolean);

  for (const candidate of candidates) {
    const normalized = String(candidate).toLowerCase().split("-")[0];
    if (normalized === "de" || normalized === "en") {
      return normalized;
    }
  }

  return "de";
}

export async function initI18n(locale = resolveInitialLocale()) {
  if (!i18next.isInitialized) {
    await i18next.use(initReactI18next).init({
      resources,
      lng: locale,
      fallbackLng: "de",
      interpolation: { escapeValue: false },
    });
  } else {
    await i18next.changeLanguage(locale);
  }

  document.documentElement.lang = locale;
}
