# Manual Accessibility Testing Checklist — Barrierefreies Trier

Target standard: **WCAG 2.2 Level AA** and **BITV 2.0**.  
Use this checklist alongside our automated Playwright + `axe-core` suite (`npm run test:a11y`) and Vitest unit tests (`npm test`).

---

## 1. Keyboard-Only Navigation (No Mouse / Touchpad)
- [ ] **Skip links:** Press `Tab` from the top of `/` and verify `"Zum Inhalt"`, `"Zur Karte"`, and `"Zur Liste"` appear clearly and move focus to the expected landmarks.
- [ ] **Focus visibility:** Every button, link, input, select, and tab shows a dual-tone focus ring with ≥ 3:1 contrast in Light, Dark, and High Contrast modes.
- [ ] **No keyboard traps:** Tab through the header, filters, Leaflet 2D map, MapLibre 3D view, and footer without getting stuck.
- [ ] **Modals & overlays:**
  - Open `"Meine Bedürfnisse"`, tab through all options (focus stays trapped inside), press `Escape`, and verify focus returns to the trigger button.
  - Open AAC `"Karte groß zeigen"` and Live Captions `"Vollbild"`, press `Escape`, and verify focus returns to the trigger button.
- [ ] **3D entrance skip:** On `/ort/porta-nigra`, activate `"3D-Vorschau überspringen"` and confirm focus jumps past the 3D canvas to `#after-entrance-3d`.
- [ ] **Forms:** Submit `/melden` with empty required fields and confirm focus/screen-reader alert announces the error summary and `aria-describedby` field errors.

---

## 2. Screen Reader — NVDA (Windows + Firefox / Chrome)
- [ ] **Landmarks & headings:** Open NVDA Elements List (`NVDA+F7`) on `/`, `/ort/porta-nigra`, `/sehhilfe`, `/melden`, `/notfall`, `/barrierefreiheit`: verify `<header>`, `<nav>`, `<main>`, `<footer>`, and exactly one `<h1>` per page.
- [ ] **Feature chips:** Verify chips read both feature name and availability state (e.g. `"Aufzug: nicht vorhanden"`), never color alone.
- [ ] **Map text alternative:** Verify the place list can be sorted by distance (`"Nach Entfernung sortieren"`) and every place card exposes name, source (`OpenStreetMap` / `Detailprofil`), and status.
- [ ] **Route planner:** Compute `Porta Nigra → Trier Hauptbahnhof` and verify the step-by-step text list, incline/surface warnings, and live region (`aria-live="polite"`) announce cleanly.
- [ ] **KI-Sehhilfe (`/sehhilfe`):** Verify safety notice is announced, consent checkbox is required before Google upload, and results + follow-up answers announce in the live region.

---

## 3. Screen Reader — VoiceOver (iOS Safari)
- [ ] **Touch targets:** Swipe through header controls, filters, AAC cards, and bottom nav; verify all targets are comfortable (`≥ 44×44 px`, `≥ 52 px` in Calm Mode).
- [ ] **Arabic RTL (`العربية`):** Switch to Arabic, verify `dir="rtl"` and `lang="ar"`, swipe order matches right-to-left reading order, and VoiceOver switches to an Arabic voice.
- [ ] **AAC board (`/sehhilfe` → Speech tab):** Verify category tabs, Emergency Card (`"Ich kann nicht sprechen..."`), Show Card modal, and custom phrase add/delete/undo work with VoiceOver.

---

## 4. Screen Reader — TalkBack (Android Chrome)
- [ ] **Turn-by-turn guidance & haptics:** Start step-by-step route guidance and verify SpeechSynthesis + optional `navigator.vibrate` haptic cues work without overlapping TalkBack confusingly.
- [ ] **Live Captions (`/sehhilfe` → Hearing tab):** Test Conversation Mode split screen, 180° reply rotation, and local transcript save/delete + Undo.
- [ ] **Emergency page (`/notfall`):** Verify `tel:112`, `tel:110`, and the external `nora` link are clearly labeled and operable.

---

## 5. Zoom 200% & 320 px Reflow
- [ ] Set browser zoom to **200%** (or set Text Size to `200%`) at `1280px` width and test at `320px` viewport width on `/`, `/ort/porta-nigra`, `/sehhilfe`, `/melden`, `/notfall`, and `/barrierefreiheit`.
- [ ] Confirm **zero horizontal scrolling** (`document.documentElement.scrollWidth <= window.innerWidth`), no clipped text, and no overlapping buttons.

---

## 6. High Contrast, Dark Mode & Forced Colors
- [ ] Toggle **High Contrast** (`Hoher Kontrast`) and **Dark Mode** (`Dunkelmodus`): verify readable text, borders, form inputs, and badges.
- [ ] Enable **Windows High Contrast / Forced Colors** and verify focus rings, buttons, and selected states remain distinguishable without relying on background colors alone.

---

## 7. Reduced Motion & Calm Mode
- [ ] Enable OS `prefers-reduced-motion: reduce` (or toggle **Ruhiger Modus** in the header).
- [ ] Verify CSS animations/transitions stop, 3D auto-rotation does not run automatically, and secondary header clutter hides cleanly in Calm Mode.
