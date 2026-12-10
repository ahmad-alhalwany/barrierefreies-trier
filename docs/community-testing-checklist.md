# Community-Testleitfaden — Barrierefreies Trier

> **Status:** Vorbereitet für reale Nutzertests in Trier — **noch nicht durchgeführt**.  
> **Hinweis:** *Barrierefreies Trier* ist eine unabhängige, ehrenamtliche Open-Source-Initiative und kein offizielles Angebot der Stadt Trier.

Dieser kurze Praxisleitfaden unterstützt 20–30-minütige Testgespräche mit echten Nutzerinnen und Nutzern in Trier. Ziel ist es, echte Hürden zu entdecken — nicht die App zu „verteidigen“.

---

## Grundregeln für jedes Testgespräch
- **Keine Prüfungsatmosphäre:** Nicht der Mensch wird getestet, sondern die Website.
- **Laut denken lassen:** Bitten Sie die Person zu sagen, was sie erwartet, bevor sie klickt.
- **Keine Daten sammeln:** Es werden keine personenbezogenen Daten benötigt; Feedback kann anonym notiert oder per E-Mail an `ahmad.s.alhalwany@gmail.com` bzw. über GitHub Issues eingereicht werden.

---

## 1. Checkliste: Rollstuhlnutzer:in (Wheelchair User)
- [ ] **Profil einstellen:** Findet die Person im Menü „Ansicht & Hilfe“ → „Meine Bedürfnisse“ das Profil *Rollstuhl* oder *E-Rollstuhl*?
- [ ] **Orte filtern:** Ist sofort klar, welche Orte aus **OpenStreetMap** stammen und welche **Beispieldaten** (nicht vor Ort geprüft) sind?
- [ ] **Detailansicht (`/ort/trier-hauptbahnhof` & `/ort/porta-nigra`):** Sind Angaben zu Stufen, Rampe, Türbreite, Aufzug, WC und fehlenden Werten („unbekannt“) klar unterscheidbar?
- [ ] **Routenplaner (A → B):** Kann die Person eine Route (z. B. Porta Nigra → Hauptbahnhof) berechnen, Kopfsteinpflaster/Treppen ausschließen und den Hinweis zur Routenverlässlichkeit verstehen?
- [ ] **Hindernis melden (`/melden`):** Ist klar, dass die Meldung *nicht* automatisch an die Stadt Trier geht? Funktioniert das Absenden am Smartphone mit einer Hand?
- [ ] **Offene Frage:** *Welche Information fehlt Ihnen vor einem Besuch in der Trierer Innenstadt am meisten?*

---

## 2. Checkliste: Blinde / sehbehinderte Person (Blind / Low-Vision User)
- [ ] **Einstieg & Skip-Links:** Sind die Sprunglinks („Zum Inhalt“, „Zur Karte“, „Zur Liste“) mit Tastatur / Screenreader (NVDA, VoiceOver oder TalkBack) sofort erreichbar?
- [ ] **Karten-Alternative:** Kann die Person die Liste nach Entfernung sortieren und alle Merkmale (`vorhanden` / `nicht vorhanden`) ohne Farbe und ohne Karte erfassen?
- [ ] **Routen-Textliste & Sprachführung:** Sind die Schritt-für-Schritt-Anweisungen, Uhrzeit-Richtungen („bei 2 Uhr“) und Hinweise auf taktile Querungen verständlich?
- [ ] **Sehbehinderung (Low Vision):** Funktionieren **Hochkontrast**, **Dunkelmodus** und **Textgröße bis 200 %** ohne abgeschnittene Texte oder horizontales Scrollen?
- [ ] **KI-Sehhilfe (`/sehhilfe`):** Ist der Sicherheitshinweis klar? Ist die Einwilligung vor dem Hochladen verständlich und per Tastatur/Screenreader bedienbar?
- [ ] **Offene Frage:** *An welcher Stelle war die Ansage zu lang, unklar oder doppelt?*

---

## 3. Checkliste: Ältere Person (Elderly User)
- [ ] **Orientierung auf der Startseite:** Versteht die Person innerhalb von 10 Sekunden, wofür die Seite gedacht ist?
- [ ] **Einfache Sprache & Ruhiger Modus:** Findet die Person im Menü „Ansicht & Hilfe“ die Schalter *Einfache Sprache* und *Ruhiger Modus* — und machen diese die Seite spürbar angenehmer?
- [ ] **Lesbarkeit & Tippflächen:** Sind Schriftgröße, Kontrast und Abstände zwischen Schaltflächen am Smartphone angenehm zu treffen?
- [ ] **Route drucken / teilen:** Ist die Textliste der Route leicht lesbar und druckbar?
- [ ] **Notfall-Seite (`/notfall`):** Sind 112, 110 und der Hinweis auf die *nora*-Notruf-App schnell auffindbar und beruhigend formuliert?
- [ ] **Offene Frage:** *Welcher Begriff wirkte zu technisch oder unverständlich?*

---

## 4. Checkliste: Person ohne Erfahrung mit digitalen Karten (Unfamiliar with Digital Maps)
- [ ] **Navigation ohne Zoom-Stress:** Kann die Person auch ohne die interaktive Karte (nur über Suche + Ortsliste) einen Ort wie das Rathaus Trier finden?
- [ ] **Verständnis der Symbole:** Versteht die Person ohne Erklärung die Bedeutung von `✓`, `~`, `✗`, `!` und `Beispiel: 5/5`?
- [ ] **Adresssuche im Routenplaner:** Gelingt es, Start oder Ziel über die Textsuche (Nominatim) einzugeben, statt auf die Karte zu tippen?
- [ ] **Fehler- und Ladezustände:** Weiß die Person bei einer leeren Suche oder fehlenden Eingabe im Meldeformular genau, was als Nächstes zu tun ist?
- [ ] **Zurück-Orientierung:** Findet die Person von einer Detailseite (`/ort/...`) oder Unterseite (`/melden`, `/sehhilfe`) problemlos zurück zur Startseite?

---

## Rückmeldung einreichen (ohne Registrierung)
- **E-Mail:** `ahmad.s.alhalwany@gmail.com`
- **GitHub Issues:** https://github.com/ahmad-alhalwany/barrierefreies-trier/issues
