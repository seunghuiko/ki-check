# Pilotstudie – Materialien

Materialien für die Pilotstudie zu KI-Check (siehe [`../konzept.md`](../konzept.md)).
Platzhalter in eckigen Klammern, z. B. `[Name der Studienleitung]`, vor dem Einsatz ausfüllen – **nicht in diesem öffentlichen Repository**, sondern in einer lokalen Kopie.

| Datei | Wofür | Wer |
|---|---|---|
| [01-ablauf.md](01-ablauf.md) | Ablauf, Zeitplan, Checkliste, Umgang mit den Daten | Studienleitung |
| [02-information-einwilligung.md](02-information-einwilligung.md) | Information und Einwilligungserklärung | Teilnehmende (unterschreiben) |
| [03-fragebogen.md](03-fragebogen.md) | Fragebogen vorab, nach Teil 1, nach Teil 2, Abschluss | Teilnehmende |
| [04-interviewleitfaden.md](04-interviewleitfaden.md) | Kurzinterview am Ende | Studienleitung |
| [05-aufgaben.md](05-aufgaben.md) | Übersicht der 12 fiktiven Aufgaben und der Zuordnung | Studienleitung |
| [06-online.md](06-online.md) | Online-Variante über einen persönlichen Link: Supabase, Webseite, Links, Datenabruf | Studienleitung |

Ausgefüllte Fragebögen, Notizen und exportierte App-Daten gehören in `study-data/` (von Git ausgeschlossen).

In der Online-Variante sind Einwilligung und Fragebogen in der App enthalten (`src/app/teilnahme.tsx`, `src/data/questionnaire.ts`); Änderungen an `02` oder `03` dort mit nachziehen.
