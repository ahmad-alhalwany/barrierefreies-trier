# Barrierefreies Trier — Barrier-Free Trier 🏛️♿

> **Ehrenamtliche Open-Source Progressive Web App (PWA) für barrierefreie Navigation in Trier.**  
> **Volunteer, Open-Source Civic-Tech PWA for accessible navigation in Trier, Germany.**

---

## 🇩🇪 Deutsch — Projektübersicht & Gesellschaftlicher Nutzen

**Barrierefreies Trier** ist eine ehrenamtliche Open-Source-Initiative für Menschen mit Behinderungen sowie Seniorinnen und Senioren in der ältesten Stadt Deutschlands.

Historisches Kopfsteinpflaster, denkmalgeschützte Eingänge und temporäre Baustellen machen den Alltag in Trier oft unvorhersehbar. Diese Web-App bündelt offene OpenStreetMap-Daten, 12 Beispiel-Detailprofile mit echten Fotos & 3D-Eingangsvorschauen, eine KI-gestützte Sehhilfe mit Sprachausgabe sowie Community-Meldungen — **kostenlos, werbefrei, unabhängig von der Stadt Trier und ohne kommerzielle Karten-API-Schlüssel**.

### Kernfunktionen
1. **Interaktive Barrierefreiheits-Karte & Liste (`/`):**
   - OpenStreetMap via **Leaflet** & **MapLibre 3D** (zentriert auf Trier: `49.7596° N, 6.6441° E`).
   - Über 1.370 echte OpenStreetMap-Orte (`wheelchair=*`, ODbL) plus **12 Beispiel-Detailprofile** (*Porta Nigra*, *Rathaus Trier*, *Ausländerbehörde Trier*, *Trier Hauptbahnhof*, *Universität Trier*, *Klinikum Mutterhaus*, *Dom*, *Konstantinbasilika*, *Hauptmarkt*, *Kaiserthermen*, *Kurfürstliches Palais*, *Römerbrücke* — offen als Beispieldaten gekennzeichnet, nicht vor Ort geprüft).
   - Barrierearme Filter-Chips (orientiert an WCAG 2.2 AA & BITV 2.0): **Alle**, **Rollstuhlgerecht**, **Aufzug**, **Barrierefreies WC**, **Automatische Tür**, **Blindenfreundlich** + Volltextsuche.
   - Bewertungs-Badges mit Symbol, Text und klarer Kennzeichnung direkt neben der Zahl (`5/5 · Beispielbewertung – nicht verifiziert` bzw. `Community-Bewertung – nicht geprüft`) sowie Bodenbelags-Hinweise (z. B. *Glatt / Asphalt* vs. *Kopfsteinpflaster*).
2. **Ortsdetails, Echte Fotos & 3D-Ansicht (`/ort/[id]`):**
   - Klare Checkliste mit Symbol + Status + Screenreader-Text (`vorhanden` / `nicht vorhanden` / `unbekannt`) und transparenter Quellenangabe (`OpenStreetMap` vs. `Beispieldaten`).
   - Echte Wikimedia-Commons-Fotos + 360°-Links (Google Street View / Mapillary), echtes OpenStreetMap-3D-Gebäude (`MapLibre GL`) sowie schematisches 3D-Eingangsmodell mit Textalternative.
   - Optionale Live-Aufzugsdaten für `Trier Hbf` (DB FaSta Station `6264`) sowie Vorlesefunktion per **Web Speech API**.
3. **KI-Sehhilfe, Live-Untertitel & AAC (`/sehhilfe`):**
   - Hochkontrast-Ansicht mit großer Kamera-/Upload-Schaltfläche für Straßenschilder, Behörden-Aushänge oder Hauseingänge (explizite Einwilligung vor Upload, keine dauerhafte Bildspeicherung, klarer Sicherheitshinweis).
   - Serverseitige Analyse über **Gemini Vision API** (`@google/genai` mit automatischem Modell-Fallback und Rate-Limiting) sowie Offline-Demo-Szenen ohne API-Schlüssel.
   - Live-Untertitel mit Gesprächsmodus, AAC-Kommunikationstafel (offline-fähig) und Notfall-Info-Seite (`/notfall`, 112 / 110 / nora).
