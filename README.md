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
- `npm run build` — Create production PWA build
- `npm run start` — Serve production build

---

## 🤝 Mitmachen / Contributing

Contributions from Trier residents, accessibility advocates, students, and open-source developers are warmly welcome. Licensed under the MIT License.
