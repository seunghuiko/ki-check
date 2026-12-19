# KI-Check

Prototype einer mobilen App (Expo / React Native), die vor dem Senden einer Frage an einen KI-Chatbot kurz zeigt, welche persönlichen Daten die Frage enthält und wie verlässlich eine Antwort voraussichtlich ist. Nutzende entscheiden dann: senden, anonymisiert senden, bearbeiten oder selbst recherchieren.

Ziel ist eine kleine Pilotstudie zu digitaler Souveränität: Senden Menschen mit diesem Prüfschritt weniger persönliche Daten, und wie verändern sich Kontrollerleben, Vertrauen und Aufwand?

Status: in Entwicklung (Dezember 2026). Entwickelt mit KI-Unterstützung (Claude Code).

## Struktur
- `App.tsx`, `src/` – App
- `server/` – kleiner Node-Server als Proxy zur Claude API (API-Schlüssel nur in `server/.env`)
- `docs/` – Konzept und Studienmaterial
