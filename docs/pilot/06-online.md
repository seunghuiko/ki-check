# Online-Studie über einen Link

Variante der Pilotstudie ohne Studienleitung vor Ort: Teilnehmende öffnen einen persönlichen Link im Browser (am besten auf dem Smartphone) und durchlaufen alles allein – Einwilligung, Fragebogen A, Teil 1, Fragebogen B, Teil 2, Fragebogen C und D. Die Daten werden an eine Datenbank (Supabase, EU-Server) gesendet. Die Laborvariante mit dem Studien-iPhone (`01-ablauf.md`) bleibt unverändert nutzbar.

```
Link …/ki-check/?pid=P03 → Einwilligung → Fragebogen A → Teil 1 (6 Aufgaben)
→ Fragebogen B → [Zwischenstand senden] → Teil 2 (6 Aufgaben) → Fragebogen C, D → [alles senden] → Danke
```

- Ausbalancierung wie im Labor über die Nummer im Link (P01–P04 decken alle Kombinationen ab).
- Fortschritt bleibt im Browser gespeichert: Wer die Seite schließt und denselben Link wieder öffnet, macht dort weiter. Ein anderer Browser oder ein anderes Gerät beginnt von vorn.
- Über den Link gibt es keinen Zugang zu Studienleitung, Verlauf oder anderen Daten.
- Das Interview entfällt; stattdessen gibt es am Ende zwei freiwillige offene Fragen (O1, O2). Bei Interesse ein kurzes Videogespräch anbieten.

## 1. Supabase einrichten (einmalig, ca. 15 Minuten)

1. Auf supabase.com ein Konto anlegen und ein neues Projekt erstellen. **Region: Central EU (Frankfurt).** Das Datenbank-Passwort sicher aufbewahren (wird für die App nicht gebraucht).
2. Im Projekt **SQL Editor** öffnen, Folgendes einfügen und ausführen:

```sql
-- One row per upload. Participants may only insert; nobody can read through the public key.
create table public.submissions (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  participant_id text not null check (participant_id ~ '^[A-Za-z]{0,4}[0-9]{1,4}$'),
  session_id text not null check (char_length(session_id) <= 64),
  kind text not null check (kind in ('partial', 'final')),
  payload jsonb not null check (pg_column_size(payload) < 500000)
);

alter table public.submissions enable row level security;

revoke all on public.submissions from anon, authenticated;
grant insert (participant_id, session_id, kind, payload) on public.submissions to anon;

create policy "participants can insert" on public.submissions
  for insert to anon with check (true);
```

3. **Project Settings → API Keys**: die Projekt-URL (`https://….supabase.co`) und den **öffentlichen** Schlüssel kopieren („publishable“ bzw. „anon“). **Nie** den „secret“- bzw. „service_role“-Schlüssel verwenden – der öffentliche Schlüssel steht für alle sichtbar im Code der Webseite; geschützt sind die Daten durch die Regeln oben (nur einfügen, nicht lesen).
4. Datenschutz: Supabase verarbeitet die Daten im Auftrag. Den Auftragsverarbeitungsvertrag (DPA) von Supabase prüfen bzw. abschließen und mit der Hochschule klären, ob der Dienst genutzt werden darf.
5. Hinweis: Kostenlose Projekte werden nach längerer Inaktivität pausiert. Während der Erhebung ab und zu ins Dashboard schauen.

## 2. Webseite veröffentlichen (GitHub Pages)

1. Im GitHub-Repository **Settings → Pages → Build and deployment → Source: „GitHub Actions“**.
2. **Settings → Secrets and variables → Actions → Reiter „Variables“ → New repository variable**, vier Variablen anlegen:

| Name | Wert |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Projekt-URL aus Schritt 1.3 |
| `EXPO_PUBLIC_SUPABASE_KEY` | öffentlicher Schlüssel aus Schritt 1.3 |
| `EXPO_PUBLIC_STUDY_CONTACT` | Kontakt im Einwilligungstext, z. B. „Name, Hochschule, E-Mail“ |
| `EXPO_PUBLIC_STUDY_DELETE_BY` | Löschdatum im Einwilligungstext, z. B. „31.12.2027“ |

   Variablen (nicht „Secrets“), weil die Werte ohnehin in der Webseite stehen. Kontakt und Datum werden so nicht in dieses öffentliche Repository geschrieben, sind aber auf der Webseite sichtbar.
