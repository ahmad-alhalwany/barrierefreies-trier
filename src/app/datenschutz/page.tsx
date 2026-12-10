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

        <div className="mt-6 space-y-6 text-base text-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              1. Verantwortliche Stelle
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"Ahmad Alhalwany\nE-Mail: ahmad.s.alhalwany@gmail.com"}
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
              3. Cookies, lokale Speicherung & Browser-APIs
            </h2>
            <p className="mt-2">
              Diese Anwendung setzt <strong>keine Werbe-, Analyse- oder Tracking-Cookies</strong>.
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>localStorage:</strong> Speichert Spracheinstellung,
                Kontrast-/Textgrößen-Einstellungen, persönliche Bedürfnisse,
                AAC-Sätze, optional gespeicherte Live-Untertitel sowie im lokalen
                Demo-Modus eingetragene Orte, Hindernismeldungen und Status-Änderungen.
              </li>
              <li>
                <strong>Standort (Geolocation API):</strong> Wird nur abgerufen,
                wenn Sie aktiv auf die GPS-/Standort-Schaltfläche klicken und
                der Freigabe zustimmen.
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
            <p className="mt-2">
              Optionale Fotos zu Hindernismeldungen werden nur dann dauerhaft in{" "}
              <strong>Firebase Cloud Storage</strong> gespeichert, wenn der
              Upload technisch gelingt. Auf dem kostenlosen Spark-Plan oder bei
              fehlender Storage-Konfiguration bleibt ein Foto lediglich als{" "}
              <strong>lokale Vorschau im Browser</strong>; der Textbericht kann
              dennoch in Firestore gespeichert werden. Die Oberfläche kennzeichnet
              Upload-Erfolg und -Fehler getrennt.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              5. KI-Bildanalyse (Google Gemini API)
            </h2>
            <p className="mt-2">
              Wenn Sie in der Funktion „KI-Sehhilfe“ aktiv ein Foto aufnehmen
              oder hochladen, der Übermittlung ausdrücklich zustimmen und
              serverseitig ein API-Schlüssel konfiguriert ist, wird das Bild
              über den Server-Endpunkt <code>/api/vision</code> an die{" "}
              <strong>Google Gemini API</strong> übermittelt, um sichtbaren Text
              und Hindernisse auszuwerten.{" "}
              <strong>
                Hochgeladene Fotos werden von dieser Anwendung nicht dauerhaft
                gespeichert
              </strong>
              , sondern nur für die unmittelbare Anfrage verarbeitet und danach
              verworfen. Bei Nutzung der Beispiel-Szenen oder ohne
              API-Schlüssel erfolgt keine Übermittlung an Gemini.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              6. Karten-, Such- und Wetterdienste (OpenStreetMap, OpenFreeMap, Overpass, Nominatim, Open-Meteo)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>OpenStreetMap & OpenFreeMap:</strong> Ihr Browser lädt
                Kartenkacheln (2D via <code>tile.openstreetmap.org</code>, 3D
                via <code>tiles.openfreemap.org</code>) direkt von den
                jeweiligen Tile-Servern; dabei wird technisch die IP-Adresse
                übermittelt.
              </li>
              <li>
                <strong>Nominatim (Adresssuche):</strong> Wenn Sie im
                Routenplaner eine Adresse suchen, wird die Suchanfrage über die
                OpenStreetMap-Nominatim-API (<code>nominatim.openstreetmap.org</code>)
                auf Trier begrenzt aufgelöst.
              </li>
              <li>
                <strong>Overpass API:</strong> Serverseitiger Abruf über{" "}
                <code>/api/trier-osm</code>, <code>/api/trier-osm-places</code>{" "}
                und <code>/api/trier-osm-orientation</code> für öffentliche
                Barrierefreiheitsdaten in Trier.
              </li>
              <li>
                <strong>Open-Meteo:</strong> Serverseitiger Abruf über{" "}
                <code>/api/trier-live</code> für aktuelle Wetterdaten der festen
                Trier-Koordinaten (ohne Weitergabe von Nutzer-Standorten).
              </li>
              <li>
                <strong>Wikimedia Commons / Wikipedia:</strong> Serverseitiger
                Abruf von Vorschaubild-Metadaten über{" "}
                <code>/api/wikimedia-photo</code>; beim Anzeigen echter
                Gebäudefotos lädt Ihr Browser die Bilddatei von{" "}
                <code>thumb.wikimedia.org</code>.
              </li>
              <li>
                <strong>Deutsche Bahn FaSta / VRT (optional):</strong> Sofern
                serverseitig API-Zugangsdaten hinterlegt sind, ruft{" "}
                <code>/api/trier-transit-status</code> den Aufzugsstatus am
                Trierer Hauptbahnhof ab. Externe Links zu Google Street View
                oder Mapillary 360° werden erst nach Ihrem aktiven Klick in
                einem neuen Tab geöffnet.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              7. Ihre Rechte & Kontakt
            </h2>
            <p className="mt-2">
              Sie haben das Recht auf Auskunft, Berichtigung, Löschung und
              Einschränkung der Verarbeitung Ihrer personenbezogenen Daten sowie
              ein Beschwerderecht bei der zuständigen Datenschutzaufsichtsbehörde.
              Bei Fragen wenden Sie sich bitte an:{" "}
              <a
                href="mailto:ahmad.s.alhalwany@gmail.com"
                className="font-bold text-[#008080] underline hover:text-[#0F2942]"
              >
                ahmad.s.alhalwany@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
