# Barrierefreies Trier — Barrier-Free Trier 🏛️♿

> **Gemeinnützige Open-Source Progressive Web App (PWA) für barrierefreie Navigation in Trier.**  
> **Non-Profit, Open-Source Civic-Tech PWA for accessible navigation in Trier, Germany.**

---

## 🇩🇪 Deutsch — Projektübersicht & Gesellschaftlicher Nutzen

**Barrierefreies Trier** ist eine ehrenamtliche, gemeinnützige Open-Source-Initiative für Menschen mit Mobilitätseinschränkungen, blinde und sehbehinderte Menschen sowie Seniorinnen und Senioren in der ältesten Stadt Deutschlands.

Historisches Kopfsteinpflaster, denkmalgeschützte Eingänge und temporäre Baustellen machen den Alltag in Trier oft unvorhersehbar. Diese Web-App bündelt verlässliche Zugänglichkeitsdaten, interaktive 3D-Eingangsvorschauen, eine KI-gestützte Sehhilfe mit deutscher Sprachausgabe sowie Community-Meldungen — **kostenlos, werbefrei und ohne kommerzielle Karten-API-Schlüssel**.

### Kernfunktionen (MVP)
1. **Interaktive Barrierefreiheits-Karte & Liste (`/`):**
   - OpenStreetMap via **Leaflet** (zentriert auf Trier: `49.7596° N, 6.6441° E`).
   - 6 realitätsnah vorbefüllte Trierer Schlüsselorte: *Porta Nigra*, *Rathaus Trier*, *Ausländerbehörde Trier*, *Trier Hauptbahnhof*, *Universität Trier* und *Klinikum Mutterhaus*.
   - Barrierearme Filter-Chips (orientiert an WCAG 2.1 AA): **Alle**, **Rollstuhlgerecht**, **Aufzug**, **Blindenfreundlich** + Volltextsuche.
   - Farbcodierte Bewertungs-Badges (1–5) sowie Bodenbelags-Hinweise (z. B. *Glatt / Asphalt* vs. *Kopfsteinpflaster*).
2. **Ortsdetails & Interaktive 3D-Eingangsvorschau (`/ort/[id]`):**
   - Klare Checkliste (Grün/Bernstein/Rot) für Rampe, Aufzug, barrierefreies WC und Blindenleitsystem.
   - Interaktives, drehbares **3D-Eingangsmodell** mit anklickbaren Barrieren-Hotspots (Stufenanzahl, Rampensteigung, Türbreite, Bodenbelag) sowie Ansichten-Galerie.
   - Vorlesefunktion per **Web Speech API**.
3. **KI-Sehhilfe & Vorlese-Assistent (`/sehhilfe`):**
   - Hochkontrast-Ansicht mit großer Kamera-/Upload-Schaltfläche für Straßenschilder, Behörden-Aushänge oder Hauseingänge.
   - Serverseitige Analyse über **Gemini Vision API** (`@google/genai` / `gemini-4-hydrogen`) mit automatischem Offline-Demo-Fallback, falls kein `GEMINI_API_KEY` gesetzt ist.
   - Deutsche Sprachausgabe (`de-DE`) mit einstellbarer Sprechgeschwindigkeit.
4. **Community-Meldungen (`/melden`):**
   - Neuen barrierefreien Ort in Trier anlegen oder temporäres Hindernis (Baustelle, defekter Aufzug, blockierter Gehweg) melden.
   - Synchronisiert automatisch mit **Firebase Firestore** (und funktioniert im Offline-/Lokalmodus nahtlos über `localStorage`).
5. **Barrierefreiheit & Mehrsprachigkeit (orientiert an den WCAG 2.1 AA-Richtlinien / built along WCAG 2.1 AA guidelines):**
   - Standardsprache **Deutsch (`de-DE`)**, umschaltbar auf **Arabisch (`ar`, inkl. vollem RTL-Layout)**, **Englisch (`en`)** und **Ukrainisch (`uk`)**.
   - Große Tippflächen (`>= 48×48 px`), Tastatur-Skip-Link, skalierbare Schriftgröße (`A / A+ / A++`) und optionaler **Hochkontrast-Modus**.
6. **Über das Projekt (`/ueber`):**
   - Transparente Darstellung der gemeinnützigen, offenen Civic-Tech-Mission.

---

## 🇬🇧 English — Overview & Civic Impact

**Barrierefreies Trier** is a voluntary, non-profit, open-source civic-tech Progressive Web App (PWA) designed to help wheelchair users, people with visual impairments, and older adults safely navigate the historic city of Trier, Germany.

### Technical Architecture

