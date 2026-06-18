import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import { loadRuntimeConfig } from "./config";

export const supportedLocales = ["de", "en"] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

const resources = {
  de: {
    translation: {
      appName: "Nuvio",
      today: "Heute",
      settings: "Einstellungen",
      logout: "Abmelden",
      login: {
        heading: "Einloggen",
        email: "E-Mail",
        password: "Passwort",
        submit: "Einloggen",
        submitting: "Wird angemeldet",
        invalid: "Das passt noch nicht: E-Mail oder Passwort prüfen.",
        network: "Login ist gerade nicht erreichbar. Versuch es gleich noch einmal.",
      },
      todayScreen: {
        helper: "Such dir einen Einstieg aus. Einer reicht.",
        empty: "Für den Moment ist alles in Ordnung. Du kannst später weitermachen.",
        loadError: "Heute lädt gerade nicht. Deine Lernarbeit bleibt erhalten.",
        retry: "Erneut laden",
        startPath: "Pfad starten",
        task: "Aufgabe starten",
        review: "Review öffnen",
        progressOnly: "Stand ansehen",
        minutes: "ca. {{count}} Min.",
        type: {
          task: "Aufgabe",
          review: "Review",
          startPath: "Start",
          progress: "Stand",
        },
      },
      startPath: {
        heading: "Lernpfad starten",
        eyebrow: "Neuer Themenbereich",
        empty: "Gerade ist noch kein Pfad verfügbar.",
        loadError: "Die Lernpfade sind gerade nicht erreichbar.",
        start: "Pfad starten",
        startWithTask: "Mit erster Aufgabe starten",
        starting: "Wird gestartet",
        nodes: "{{count}} Lernknoten",
        firstNode: "Start: {{title}}",
        assessmentQuestion: "Wie nah ist dir das Thema gerade?",
        chooseFirst: "Wähle kurz aus, wo du stehst. Danach zeigt Nuvio dir den passenden Einstieg.",
        miniExplanation: "Kurz einordnen",
        usefulness: "Wofür ist das gut?",
        assessment: {
          new: {
            label: "Neu für mich",
            hint: "Ich brauche erst die Grundidee.",
          },
          rough: {
            label: "Ich kenne es grob",
            hint: "Ich brauche einen schnellen Anker.",
          },
          confident: {
            label: "Ich kann es schon recht gut",
            hint: "Ich will kurz prüfen und festigen.",
          },
        },
      },
      task: {
        heading: "Aufgabe",
        reviewHeading: "Review",
        loading: "Aufgabe wird geladen",
        reviewLoading: "Review wird geladen",
        unavailable: "Diese Aufgabe ist gerade nicht mehr verfügbar.",
        answer: "Antwort",
        answerHelp: "Gib eine Zahl ein.",
        answerRequired: "Gib eine Antwort ein oder markiere die Aufgabe als unsicher.",
        submit: "Antwort prüfen",
        submitting: "Wird geprüft",
        unsure: "Unsicher",
        skip: "Überspringen",
        duplicate: "Diese Antwort ist schon angekommen.",
      },
      feedback: {
        heading: "Rückmeldung",
        correct: "Richtig. Das sitzt für jetzt.",
        incorrect: "Noch nicht ganz. Das ist ein guter Punkt für die nächste Wiederholung.",
        unsure: "Unsicher markiert. Gute Entscheidung, das später noch einmal zu sehen.",
        skipped: "Übersprungen. Du kannst die Stelle später wieder aufnehmen.",
        reviewScheduled: "Nuvio bringt diese Stelle später wieder.",
        return: "Zurück zu Heute",
      },
      progress: {
        title: "Stand",
        activePaths: "Aktive Pfade",
        practiced: "Geübt",
        reviewDue: "Bereit fürs Review",
        retained: "Behalten",
        reviewsDue: "Reviews bereit",
        empty: "Noch keine Lernarbeit aufgezeichnet. Sobald du startest, erscheint hier dein Stand.",
      },
      settingsScreen: {
        language: "Sprache",
        timezone: "Zeitzone",
        save: "Speichern",
        saving: "Wird gespeichert",
        saved: "Gespeichert",
        saveError: "Die Einstellung wurde noch nicht gespeichert. Versuch es bitte erneut.",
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
      today: "Today",
      settings: "Settings",
      logout: "Log out",
      login: {
        heading: "Log in",
        email: "Email",
        password: "Password",
        submit: "Log in",
        submitting: "Logging in",
        invalid: "That did not work yet. Check your email or password.",
        network: "Login is not reachable right now. Try again in a moment.",
      },
      todayScreen: {
        helper: "Pick one entry point. One is enough.",
        empty: "Everything is fine for now. You can continue later.",
        loadError: "Today is not loading right now. Your learning work is kept.",
        retry: "Load again",
        startPath: "Start path",
        task: "Start task",
        review: "Open review",
        progressOnly: "View status",
        minutes: "about {{count}} min",
        type: {
          task: "Task",
          review: "Review",
          startPath: "Start",
          progress: "Status",
        },
      },
      startPath: {
        heading: "Start learning path",
        eyebrow: "New topic area",
        empty: "No path is available right now.",
        loadError: "Learning paths are not reachable right now.",
        start: "Start path",
        startWithTask: "Start with first task",
        starting: "Starting",
        nodes: "{{count}} learning nodes",
        firstNode: "Starts with: {{title}}",
        assessmentQuestion: "How close does this topic feel right now?",
        chooseFirst: "Pick where you are right now. Nuvio will show the matching entry point.",
        miniExplanation: "Quick orientation",
        usefulness: "What is this good for?",
        assessment: {
          new: {
            label: "New to me",
            hint: "I need the core idea first.",
          },
          rough: {
            label: "I roughly know it",
            hint: "I need a quick anchor.",
          },
          confident: {
            label: "I know it fairly well",
            hint: "I want to check and solidify it.",
          },
        },
      },
      task: {
        heading: "Task",
        reviewHeading: "Review",
        loading: "Task is loading",
        reviewLoading: "Review is loading",
        unavailable: "This task is not available right now.",
        answer: "Answer",
        answerHelp: "Enter a number.",
        answerRequired: "Enter an answer or mark the task as unsure.",
        submit: "Check answer",
        submitting: "Checking",
        unsure: "Unsure",
        skip: "Skip",
        duplicate: "This answer has already arrived.",
      },
      feedback: {
        heading: "Feedback",
        correct: "Correct. This is in place for now.",
        incorrect: "Not quite yet. This is a good point for the next review.",
        unsure: "Marked unsure. Good call to see this again later.",
        skipped: "Skipped. You can return to this spot later.",
        reviewScheduled: "Nuvio will bring this back later.",
        return: "Back to Today",
      },
      progress: {
        title: "Status",
        activePaths: "Active paths",
        practiced: "Practiced",
        reviewDue: "Ready for review",
        retained: "Retained",
        reviewsDue: "Reviews ready",
        empty: "No learning work recorded yet. Your status appears here after you start.",
      },
      settingsScreen: {
        language: "Language",
        timezone: "Timezone",
        save: "Save",
        saving: "Saving",
        saved: "Saved",
        saveError: "The setting has not been saved yet. Please try again.",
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