4. **Community-Meldungen (`/melden`):**
   - Neuen barrierefreien Ort in Trier anlegen oder temporäres Hindernis (Baustelle, defekter Aufzug, blockierter Gehweg) inkl. optionalem Foto melden.
   - Synchronisiert mit **Firebase Firestore** (ehrliche Statusanzeige bei Cloud-Ausfall / lokalem Fallback, Duplikat-Schutz und 15s Cooldown). Ein Foto wird nur bei erfolgreichem Cloud-Storage-Upload dauerhaft gespeichert; auf dem Spark-Plan bleibt es sonst eine lokale Vorschau, während der Textbericht gespeichert werden kann.
5. **Barrierefreiheit & Mehrsprachigkeit (orientiert an WCAG 2.2 AA & BITV 2.0):**
   - Standardsprache **Deutsch (`de-DE`)**, umschaltbar auf **Arabisch (`ar`, inkl. vollem RTL-Layout)**, **Englisch (`en`)** und **Ukrainisch (`uk`)**.
   - Große Tippflächen (`>= 44×44 px`), Tastatur-Skip-Links, skalierbare Schriftgröße bis **200 %**, **Hochkontrast-Modus**, **Dunkelmodus**, **Einfache Sprache** und **Ruhiger Modus**.
6. **Transparenz & Rechtliches (`/ueber`, `/barrierefreiheit`, `/impressum`, `/datenschutz`):**
   - Unabhängige ehrenamtliche Initiative (kein offizielles Angebot der Stadt Trier), ehrliche Erklärung zur Barrierefreiheit (`teilweise erfüllt`).

---

## 🇬🇧 English — Overview & Civic Impact

**Barrierefreies Trier** is a volunteer, open-source civic-tech Progressive Web App (PWA) designed to help wheelchair users, people with visual impairments, and older adults safely navigate the historic city of Trier, Germany.

### Technical Architecture

```text
barrierefreies-trier/
├── public/
│   ├── manifest.webmanifest          # Installable PWA manifest
│   ├── sw.js                         # App-shell cache; maps/APIs need a network
│   └── icons/                        # High-contrast PNG (192/512/180) & SVG icons
├── src/
│   ├── domain/                       # Pure TypeScript domain models & repository interface
│   │   ├── models/                   # TrierLocation, BarrierReport, NewLocationInput
│   │   └── repositories/             # AccessibilityRepository contract
│   ├── data/                         # Infrastructure & external integrations
│   │   ├── seed/                     # 12 pre-seeded example Trier detail profiles + demo alerts
│   │   ├── firebase/                 # Hybrid Firestore + localStorage fallback repository
│   │   └── services/                 # Web Speech API (de-DE / ar-SA / en-US / uk-UA)
│   ├── i18n/                         # German (default), Arabic (RTL), English, Ukrainian dictionaries
│   ├── context/                      # Locale, WCAG Accessibility, and Locations state
│   ├── components/                   # Leaflet/MapLibre maps, 3D previews, AI assistant, forms
│   └── app/                          # Next.js App Router pages & hardened API route handlers
├── docs/                             # Manual accessibility & community testing checklists
├── firestore.rules                   # Schema-validated Cloud Firestore Security Rules
└── storage.rules                     # Authenticated <=4MB image-only Storage Security Rules
```

### Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Maps:** Leaflet + React-Leaflet + MapLibre GL + OpenStreetMap / OpenFreeMap (zero paid map API keys)
- **Backend / Sync:** Firebase (Cloud Firestore, Anonymous Auth, optional Storage) with honest local fallback
- **AI Visual & Voice Assistant:** `@google/genai` (Gemini Vision API with automatic model fallback) + Browser Web Speech API
- **Transit (optional):** Deutsche Bahn FaSta API v2 (Station `6264` Trier Hbf live elevators)
- **PWA:** Web App Manifest (PNG + SVG icons) + Service Worker

---

## 🚀 Schnellstart / Quick Start

```bash
cd barrierefreies-trier
npm install
cp .env.example .env.local   # Optional: Firebase & GEMINI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Out-of-the-Box Ready:** The app works immediately **without** setting any API keys (using pre-seeded Trier locations, `localStorage` persistence, OpenStreetMap tiles, and local demo presets in KI-Sehhilfe). Add your Firebase keys and `GEMINI_API_KEY` to `.env.local` whenever you are ready to enable live cloud sync and real-time Gemini Vision analysis.

### Scripts
- `npm run dev` — Start local development server
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm test` — Run Vitest unit tests (OSM mapping, router profiles & edge weights, turn-by-turn guidance & vibration patterns, needs preferences, AAC local storage)
- `npm run test:a11y` — Run Playwright + `@axe-core/playwright` automated accessibility checks across main pages
- `npm run build` — Create production PWA build
- `npm run start` — Serve production build

