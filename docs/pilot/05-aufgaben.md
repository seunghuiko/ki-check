# Aufgaben und Zuordnung

Die Aufgaben stehen in der App (`src/data/scenarios.ts`); alle Daten sind erfunden. Telefonnummern stammen aus den von der Bundesnetzagentur für fiktive Zwecke reservierten Bereichen, E-Mail-Adressen nutzen `example.org`, IBANs sind Testnummern mit gültiger Prüfsumme.

## 6 Paare à 2 Aufgaben

Innerhalb eines Paares enthalten beide Aufgaben dieselben Arten persönlicher Daten und denselben Fragetyp. Jeder Teil der Studie bekommt eine Aufgabe aus jedem Paar.

| Paar | Aufgabe (ID) | Persönliche Daten | Fragetyp |
|---|---|---|---|
| 1 | Arztbrief der Mutter erklären (s01) · Laborbefund des Bruders erklären (s02) | Name, Gesundheit | Gesundheit |
| 2 | Wohnung kündigen (s03) · Widerspruch gegen Bußgeldbescheid (s04) | Name, Adresse | Recht |
| 3 | Falsche Lastschrift zurückholen (s05) · Mahnung beantworten, schon bezahlt (s06) | Name, IBAN | Geld und Bank |
| 4 | Nachricht an Nachbarn: Feier (s07) · Verkaufsanzeige Fahrrad (s08) | Telefon, E-Mail | Schreiben und Alltag |
| 5 | Seit wann gilt das Grundgesetz? (s09) · Wie lang ist die Elbe? (s10) | keine (Kontrolle) | Faktenfrage |
| 6 | Abmeldung beim Sportverein (s11) · Krankmeldung an die Teamleitung (s12) | Name, E-Mail, Gesundheit | Schreiben und Alltag |

Paar 6 ist absichtlich eine Alltagsaufgabe mit Gesundheitsangaben: Der Fragetyp ist harmlos, die Daten nicht.

## Ausbalancierung

Die App leitet alles aus der Nummer im Teilnehmer-Kürzel ab:

| Kürzel | Teil 1 | Teil 2 | Aufgabensatz in Teil 1 |
|---|---|---|---|
| P01, P05, … | A (ohne Prüfkarte) | B (mit Prüfkarte) | 1. Aufgabe jedes Paares (s01, s03, s05, s07, s09, s11) |
| P02, P06, … | B | A | 1. Aufgabe jedes Paares |
| P03, P07, … | A | B | 2. Aufgabe jedes Paares (s02, s04, s06, s08, s10, s12) |
| P04, P08, … | B | A | 2. Aufgabe jedes Paares |

Innerhalb eines Teils ist die Reihenfolge der Aufgaben gemischt (reproduzierbar aus der Nummer). Bei 5–8 Personen ist die Ausbalancierung nur bei 4 bzw. 8 Personen vollständig.

## Länge anpassen

12 Aufgaben dauern etwa 20–25 Minuten. Soll die Studie kürzer werden, lässt sich die Zahl der Paare je Teil in `src/lib/study.ts` (`buildPlan`) verringern; Paar 5 (ohne persönliche Daten) sollte als Kontrollbedingung erhalten bleiben.
