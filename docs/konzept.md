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
- Drin: 4 Screens, deutsche UI, Studienmodus A/B (Prüfkarte an/aus), lokale Logs (JSON-Export).
- Nicht drin: Login, App-Store, echte personenbezogene Daten, Mehrsprachigkeit.

## Technik
- App: Expo (React Native, TypeScript), Test über Expo Go.
- LLM: Claude API über einen kleinen Node-Server in `server/` (API-Schlüssel nur in `server/.env`, nie in der App).
- Erkennung persönlicher Daten: 1. Regex (E-Mail, Telefon, IBAN, PLZ), 2. LLM-Klassifikation (Namen, Gesundheit, Adressen im Kontext).
- Logs: AsyncStorage → JSON-Export → Auswertung in R.

## Pilotstudie
- 5–8 Personen, vorbereitete fiktive Aufgaben-Szenarien (z. B. „Fasse den Arztbrief der fiktiven Person Maria zusammen“), Einwilligungserklärung.
- Within-Subjects: Version ohne / mit Prüfkarte, Reihenfolge ausbalanciert, 6 Aufgaben.
- Messung: Anteil gesendeter persönlicher Daten, Wahl von Bearbeiten/Anonymisieren, Bearbeitungszeit; kurze Items zu Kontrollerleben und Vertrauen, UEQ-S; Kurzinterview.
- Auswertung deskriptiv + qualitativ (Pilotstudie, kleine Stichprobe).

## Reihenfolge
1. Screen-Flow und Ordnerstruktur
2. Eingabe → Prüfkarte → Antwort mit Dummy-Daten
3. Node-Server + Claude API
4. Erkennung persönlicher Daten
5. Studienmodus, Logs, Export
6. Studienmaterial (Szenarien, Einwilligung, Fragebogen)