```text
barrierefreies-trier/
├── public/
│   ├── manifest.webmanifest          # Installable PWA manifest
│   ├── sw.js                         # Offline-capable service worker
│   └── icons/                        # High-contrast SVG icons
├── src/
│   ├── domain/                       # Pure TypeScript domain models & repository interface
│   │   ├── models/                   # TrierLocation, BarrierReport, NewLocationInput
│   │   └── repositories/             # AccessibilityRepository contract
│   ├── data/                         # Infrastructure & external integrations
│   │   ├── seed/                     # 6 pre-seeded key Trier locations + active alerts
│   │   ├── firebase/                 # Hybrid Firestore + localStorage fallback repository
│   │   └── services/                 # Web Speech API (de-DE / ar-SA / en-US)
│   ├── i18n/                         # German (default), Arabic (RTL), and English dictionaries
│   ├── context/                      # Locale, WCAG Accessibility, and Locations state
│   ├── components/                   # Leaflet map, 3D entrance preview, AI assistant, forms
│   └── app/                          # Next.js App Router pages & /api/vision route handler
└── firestore.rules                   # Schema-validated Cloud Firestore Security Rules
```

### Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Maps:** Leaflet + React-Leaflet + OpenStreetMap (zero paid API keys required)
- **Backend / Sync:** Firebase (Cloud Firestore, Anonymous Auth, Storage) with automatic local fallback
- **AI Visual & Voice Assistant:** `@google/genai` (`gemini-4-hydrogen`) + Browser Web Speech API (`de-DE`)
- **PWA:** Web App Manifest + Service Worker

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
- **Wheelchair, E-Wheelchair & Rollator:** Configurable router profiles (`manual_wheelchair`, `e_wheelchair`, `rollator`) driven by real OpenStreetMap surface, smoothness, incline, kerb, width, and steps tags, avoid-list toggles, structured text directions, honest place mobility tables (`unbekannt` when missing), and text alternatives + skip button for 3D entrances.
- **Blind & Low-Vision Users:** Equivalent text alternatives for maps (distance-sorted place list and step-by-step route text), turn-by-turn SpeechSynthesis guidance with optional clock-face directions and voice/speed/language pickers, optional `navigator.vibrate` haptic cues, OSM tactile/acoustic crossing layer, and **KI-Sehhilfe** (3 modes, explicit safety notice, explicit consent before sending a photo to Google, and follow-up questions).
- **Deaf & Hard-of-Hearing Users:** Visual and optional haptic cues alongside audio cues, WebVTT captions & full text transcript for the 3D audio walking tour, upgraded **Live Captions** (4 font sizes, fullscreen, pause/clear, split-screen Conversation Mode with 180° reply rotation, local-only transcript save/delete), an honest **DGS** video slot (not yet available, no fake content), and a concise **Emergency Info** page (`/notfall`: `112`, `110`, and the official German `nora` app).
- **People with Speech Impairments (AAC):** Offline-capable AAC board with 6 categories (`Behörde`, `Arzt/Apotheke`, `Bus & Bahn`, `Einkaufen`, `Notfall`, `Smalltalk`), full-screen Show Card mode, Type-to-Speak with word suggestions, custom phrase add/edit/reorder/delete (local storage), and an editable Personal Emergency Card.
- **Older Adults & Plain Language:** **"Einfache Sprache"** toggle (shorter sentences across main screens in DE/EN/AR/UK), **Calm Mode** (`Ruhiger Modus`: larger buttons, fewer elements, no auto-motion), and clear confirmations with **Undo** (`Rückgängig`).

## 🧪 How We Test

- **Unit Tests (`Vitest`):** `npm test` verifies Overpass-to-Place mapping, router profiles and edge-weight limits, Dijkstra routing avoiding steps/cobblestone, turn-by-turn text generation, vibration-pattern mapping, needs defaults, and AAC local storage CRUD.
- **Automated Accessibility Audits (`Playwright` + `axe-core`):** `npm run test:a11y` checks the main pages (`/` in DE and AR RTL, `/ort/porta-nigra`, `/sehhilfe` vision/captions/AAC tabs, `/melden`, `/notfall`, `/barrierefreiheit`) for zero critical or serious WCAG 2.2 AA violations.
- **Manual Testing Checklist:** See [`docs/accessibility-testing.md`](docs/accessibility-testing.md) for our structured manual checklist covering keyboard-only navigation, NVDA (Windows), VoiceOver (iOS), TalkBack (Android), 200% zoom/320 px reflow, high contrast, and reduced motion.

---

## 🤝 Mitmachen / Contributing

Contributions from Trier residents, accessibility advocates, students, and open-source developers are warmly welcome. Licensed under the MIT License.
