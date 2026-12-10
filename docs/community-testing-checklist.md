# Community-Testleitfaden — Barrierefreies Trier

> **Status:** Vorbereitet für reale Nutzertests in Trier — **noch nicht durchgeführt**.  
> **Hinweis:** *Barrierefreies Trier* ist eine unabhängige, ehrenamtliche Open-Source-Initiative und kein offizielles Angebot der Stadt Trier.

Dieser kurze Praxisleitfaden unterstützt 20–30-minütige Testgespräche mit echten Nutzerinnen und Nutzern in Trier. Ziel ist es, echte Hürden zu entdecken — nicht die App zu „verteidigen“.

---

## Vor dem Test: Einwilligung & Datenschutz
- [ ] **Einwilligung:** Die teilnehmende Person wurde informiert, dass die Teilnahme freiwillig ist und jederzeit abgebrochen werden kann.
- [ ] **Keine Pflicht-Registrierung:** Es werden keine Konten angelegt und keine Ausweisdaten verlangt.
- [ ] **Datenschutz:** Feedback wird anonym oder nur mit ausdrücklicher Zustimmung mit Namen notiert. Keine Fotos/Videos ohne separate, klare Zustimmung.
- [ ] **Rollenklärung:** Die beobachtende Person erklärt, dass sie *zuschaut und notiert*, die App aber nicht „vorführt“ oder für die Person bedient.
- [ ] **Sicherheit:** Automatisch berechnete Routen und Beispieldaten sind **nicht** als alleinige Grundlage für reale Fahrten zu nutzen. Tests finden idealerweise an einem sicheren Ort (Tisch, Rollstuhl-Arbeitsplatz, Café) statt — nicht mitten im Straßenverkehr.
- [ ] **Offline/PWA:** Ohne Netz funktionieren Karte, Routing und OSM-Abfragen nicht; AAC und lokal gespeicherte Einstellungen können offline weiterlaufen. Install-Icons sind PNG vorhanden — Installierbarkeit kurz prüfen, ohne „voll offline“ zu versprechen.

---

## Grundregeln für jedes Testgespräch
- **Keine Prüfungsatmosphäre:** Nicht der Mensch wird getestet, sondern die Website.
- **Laut denken lassen:** Bitten Sie die Person zu sagen, was sie erwartet, bevor sie klickt.
- **Nicht beeinflussen:** Keine Hinweise wie „klicken Sie hier“ oder „die Route ist sicher“. Nur beobachten und bei totalem Stillstand ggf. die nächste Aufgabe nennen.
- **Keine Daten sammeln:** Es werden keine personenbezogenen Daten benötigt; Feedback kann anonym notiert oder per E-Mail an `ahmad.s.alhalwany@gmail.com` bzw. über GitHub Issues eingereicht werden.
- **Probleme dokumentieren:** Notieren Sie Ort (URL), Sprache, Gerät, was erwartet wurde und was passierte — ohne Beschönigung.

---

## 1. Checkliste: Rollstuhlnutzer:in (Wheelchair User)
- [ ] **Profil einstellen:** Findet die Person im Menü „Ansicht & Hilfe“ → „Meine Bedürfnisse“ das Profil *Rollstuhl* oder *E-Rollstuhl*?
- [ ] **Orte filtern:** Ist sofort klar, welche Orte aus **OpenStreetMap** stammen und welche **Beispieldaten** (nicht vor Ort geprüft) sind?
- [ ] **Detailansicht (`/ort/trier-hauptbahnhof` & `/ort/porta-nigra`):** Sind Angaben zu Stufen, Rampe, Türbreite, Aufzug, WC und fehlenden Werten („unbekannt“) klar unterscheidbar? Ist „Beispielmaß – nicht vor Ort gemessen“ bei Demo-Profilen erkennbar?
- [ ] **Routenplaner (A → B):** Kann die Person eine Route (z. B. Porta Nigra → Hauptbahnhof) berechnen, Kopfsteinpflaster/Treppen ausschließen und den Hinweis zur Routenverlässlichkeit / unvollständigen Kartendaten verstehen?
- [ ] **Hindernis melden (`/melden`):** Ist klar, dass die Meldung *nicht* automatisch an die Stadt Trier geht? Funktioniert das Absenden am Smartphone mit einer Hand? Bei Foto: ist klar, ob Upload oder nur lokale Vorschau?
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

## 4. Checkliste: Person mit anderer Mobilitätseinschränkung / ohne Karten-Erfahrung
- [ ] **Navigation ohne Zoom-Stress:** Kann die Person auch ohne die interaktive Karte (nur über Suche + Ortsliste) einen Ort wie das Rathaus Trier finden?
- [ ] **Verständnis der Symbole:** Versteht die Person ohne Erklärung die Bedeutung von `✓`, `~`, `✗`, `!` und `Beispielbewertung – nicht verifiziert`?
- [ ] **Adresssuche im Routenplaner:** Gelingt es, Start oder Ziel über die Textsuche (Nominatim) einzugeben, statt auf die Karte zu tippen?
- [ ] **Fehler- und Ladezustände:** Weiß die Person bei einer leeren Suche oder fehlenden Eingabe im Meldeformular genau, was als Nächstes zu tun ist?
- [ ] **Zurück-Orientierung:** Findet die Person von einer Detailseite (`/ort/...`) oder Unterseite (`/melden`, `/sehhilfe`) problemlos zurück zur Startseite?

---

## Nach dem Test
- [ ] Danke sagen und erklären, dass Feedback die App verbessert.
- [ ] Notizen zeitnah in ein Issue oder eine anonyme Zusammenfassung übertragen.
- [ ] **Keine erfundenen Erfolge:** Nur dokumentieren, was wirklich beobachtet wurde.

---

## Rückmeldung einreichen (ohne Registrierung)
- **E-Mail:** `ahmad.s.alhalwany@gmail.com`
- **GitHub Issues:** https://github.com/ahmad-alhalwany/barrierefreies-trier/issues
