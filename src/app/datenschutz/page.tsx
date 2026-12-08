import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutz — Barrierefreies Trier",
};

export default function DatenschutzPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="break-words rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
          Datenschutzerklärung
        </h1>
        <p className="mt-2 rounded-xl border border-amber-500 bg-amber-50 p-3 text-xs font-bold text-amber-950">
          Technische Übersicht auf Basis des Quellcodes mit Platzhaltern – bitte
          vor dem produktiven Betrieb rechtlich prüfen und vervollständigen.
        </p>

        <div className="mt-6 space-y-6 text-base text-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              1. Verantwortliche Stelle
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"[NAME]\n[ADRESSE]\n[PLZ / ORT]\nE-Mail: [E-MAIL]"}
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              2. Hosting (Vercel)
            </h2>
            <p className="mt-2">
              Diese Web-Anwendung wird über <strong>Vercel</strong> bereitgestellt.
              Beim Aufruf der Seiten fallen technisch notwendige
              Verbindungsdaten (z. B. IP-Adresse, Zeitpunkt der Anfrage,
              Browser-Header) in den Server-Logs des Hosting-Anbieters an.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              3. Lokale Speicherung im Browser (localStorage & Browser-APIs)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>localStorage:</strong> Speichert Spracheinstellung,
                Kontrast-/Textgrößen-Einstellungen sowie im lokalen Demo-Modus
                eingetragene Orte, Hindernismeldungen und Status-Änderungen.
              </li>
              <li>
                <strong>Standort (Geolocation API):</strong> Wird nur abgerufen,
                wenn Sie aktiv auf die GPS-/Standort-Schaltfläche klicken.
              </li>
              <li>
                <strong>Sprachausgabe & Spracherkennung (Web Speech API):</strong>{" "}
                Vorlesefunktionen und Live-Untertitel nutzen die im Browser bzw.
                Betriebssystem integrierte Sprachschnittstelle.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              4. Datenbank & Authentifizierung (Firebase)
            </h2>
            <p className="mt-2">
              Sofern Firebase-Umgebungsvariablen konfiguriert sind, nutzt die
              Anwendung <strong>Google Firebase Cloud Firestore</strong> zum
              Abrufen und Speichern von Orten und Hindernismeldungen sowie{" "}
              <strong>Firebase Anonymous Authentication</strong> (anonyme
              Nutzer-ID ohne Registrierung) beim Absenden neuer Einträge. Ohne
              Firebase-Konfiguration verbleiben Eingaben lokal im Browser.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              5. KI-Bildanalyse (Google Gemini API)
            </h2>
            <p className="mt-2">
              Wenn Sie in der Funktion „KI-Sehhilfe“ aktiv ein Foto aufnehmen
              oder hochladen und serverseitig ein API-Schlüssel konfiguriert
              ist, wird das Bild über den Server-Endpunkt{" "}
              <code>/api/vision</code> an die <strong>Google Gemini API</strong>{" "}
              übermittelt, um sichtbaren Text und Hindernisse auszuwerten. Bei
              Nutzung der Beispiel-Szenen oder ohne API-Schlüssel erfolgt keine
              Übermittlung an Gemini.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              6. Karten- und Wetterdienste (OpenStreetMap, OpenFreeMap, Overpass, Open-Meteo)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>OpenStreetMap & OpenFreeMap:</strong> Dein Browser lädt
                Kartenkacheln (2D via <code>tile.openstreetmap.org</code>, 3D
                via <code>tiles.openfreemap.org</code>) direkt von den
                jeweiligen Tile-Servern; dabei wird technisch die IP-Adresse
                übermittelt.
              </li>
              <li>
                <strong>Overpass API:</strong> Serverseitiger Abruf über{" "}
                <code>/api/trier-osm</code> für öffentliche barrierefreie WCs
                und Behindertenparkplätze in Trier.
              </li>
              <li>
                <strong>Open-Meteo:</strong> Serverseitiger Abruf über{" "}
                <code>/api/trier-live</code> für aktuelle Wetterdaten der festen
                Trier-Koordinaten (ohne Weitergabe von Nutzer-Standorten).
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              7. Ihre Rechte & Kontakt
            </h2>
            <p className="mt-2">
              {"[ERGÄNZENDE RECHTLICHE HINWEISE ZU BETROFFENENRECHTEN / BESCHWERDERECHT]\nKontakt: [E-MAIL]"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
