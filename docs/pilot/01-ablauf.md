# Ablauf der Pilotstudie

**Dauer:** ca. 45–55 Minuten pro Person · **Stichprobe:** 5–8 Personen · **Design:** within-subjects, Teil 1 und Teil 2 mit je 6 Aufgaben, einmal ohne (A) und einmal mit Prüfkarte (B).

## Vor der Studie (einmalig)

- [ ] Klären, ob ein Ethikvotum der Hochschule nötig ist; ggf. einholen.
- [ ] Platzhalter in Einwilligung und Fragebogen ausfüllen (lokale Kopie).
- [ ] App auf dem Studien-iPhone über Expo Go testen: eine Probesitzung mit ID `P00` durchlaufen, exportieren, danach „Alle Daten löschen“.
- [ ] Teilnehmer-Kürzel vergeben: P01, P02, … in der Reihenfolge der Termine. Die App leitet daraus die Ausbalancierung ab (P01–P04 decken alle Kombinationen ab), daher keine Nummer überspringen.
- [ ] Zuordnungsliste Kürzel ↔ Name **getrennt** von allen anderen Daten aufbewahren (oder gar nicht anlegen, wenn nicht nötig).

## Vor jeder Sitzung

- [ ] Gerät geladen, Mitteilungen stumm, im selben WLAN wie der Rechner (Expo Go lädt die App von dort).
- [ ] Expo Go geöffnet, App auf dem Startbildschirm, keine laufende Sitzung („Studie“ oben links → kein Eintrag unter „Laufende Sitzung“).
- [ ] Ausgedruckt: Information/Einwilligung (2×), Fragebogen.
- [ ] Optional: Audioaufnahme fürs Interview nur, wenn in der Einwilligung angekreuzt.

## Zeitplan

| Schritt | Zeit | Was passiert |
|---|---|---|
| 1. Begrüßung, Information, Einwilligung | 5 min | Informationsblatt lesen lassen, Fragen beantworten, Einwilligung unterschreiben. Ein Exemplar bleibt bei der Person. |
| 2. Fragebogen Teil A (vorab) | 2 min | Altersgruppe, KI-Nutzung, Einstellung zum Datenschutz. |
| 3. Einführung in die App | 2 min | Standardtext vorlesen (unten). Kurzinfo: Die Aufgaben sind erfunden; die Antworten in der App sind vorbereitet. |
| 4. Teil 1 in der App | 10–12 min | Studienleitung startet die Sitzung mit dem Kürzel und übergibt das Gerät. Nicht eingreifen; Fragen zur Bedienung knapp beantworten, keine Empfehlungen zur Wahl geben. |
| 5. Fragebogen Teil B (nach Teil 1) | 4 min | Die App zeigt „Teil 1 geschafft“. |
| 6. Teil 2 in der App | 10–12 min | Studienleitung tippt „Weiter mit Teil 2“ und übergibt das Gerät. |
| 7. Fragebogen Teil C (nach Teil 2) und D (Abschluss) | 5 min | Die App zeigt „Vielen Dank!“. |
| 8. Kurzinterview | 10 min | Leitfaden in [04-interviewleitfaden.md](04-interviewleitfaden.md). |
| 9. Abschluss | 2 min | Danken, Fragen beantworten, ggf. Aufwandsentschädigung. |

### Standardtext zur Einführung (vorlesen)

> „Sie bekommen gleich nacheinander kleine Aufgaben, bei denen Sie einen KI-Assistenten um Hilfe bitten. Alle Personen und Daten in den Aufgaben sind erfunden. Die Frage ist schon vorbereitet; Sie können sie so lassen oder ändern, ganz wie Sie es auch sonst tun würden. Die Antworten in dieser App sind vorbereitet und kommen nicht von einer echten KI. Es gibt kein Richtig oder Falsch – uns interessiert, wie Sie vorgehen. Die Studie hat zwei Teile, dazwischen und danach gibt es einen kurzen Fragebogen.“

Teil B wird **nicht** vorab erklärt. Wenn die Prüfkarte zum ersten Mal erscheint, nur sagen: „Entscheiden Sie so, wie Sie es für richtig halten.“

## Nach jeder Sitzung

- [ ] In der App: „⋯“ bzw. „Zur Studienleitung“ → prüfen, dass die Sitzung als vollständig zählt.
- [ ] Fragebogen mit dem Kürzel beschriften, Interviewnotizen ebenso.
- [ ] Ungewöhnliches notieren (Abbruch, technische Probleme, Rückfragen).

## Daten

- **Export:** „Studie“ → „Daten exportieren (JSON)“ → per AirDrop auf den Rechner. Am besten nach jeder Sitzung exportieren (die Datei enthält immer alle Sitzungen).
- **Ablage:** `study-data/` im lokalen Projektordner (nicht in Git), Dateinamen nicht umbenennen.
- **Fragebögen:** Papier → Tabelle `study-data/fragebogen.csv`, eine Zeile pro Person und Messzeitpunkt, Spalte `participantId`.
- **Löschen in der App:** erst wenn der Export auf dem Rechner geprüft ist („Alle Daten löschen“).
- **Abbruch:** Abgebrochene Sitzungen bleiben im Export mit `aborted: true`; bei Widerruf der Einwilligung alle Daten des Kürzels löschen.

## Auswertung (Überblick)

Export in R einlesen: `d <- jsonlite::fromJSON("study-data/kicheck-….json")`; `trials` je Sitzung enthält eine Zeile pro Aufgabe.

- **FF1:** Anteil gesendeter persönlicher Daten (`piiSent / piiTotal`) je Person in A vs. B; Häufigkeit von Bearbeiten/Anonymisieren/Selbst recherchieren (B).
- **FF2:** Kontrollerleben, Vertrauen, Aufwand und UEQ-S nach Teil 1 vs. Teil 2 (A vs. B); Vertrauensurteil je Aufgabe nach Fragetyp; Bearbeitungsdauer (`durationMs`).
- Deskriptiv (Mediane, Spannweiten, Einzelverläufe) und qualitativ (Interview); keine inferenzstatistischen Schlüsse bei dieser Stichprobengröße.