---

## ♿ Accessibility Features

We build **Barrierefreies Trier** with **WCAG 2.2 Level AA** and **BITV 2.0** as our target (current status: *partially conformant* — see `/barrierefreiheit` for an honest list of known limitations):

- **Foundation & Personalization:** Semantic landmarks, skip links (`Zum Inhalt`, `Zur Karte`, `Zur Liste`), full keyboard navigation with visible dual-tone focus rings, `prefers-reduced-motion` and `forced-colors` support, text scaling up to `200%`, High Contrast & Dark modes, and the **"Meine Bedürfnisse"** profile panel (saved locally).
- **Wheelchair, E-Wheelchair & Rollator:** Configurable router profiles (`manual_wheelchair`, `e_wheelchair`, `rollator`) using OpenStreetMap surface, smoothness, incline, kerb, width, and steps tags. Missing tags are not treated as accessible. Results are suggestions, with an explicit disclaimer, a fallback-graph notice, and a no-route message. Place tables show `unbekannt` when a value is absent, and 3D entrances have a text alternative plus a skip control.
- **Blind & Low-Vision Users:** Equivalent text alternatives for maps (distance-sorted place list and step-by-step route text), turn-by-turn SpeechSynthesis guidance with optional clock-face directions and voice/speed/language pickers, optional `navigator.vibrate` haptic cues, OSM tactile/acoustic crossing layer, and **KI-Sehhilfe** (3 modes, explicit safety notice, explicit consent before sending a photo to Google, and follow-up questions).
- **Deaf & Hard-of-Hearing Users:** Visual and optional haptic cues alongside audio cues, WebVTT captions & full text transcript for the 3D audio walking tour, upgraded **Live Captions** (4 font sizes, fullscreen, pause/clear, split-screen Conversation Mode with 180° reply rotation, local-only transcript save/delete), an honest **DGS** video slot (not yet available, no fake content), and a concise **Emergency Info** page (`/notfall`: `112`, `110`, and the official German `nora` app).
- **People with Speech Impairments (AAC):** Offline-capable AAC board with 6 categories (`Behörde`, `Arzt/Apotheke`, `Bus & Bahn`, `Einkaufen`, `Notfall`, `Smalltalk`), full-screen Show Card mode, Type-to-Speak with word suggestions, custom phrase add/edit/reorder/delete (local storage), and an editable Personal Emergency Card.
- **Older Adults & Plain Language:** **"Einfache Sprache"** toggle (shorter sentences across main screens in DE/EN/AR/UK), **Calm Mode** (`Ruhiger Modus`: larger buttons, fewer elements, no auto-motion), and clear confirmations with **Undo** (`Rückgängig`).

## 🧪 How We Test

- **Unit Tests (`Vitest`):** `npm test` runs 30 unit tests covering Overpass-to-Place mapping, router profiles and edge-weight limits, unknown-surface handling, Dijkstra routing avoiding steps/cobblestone, turn-by-turn text generation, vibration-pattern mapping, needs defaults, AAC local storage CRUD, and API rate limiting.
- **Automated Accessibility & E2E Audits (`Playwright` + `axe-core`):** `npm run test:a11y` runs 13 automated checks across `/` (DE and AR RTL + Route result + Display & Aid menu), `/ort/porta-nigra`, `/sehhilfe` (vision/captions/AAC tabs), `/melden` (including empty-submit validation alert), `/notfall`, `/barrierefreiheit`, `/ueber`, `/impressum`, and `/datenschutz` for zero critical or serious WCAG 2.2 AA violations.
- **Manual & Community Testing Checklists:** See [`docs/accessibility-testing.md`](docs/accessibility-testing.md) (keyboard-only, NVDA, VoiceOver, TalkBack, 200% zoom, high contrast, reduced motion) and [`docs/community-testing-checklist.md`](docs/community-testing-checklist.md) (wheelchair, blind/low-vision, elderly, and non-map-savvy testers).

---

## 🤝 Mitmachen / Contributing

Contributions from Trier residents, accessibility advocates, students, and open-source developers are warmly welcome. Licensed under the MIT License.
