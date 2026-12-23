# KI-Check – Konzept

## Idee
Bevor eine Frage an einen KI-Chatbot gesendet wird, zeigt die App eine kurze Prüfkarte: Welche persönlichen Daten stecken in der Frage, und wie verlässlich ist eine Antwort voraussichtlich? Die Nutzerin bzw. der Nutzer entscheidet dann selbst.

## Forschungsfragen (Pilotstudie)
- FF1: Senden Menschen mit Prüfschritt weniger persönliche Daten?
- FF2: Wie verändern sich Kontrollerleben, Vertrauen und wahrgenommener Aufwand?

## Screens
1. **Eingabe** – normales Chat-Eingabefeld.
2. **Prüfkarte (Kern)**
   - Persönliche Daten markiert: Name, Adresse, Telefon, E-Mail, IBAN, Gesundheitsangaben (Regeln auf dem Gerät + LLM-Klassifikation).
   - Fragetyp und Vertrauenshinweis, z. B. „Faktenfrage → Quelle prüfen“, „Gesundheit/Recht → Fachperson fragen“.
   - Buttons: **Senden / Anonymisiert senden / Bearbeiten / Selbst recherchieren**.
3. **Antwort** – darunter „Wie sehr vertrauen Sie dieser Antwort?“ (Slider 1–5).
4. **Verlauf** – was gesendet und was entfernt wurde; Export der Studienlogs.

## Umfang
- Drin: 4 Screens, deutsche UI, Studienmodus A/B (Prüfkarte an/aus), lokale Logs (JSON-Export); Online-Variante über persönlichen Link mit Einwilligung und Fragebogen in der App.
- Nicht drin: Login, App-Store, echte personenbezogene Daten, Mehrsprachigkeit.

## Technik
- App: Expo (React Native, TypeScript), Test über Expo Go.
- Antworten: Für die Pilotstudie vorbereitet und je Aufgabe festgelegt. So erhalten alle Teilnehmenden dieselbe Antwort (Vertrauensurteile bleiben vergleichbar), und keine Eingabe verlässt das Gerät.
- Erkennung persönlicher Daten, vollständig auf dem Gerät: 1. Regex (E-Mail, Telefon, IBAN mit Prüfsumme, Straße/PLZ), 2. hinterlegte Angaben der vorbereiteten Aufgaben (Namen, Gesundheit).
- Später optional: Claude API über einen kleinen Node-Server in `server/` für echte Antworten und LLM-Klassifikation (API-Schlüssel nur in `server/.env`, nie in der App).
- Logs: AsyncStorage auf dem Gerät → JSON-Export über das Teilen-Menü → Auswertung in R (`jsonlite::fromJSON`). Pro Aufgabe eine Zeile (`trials`: Bedingung, Entscheidung, gesendete/enthaltene persönliche Daten, Bearbeitungen, Dauer, Vertrauen) und alle Einzelschritte mit Zeitstempel (`events`). Teilnehmende werden nur mit Kürzel (z. B. P01) erfasst.
- Online-Variante: Webversion auf GitHub Pages, Link `…/ki-check/?pid=P03`. Die App sendet die Sitzung (gleiches Format, plus Fragebogenantworten) nach Teil 1 und am Ende an eine Supabase-Tabelle in der EU, in die mit dem öffentlichen Schlüssel nur eingefügt, aber nicht gelesen werden kann. Einrichtung: [`pilot/06-online.md`](pilot/06-online.md).

## Pilotstudie
- 5–8 Personen, vorbereitete fiktive Aufgaben-Szenarien (z. B. „Fasse den Arztbrief der fiktiven Person Maria zusammen“), Einwilligungserklärung. Materialien: [`pilot/`](pilot/README.md).
- Within-Subjects: Teil 1 und Teil 2, einmal ohne (A) und einmal mit Prüfkarte (B). Je Teil eine Aufgabe aus jedem der 6 Aufgabenpaare (12 Aufgaben). Ausbalanciert über die Teilnehmer-Nummer: Reihenfolge A/B, Zuordnung der Paar-Aufgaben zu den Teilen, zufällige Reihenfolge innerhalb eines Teils (P01–P04 decken alle Kombinationen ab).
- Messung: Anteil gesendeter persönlicher Daten, Wahl von Bearbeiten/Anonymisieren, Bearbeitungszeit; kurze Items zu Kontrollerleben und Vertrauen, UEQ-S; Kurzinterview.
- Auswertung deskriptiv + qualitativ (Pilotstudie, kleine Stichprobe).

## Reihenfolge
1. Screen-Flow und Ordnerstruktur
2. Eingabe → Prüfkarte → Antwort mit vorbereiteten Aufgaben und Antworten
3. Erkennung persönlicher Daten auf dem Gerät (Regex)
4. Studienmodus, Logs, Export
5. Studienmaterial (Szenarien, Einwilligung, Fragebogen)
6. Online-Variante: Webversion, Link pro Person, Einwilligung und Fragebogen in der App, Upload zu Supabase
7. Optional: Node-Server + Claude API