3. **Actions → „Deploy web to GitHub Pages“ → Run workflow** (läuft danach bei jedem Push auf `main` automatisch). Nach 2–3 Minuten ist die Seite unter `https://<github-name>.github.io/ki-check/` erreichbar.

Ohne Supabase-Variablen funktioniert die Seite trotzdem (freier Modus und Laborvariante); bei Online-Teilnehmenden schlägt dann am Ende das Senden fehl und sie können die Daten nur als Datei speichern.

## 3. Testen

1. `…/ki-check/?pid=T01` öffnen und einmal komplett durchlaufen (T-Kürzel = Test, werden nicht ausgewertet).
2. In Supabase **Table Editor → submissions**: Es sollten zwei Zeilen da sein (`partial` nach Teil 1, `final` am Ende).
3. Testzeilen löschen: im SQL Editor `delete from public.submissions where participant_id like 'T%';`
4. Für einen weiteren Test im selben Browser ein anderes Kürzel nehmen (T02 …) – derselbe Link setzt die abgeschlossene Sitzung fort.

## 4. Links verschicken

- Jede Person bekommt **einen eigenen Link** mit fortlaufender Nummer: `…/ki-check/?pid=P01`, `…?pid=P02`, … Eine Liste führen, welche Nummer vergeben ist (ohne Namen, wenn möglich).
- Begleittext (Beispiel): „Ich führe eine kurze Studie zu KI-Assistenten durch (ca. 30–40 Minuten, am besten am Smartphone, in Ruhe und an einem Stück). Alle Daten in den Aufgaben sind erfunden. Hier ist dein persönlicher Link: … Bitte nicht weitergeben.“
- Jede Nummer nur einmal vergeben. Wer abbricht, behält seine Nummer; neue Personen bekommen die nächste freie.

## 5. Daten herunterladen und auswerten

Pro Sitzung gibt es bis zu zwei Zeilen (Zwischenstand und Ende), bei erneutem Senden auch mehr. Für die Auswertung die jeweils neueste Zeile pro Sitzung nehmen, bevorzugt `final`. Im SQL Editor:

```sql
select distinct on (session_id) participant_id, kind, received_at, payload
from public.submissions
where participant_id not like 'T%'
order by session_id, (kind = 'final') desc, received_at desc;
```

Ergebnis als CSV herunterladen und in `study-data/` speichern (von Git ausgeschlossen). In R:

```r
rows <- read.csv("study-data/submissions.csv")
sessions <- lapply(rows$payload, jsonlite::fromJSON)
# je Sitzung: $trials (eine Zeile pro Aufgabe), $events, $answers (z. B. "B_K1", "C_UEQ3", "D_O1")
```

Das Format von `payload` entspricht einer Sitzung im JSON-Export der Laborvariante, ergänzt um `mode: "online"`, `consentAt`, `answers`, `questionnaires`, `client` (Plattform und Bildschirmgröße) und `uploads`. Fragebogen-Schlüssel: `<Teil>_<Item>` wie in `03-fragebogen.md` (C = nach Teil 2).

**Zu berücksichtigen:**
- `partial` ohne `final` = Abbruch nach Teil 1; Teil 1 kann beschrieben, aber nicht mit Teil 2 verglichen werden.
- Bearbeitungszeiten sind online ungenauer (Unterbrechungen, anderer Tab). Ausreißer z. B. über 5 Minuten pro Aufgabe gesondert betrachten.
- `client.width` > 600 deutet auf einen Computer statt eines Smartphones hin.
- Der Link ist nicht geheim abgesichert: Wer eine fremde Nummer eintippt, erzeugt eine eigene Sitzung. Doppelte Kürzel mit verschiedener `session_id` daher prüfen.

## 6. Einwilligung und Ethik

- Die Einwilligung erfolgt in der App (`src/app/teilnahme.tsx`, Kurzfassung von `02-information-einwilligung.md`, angepasst: Daten werden an Supabase/EU übertragen, kein Interview, keine Unterschrift). Den Zeitpunkt speichert die App als `consentAt`.
- Vor dem Start mit der Hochschule klären: Ethikvotum, Datenschutz (Online-Erhebung über einen externen Dienst), ob die Einwilligung per Checkbox genügt.
- Widerruf: Die Person nennt ihr Kürzel; dann im SQL Editor `delete from public.submissions where participant_id = 'P03';`.
