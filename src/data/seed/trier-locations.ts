import type { TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";

export const SEEDED_TRIER_LOCATIONS: TrierLocation[] = [
  {
    id: "porta-nigra",
    name: "Porta Nigra",
    category: "Kultur",
    address: "Porta-Nigra-Platz, 54290 Trier",
    coordinates: { lat: 49.7596, lng: 6.6441 },
    hasWheelchairRamp: false,
    hasElevator: false,
    hasAccessibleRestroom: true,
    hasTactileGuidance: true,
    hasAudioSignals: true,
    pavementType: "Kopfsteinpflaster / Cobblestone",
    accessibilityScore: 2,
    communityNotes:
      "Historisches römisches Stadttor: Der Vorplatz (Porta-Nigra-Platz) und die Tourist-Information nebenan sind gut erreichbar, das Innere des Bauwerks besitzt jedoch steile historische Steintreppen ohne Aufzug. Taktiles Tastmodell am Vorplatz vorhanden.",
    entrancePreview: {
      entranceType: "Historischer Vorplatz + Steintreppen im Innenbereich",
      stepCount: 42,
      doorWidthCm: 140,
      automaticDoor: false,
      angles: [
        {
          id: "front",
          title: "Vorplatz & Südfassade",
          caption:
            "Breiter Zugang über die Fußgängerzone; unebenes historisches Kopfsteinpflaster rund um das Tor.",
          surfaceNote: "Kopfsteinpflaster mit schmalen glatten Laufstreifen am Rand.",
        },
        {
          id: "info",
          title: "Tourist-Information (Nebenbau)",
          caption:
            "Ebenerdiger Zugang mit automatischer Tür und barrierefreiem WC (Euro-Schlüssel).",
          surfaceNote: "Glatte Natursteinplatten, stufenlos.",
        },
        {
          id: "interior",
          title: "Innenaufgang Obergeschosse",
          caption:
            "Historische Sandsteinstufen ohne Aufzug oder Rampe. Nicht rollstuhlgerecht.",
          surfaceNote: "Unregelmäßige Stufenhöhe (18–22 cm), einseitiger Handlauf.",
        },
      ],
      hotspots: [
        {
          id: "pn-1",
          label: "Historisches Kopfsteinpflaster",
          status: "warning",
          detail:
            "Erschütterungen für Rollstühle und Rollatoren; seitliche Pflasterstreifen bevorzugen.",
          x: 24,
          y: 78,
        },
        {
          id: "pn-2",
          label: "Steintreppen (kein Aufzug)",
          status: "barrier",
          detail:
            "Obergeschosse der Porta Nigra sind denkmalgeschützt und nur über Treppen erreichbar.",
          x: 52,
          y: 44,
        },
        {
          id: "pn-3",
          label: "Taktiles Bronzemodell & WC",
          status: "good",
          detail:
            "Am Vorplatz befindet sich ein taktiles Stadtmodell sowie ein barrierefreies WC in der Tourist-Info.",
          x: 78,
          y: 66,
        },
      ],
    },
    updatedAt: "2026-11-15T10:00:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "rathaus-trier",
    name: "Rathaus Trier (Am Augustinerhof)",
    category: "Behörde",
    address: "Am Augustinerhof, 54290 Trier",
    coordinates: { lat: 49.7501, lng: 6.6373 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: true,
    hasAudioSignals: true,
    pavementType: "Ebene Gehwegplatten",
    accessibilityScore: 5,
    communityNotes:
      "Stufenloser Haupteingang über den Augustinerhof mit automatischer Schiebetür. Moderner Aufzug mit Braille-Beschriftung und Sprachansage verbindet alle Etagen inkl. Bürgeramt.",
    entrancePreview: {
      entranceType: "Ebenerdiger Haupteingang mit Automatik-Schiebetür",
      stepCount: 0,
      rampSlopePercent: 4,
      doorWidthCm: 160,
      automaticDoor: true,
      angles: [
        {
          id: "front",
          title: "Zugang Augustinerhof",
          caption:
            "Großzügiger ebener Vorplatz mit kontrastreichem Blindenleitsystem bis zur Eingangstür.",
          surfaceNote: "Ebene Beton- und Natursteinplatten, sehr gut befahrbar.",
        },
        {
          id: "foyer",
          title: "Foyer & Bürgeramt",
          caption:
            "Stufenloser Empfangsschalter mit abgesenktem Tresenbereich für Rollstuhlfahrende.",
          surfaceNote: "Rutschfester Innenboden, gute Ausleuchtung.",
        },
        {
          id: "elevator",
          title: "Aufzugsanlage & WC",
          caption:
            "Aufzug (110 × 140 cm) mit taktilen Tasten; barrierefreies WC im Erdgeschoss.",
          surfaceNote: "Ebenerdiger Einstieg ohne Schwelle.",
        },
      ],
      hotspots: [
        {
          id: "rt-1",
          label: "Automatik-Schiebetür (160 cm)",
          status: "good",
          detail: "Bewegungssensor und gut erreichbarer Taster in 85 cm Höhe.",
          x: 50,
          y: 42,
        },
        {
          id: "rt-2",
          label: "Taktiles Bodenleitsystem",
          status: "good",
          detail: "Rillenplatten führen direkt von der Bushaltestelle zum Haupteingang.",
          x: 30,
          y: 78,
        },
        {
          id: "rt-3",
          label: "Aufzug mit Sprachansage",
          status: "good",
          detail: "Alle Behördenetagen sowie barrierefreie Toiletten stufenlos erreichbar.",
          x: 76,
          y: 54,
        },
      ],
    },
    updatedAt: "2026-11-20T14:30:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "auslaenderbehoerde-trier",
    name: "Ausländerbehörde Trier",
    category: "Behörde",
    address: "Thyrsusstraße 17–19, 54292 Trier",
    coordinates: { lat: 49.7615, lng: 6.6472 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Glatt / Asphalt",
    accessibilityScore: 4,
    communityNotes:
      "Seitlicher barrierefreier Eingang mit flacher Rampe und Klingel. Aufzug zu den Sachbearbeitungsbüros vorhanden. Tipp: Bei Sprachbedarf oder Mobilitätshilfe vorab kurz an der Information melden.",
    entrancePreview: {
      entranceType: "Rampe am Nebeneingang + Aufzug im Innenhof",
      stepCount: 0,
      rampSlopePercent: 6,
      doorWidthCm: 105,
      automaticDoor: false,
      angles: [
        {
          id: "front",
          title: "Eingang Thyrsusstraße",
          caption:
            "Zugang über flache Metall-/Betonrampe (ca. 6 % Steigung) mit beidseitigem Handlauf.",
          surfaceNote: "Glatter Asphalt-Gehweg, abgesenkter Bordstein vor dem Gebäude.",
        },
        {
          id: "door",
          title: "Eingangstür & Klingel",
          caption:
            "Türbreite 105 cm, manuelle Tür mit gut sichtbarer Assistenzklingel auf Rollstuhlhöhe.",
          surfaceNote: "Kleine Türschwelle (1,5 cm), mit Rollstuhl gut überfahrbar.",
        },
        {
          id: "waiting",
          title: "Wartebereich & Aufzug",
          caption:
            "Geräumiger Wartebereich mit visueller Nummern-Anzeige; akustische Ansage teils leise.",
          surfaceNote: "Glatter Linoleumboden.",
        },
      ],
      hotspots: [
        {
          id: "ab-1",
          label: "Rollstuhlrampe (6 % Steigung)",
          status: "good",
          detail: "Rutschfeste Rampe mit beidseitigem Handlauf direkt am Zugang.",
          x: 28,
          y: 72,
        },
        {
          id: "ab-2",
          label: "Manuelle Eingangstür",
          status: "warning",
          detail:
            "Keine Automatik-Tür, aber Klingel für sofortige Unterstützung durch den Empfang.",
          x: 52,
          y: 46,
        },
        {
          id: "ab-3",
          label: "Kein taktiles Leitsystem",
          status: "warning",
          detail:
            "Für blinde Besucher fehlt ein Bodenleitsystem im Wartebereich; KI-Sehhilfe für Aushänge empfohlen.",
          x: 78,
          y: 64,
        },
      ],
    },
    updatedAt: "2026-11-28T09:15:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "trier-hauptbahnhof",
    name: "Trier Hauptbahnhof",
    category: "ÖPNV",
    address: "Bahnhofsplatz 1, 54292 Trier",
    coordinates: { lat: 49.7568, lng: 6.6524 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: true,
    hasAudioSignals: true,
    pavementType: "Ebene Gehwegplatten",
    accessibilityScore: 4,
    communityNotes:
      "Stufenloser Zugang zur Bahnhofshalle, taktile Leitstreifen zu allen Bahnsteigen und Aufzüge zu den Gleisen 11–13. Hinweis: Aufzugstatus vorab prüfen, da einzelne Aufzüge gelegentlich gewartet werden.",
    entrancePreview: {
      entranceType: "Ebenerdige Bahnhofshalle + Bahnsteig-Aufzüge",
      stepCount: 0,
      rampSlopePercent: 3,
      doorWidthCm: 200,
      automaticDoor: true,
      angles: [
        {
          id: "front",
          title: "Bahnhofsplatz & Haupteingang",
          caption:
            "Breiter stufenloser Eingang direkt gegenüber den Stadtbus-Haltestellen.",
          surfaceNote: "Ebene Gehwegplatten mit durchgängigen weißen Taktil-Leitlinien.",
        },
        {
          id: "underpass",
          title: "Unterführung & Gleis-Aufzüge",
          caption:
            "Große Durchgangs-Aufzüge verbinden die Personenunterführung mit den Bahnsteigen.",
          surfaceNote: "Glatter Bodenbelag, gute kontrastreiche Beschilderung.",
        },
        {
          id: "platform",
          title: "Bahnsteigkante & Einstieg",
          caption:
            "Taktile Sicherheitsstreifen entlang der Bahnsteige; DB Mobilitätsservice für Einstiegshilfe.",
          surfaceNote: "Regionalzüge teilweise mit kleinem Spalt – Klapprampe beim Zugpersonal.",
        },
      ],
      hotspots: [
        {
          id: "hbf-1",
          label: "Taktile Leitlinien durchgängig",
          status: "good",
          detail: "Führen vom Busbahnhof über die Empfangshalle bis zu den Gleisaufzügen.",
          x: 26,
          y: 78,
        },
        {
          id: "hbf-2",
          label: "Aufzüge zu allen Gleisen",
          status: "good",
          detail: "Barrierefreier Übergang zu den Bahnsteigen; akustische Etagenansage vorhanden.",
          x: 56,
          y: 42,
        },
        {
          id: "hbf-3",
          label: "Gelegentliche Aufzugwartung",
          status: "warning",
          detail: "Vor der Fahrt aktuelle Hindernismeldungen in der App prüfen.",
          x: 78,
          y: 62,
        },
      ],
    },
    updatedAt: "2026-12-01T11:45:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "universitaet-trier",
    name: "Universität Trier (Campus I – Tarforst)",
    category: "Bildung",
    address: "Universitätsring 15, 54296 Trier",
    coordinates: { lat: 49.7469, lng: 6.6873 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Gemischt (Asphalt & Kopfsteinpflaster)",
    accessibilityScore: 4,
    communityNotes:
      "Gebäude A–E, Mensa und Bibliothek sind über Rampen, Verbindungsbrücken und Aufzüge erreichbar. Wegen der Hanglage auf dem Petrisberg/Tarforst gibt es vereinzelt steilere Außenwege.",
    entrancePreview: {
      entranceType: "Campus-Forum mit Rampen & Aufzügen in allen Hauptgebäuden",
      stepCount: 0,
      rampSlopePercent: 7,
      doorWidthCm: 130,
      automaticDoor: true,
      angles: [
        {
          id: "front",
          title: "Bushaltestelle & Campus-Forum",
          caption:
            "Niederflurbusse halten direkt vor dem Forum; stufenloser Zugang zum Hauptgebäude.",
          surfaceNote: "Betonplatten und Asphalt; einzelne Steigungen zwischen Gebäudetrakten.",
        },
        {
          id: "library",
          title: "Universitätsbibliothek & Mensa",
          caption:
            "Automatische Türöffner per Taster, rollstuhlgerechte Arbeitsplätze und Aufzüge.",
          surfaceNote: "Ebene Innenwege, gut kontrastierte Beschilderung.",
        },
        {
          id: "slope",
          title: "Verbindungsweg Campus I → II",
          caption:
            "Fußweg enthält Gefälle bis ca. 7 %; bei Nässe vorsichtig fahren oder Buslinie nutzen.",
          surfaceNote: "Asphaltierter Weg, teilweise Laub im Herbst/Winter.",
        },
      ],
      hotspots: [
        {
          id: "uni-1",
          label: "Automatischer Türtaster",
          status: "good",
          detail: "Große Edelstahltaster in Rollstuhlhöhe an Bibliothek, Mensa und Hörsaalzentrum.",
          x: 48,
          y: 44,
        },
        {
          id: "uni-2",
          label: "Hanglage (bis 7 % Steigung)",
          status: "warning",
          detail:
            "Außenverbindungen zwischen Gebäuden haben teilweise spürbares Gefälle.",
          x: 24,
          y: 74,
        },
        {
          id: "uni-3",
          label: "Barrierefreie WCs & Aufzüge",
          status: "good",
          detail: "In allen Hauptgebäuden (A–E, Mensa, ZB) vorhanden und ausgeschildert.",
          x: 78,
          y: 58,
        },
      ],
    },
    updatedAt: "2026-12-03T16:20:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "klinikum-mutterhaus",
    name: "Klinikum Mutterhaus der Borromäerinnen (Mitte)",
    category: "Gesundheit",
    address: "Feldstraße 16, 54290 Trier",
    coordinates: { lat: 49.7536, lng: 6.6345 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: true,
    hasAudioSignals: true,
    pavementType: "Glatt / Asphalt",
    accessibilityScore: 5,
    communityNotes:
      "Vollständig barrierefreier Klinik-Haupteingang in der Feldstraße mit breiten Automatik-Schiebetüren, Bettenaufzügen, Behindertenparkplätzen direkt am Eingang und barrierefreien WCs auf allen Stationsebenen.",
    entrancePreview: {
      entranceType: "Stufenloser Klinik-Haupteingang mit breiten Schiebetüren",
      stepCount: 0,
      rampSlopePercent: 2,
      doorWidthCm: 220,
      automaticDoor: true,
      angles: [
        {
          id: "front",
          title: "Haupteingang Feldstraße",
          caption:
            "Überdachte Vorfahrt zum Ein- und Aussteigen, komplett schwellenlos bis zur Aufnahme.",
          surfaceNote: "Glatter Asphalt und ebene Eingangsfliesen, rutschhemmend.",
        },
        {
          id: "reception",
          title: "Information & Notaufnahme",
          caption:
            "24/7 besetzter Empfang, Leihrollstühle direkt im Eingangsbereich verfügbar.",
          surfaceNote: "Kontrastreiche Wegweiser und klare Bodenmarkierungen.",
        },
        {
          id: "elevators",
          title: "Großraum-Aufzüge",
          caption:
            "Sehr breite Aufzüge mit niedriger Bedienleiste, Braille-Tasten und Sprachansage.",
          surfaceNote: "Komplett eben, ausreichend Wendefläche (> 150 cm).",
        },
      ],
      hotspots: [
        {
          id: "km-1",
          label: "Schwellenlose Schiebetür (220 cm)",
          status: "good",
          detail: "Automatischer Eingang mit überdachter Vorfahrt für Krankentransporte & PKW.",
          x: 50,
          y: 42,
        },
        {
          id: "km-2",
          label: "Leihrollstühle & Assistenz",
          status: "good",
          detail: "Direkt im Foyer verfügbar; hilfsbereites Personal rund um die Uhr.",
          x: 28,
          y: 72,
        },
        {
          id: "km-3",
          label: "Braille-Aufzüge & Sprachansage",
          status: "good",
          detail: "Alle Ambulanzen und Stationen uneingeschränkt barrierefrei erreichbar.",
          x: 78,
          y: 56,
        },
      ],
    },
    updatedAt: "2026-12-06T08:00:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "dom-trier",
    name: "Trierer Dom (Hohe Domkirche St. Peter)",
    category: "Kultur",
    address: "Domfreihof, 54290 Trier",
    coordinates: { lat: 49.7561, lng: 6.6433 },
    hasWheelchairRamp: true,
    hasElevator: false,
    hasAccessibleRestroom: true,
    hasTactileGuidance: true,
    hasAudioSignals: false,
    pavementType: "Gemischt (Asphalt & Kopfsteinpflaster)",
    accessibilityScore: 4,
    communityNotes:
      "Älteste Bischofskirche Deutschlands (UNESCO-Welterbe). Der Hauptzugang über den Domfreihof hat eine breite Seitenzugangs-Rampe für Rollstühle. Im Kirchenschiff weitgehend eben; Krypta und Schatzkammer teilweise nur über Stufen erreichbar. Taktiles Dommodell vorhanden.",
    entrancePreview: {
      entranceType: "Historisches Westportal mit seitlicher Rollstuhlrampe",
      stepCount: 3,
      rampSlopePercent: 6,
      doorWidthCm: 150,
      automaticDoor: false,
      angles: [
        {
          id: "front",
          title: "Westwerk & Domfreihof",
          caption:
            "Monumentale romanische Doppelturmfassade; ebenerdige Zuwegung über den Domfreihof mit Seitenrampe links vom Hauptportal.",
          surfaceNote: "Glatte Natursteinplatten im Laufbereich, Randbereiche gepflastert.",
        },
        {
          id: "ramp",
          title: "Barrierefreier Seitenzugang",
          caption:
            "Feste Steinrampe mit beidseitigem Handlauf führt direkt in das barrierefrei befahrbare Hauptschiff.",
          surfaceNote: "Gleichmäßige Steigung (ca. 6 %), gut mit Rollstuhl und Rollator nutzbar.",
        },
        {
          id: "tactile",
          title: "Taktiles Dommodell & WC",
          caption:
            "Taktiles Bronzemodell im Umfeld; barrierefreies WC in der nahegelegenen Dom-Information.",
          surfaceNote: "Ebenerdiger Zugang zur Dom-Information.",
        },
      ],
      hotspots: [
        {
          id: "dom-1",
          label: "Seitliche Rollstuhlrampe (~6 %)",
          status: "good",
          detail:
            "Stufenloser Zugang in das Hauptschiff neben dem historischen Hauptportal.",
          x: 26,
          y: 72,
        },
        {
          id: "dom-2",
          label: "3 Stufen am Hauptportal",
          status: "warning",
          detail:
            "Historische Sandsteinstufen direkt vor dem mittleren Portal – bitte Seitenrampe nutzen.",
          x: 50,
          y: 52,
        },
        {
          id: "dom-3",
          label: "Taktiles Modell & Dom-Info",
          status: "good",
          detail:
            "Orientierungshilfe für blinde und sehbehinderte Menschen sowie barrierefreies WC in der Nähe.",
          x: 78,
          y: 64,
        },
      ],
    },
    updatedAt: "2026-12-09T12:00:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "konstantinbasilika-trier",
    name: "Konstantinbasilika (Aula Palatina)",
    category: "Kultur",
    address: "Konstantinplatz 10, 54290 Trier",
    coordinates: { lat: 49.7534, lng: 6.6435 },
    hasWheelchairRamp: true,
    hasElevator: false,
    hasAccessibleRestroom: true,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Ebene Gehwegplatten",
    accessibilityScore: 5,
    communityNotes:
      "Römische Palastaula aus Backstein (UNESCO-Welterbe) am ebenen Konstantinplatz. Stufenloser Zugang über den Vorplatz in den großen, komplett ebenen Innenraum; induktive Höranlage bei Gottesdiensten und Veranstaltungen.",
    entrancePreview: {
      entranceType: "Ebenerdiger Zugang am Konstantinplatz mit breitem Portal",
      stepCount: 0,
      rampSlopePercent: 3,
      doorWidthCm: 180,
      automaticDoor: false,
      angles: [
        {
          id: "front",
          title: "Südfassade & Konstantinplatz",
          caption:
            "Großzügiger, glatt gepflasterter Vorplatz direkt vor dem monumentalen römischen Backsteinbau.",
          surfaceNote: "Sehr gut berollbare, ebene Steinplatten ohne Schwellen.",
        },
        {
          id: "interior",
          title: "Stufenloser Innenraum",
          caption:
            "Weitläufiger, ebenerdiger Kirchenraum mit großzügiger Bewegungsfläche für Rollstühle.",
          surfaceNote: "Glatter Natursteinboden im gesamten Hauptraum.",
        },
      ],
      hotspots: [
        {
          id: "kb-1",
          label: "Stufenloser Zugang (180 cm)",
          status: "good",
          detail: "Breites Eingangsportal direkt vom ebenen Konstantinplatz aus erreichbar.",
          x: 50,
          y: 50,
        },
        {
          id: "kb-2",
          label: "Ebener Konstantinplatz",
          status: "good",
          detail: "Keine Kopfsteinpflaster-Schwellen im unmittelbaren Zugangsbereich.",
          x: 28,
          y: 76,
        },
        {
          id: "kb-3",
          label: "Höranlage & barrierefreies WC",
          status: "good",
          detail: "Induktive Höranlage im Innenraum; barrierefreies WC im Umfeld am Platz.",
          x: 76,
          y: 60,
        },
      ],
    },
    updatedAt: "2026-12-09T12:00:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "hauptmarkt-trier",
    name: "Hauptmarkt & Steipe",
    category: "Alltag & Handel",
    address: "Hauptmarkt, 54290 Trier",
    coordinates: { lat: 49.7567, lng: 6.6414 },
    hasWheelchairRamp: false,
    hasElevator: false,
    hasAccessibleRestroom: false,
    hasTactileGuidance: true,
    hasAudioSignals: false,
    pavementType: "Gemischt (Asphalt & Kopfsteinpflaster)",
    accessibilityScore: 3,
    communityNotes:
      "Historisches Zentrum Triers zwischen Simeonstraße, Fleischstraße und Brotstraße. Die Platzmitte besitzt historisches Pflaster; entlang der Häuserzeilen und der Steipe verlaufen deutlich glattere Laufstreifen.",
    entrancePreview: {
      entranceType: "Offener historischer Marktplatz mit Arkadengang (Steipe)",
      stepCount: 0,
      doorWidthCm: 140,
      automaticDoor: false,
      angles: [
        {
          id: "square",
          title: "Hauptmarkt & Marktkreuz",
          caption:
            "Zentraler Treffpunkt mit historischem Marktkreuz, Petrusbrunnen und Gastronomie.",
          surfaceNote: "Platzmitte mit Pflasterfugen; glattere Randwege entlang der Geschäfte.",
        },
        {
          id: "steipe",
          title: "Arkadengang an der Steipe",
          caption:
            "Überdachter Bereich vor dem historischen Bürgerhaus Steipe; viele Geschäfte haben 1–2 Eingangsstufen.",
          surfaceNote: "Auf einzelne Schwellen an historischen Ladeneingängen achten.",
        },
      ],
      hotspots: [
        {
          id: "hm-1",
          label: "Glatte Randstreifen nutzen",
          status: "good",
          detail:
            "Entlang der Fußgängerzone rund um den Platz liegen ebenere Plattenstreifen.",
          x: 24,
          y: 78,
        },
        {
          id: "hm-2",
          label: "Historisches Platzpflaster",
          status: "warning",
          detail:
            "In der Platzmitte rund um das Marktkreuz treten spürbare Vibrationen für Rollstühle auf.",
          x: 52,
          y: 66,
        },
        {
          id: "hm-3",
          label: "Einzelne Ladenstufen",
          status: "warning",
          detail:
            "Mehrere denkmalgeschützte Geschäfte am Hauptmarkt besitzen 1–2 Stufen am Eingang.",
          x: 76,
          y: 48,
        },
      ],
    },
    updatedAt: "2026-12-09T12:00:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "kaiserthermen-trier",
    name: "Kaiserthermen (Römische Thermenanlage)",
    category: "Kultur",
    address: "Weberbach 41, 54290 Trier",
    coordinates: { lat: 49.7498, lng: 6.6422 },
    hasWheelchairRamp: true,
    hasElevator: false,
    hasAccessibleRestroom: true,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Gemischt (Asphalt & Kopfsteinpflaster)",
    accessibilityScore: 4,
    communityNotes:
      "UNESCO-Welterbe aus der Spätantike. Der ebenerdige Park- und Außenbereich mit Blick auf die monumentale Caldarium-Apsis ist über Rampen gut zugänglich; die unterirdischen Versorgungsgänge sind nur über Treppen erreichbar. Barrierefreies WC im Kassen- und Besucherbereich.",
    entrancePreview: {
      entranceType: "Ebenerdiger Parkzugang & Rampe zur Ruinenanlage",
      stepCount: 0,
      rampSlopePercent: 5,
      doorWidthCm: 150,
      automaticDoor: false,
      angles: [
        {
          id: "apse",
          title: "Caldarium-Apsis & Parkanlage",
          caption:
            "Monumentale römische Mauerzüge aus Kalkstein und Ziegelbändern (Opus mixtum) mit ebenem Rundweg.",
          surfaceNote: "Fester Parkweg mit leichten Steigungen (~5 %).",
        },
        {
          id: "visitor",
          title: "Besucherzentrum & WC",
          caption:
            "Stufenloser Zugang zum Ticketbereich und barrierefreiem WC.",
          surfaceNote: "Glatte Platten ohne Schwellen.",
        },
      ],
      hotspots: [
        {
          id: "kt-1",
          label: "Barrierefreier Parkweg (~5 %)",
          status: "good",
          detail:
            "Stufenloser Rundblick auf die monumentale römische Ruine.",
          x: 26,
          y: 74,
        },
        {
          id: "kt-2",
          label: "Monumentale Caldarium-Apsis",
          status: "good",
          detail:
            "Historisches römisches Mauerwerk aus Kalkstein und roten Ziegelbändern.",
          x: 50,
          y: 44,
        },
        {
          id: "kt-3",
          label: "Unterirdische Gänge (Treppen)",
          status: "barrier",
          detail:
            "Die historischen Kellergänge sind nur über steile Stufen zugänglich.",
          x: 76,
          y: 66,
        },
      ],
    },
    updatedAt: "2026-12-09T23:55:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "kurfuerstliches-palais-trier",
    name: "Kurfürstliches Palais & Palastgarten",
    category: "Kultur",
    address: "Willy-Brandt-Platz 3, 54290 Trier",
    coordinates: { lat: 49.7525, lng: 6.6438 },
    hasWheelchairRamp: true,
    hasElevator: true,
    hasAccessibleRestroom: true,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Ebene Gehwegplatten",
    accessibilityScore: 5,
    communityNotes:
      "Eines der schönsten Rokoko-Schlösser Europas direkt neben der Konstantinbasilika. Der gesamte Palastgarten mit Wasserbecken und breiten, ebenen Spazierwegen ist komplett stufenlos befahrbar und bietet zahlreiche Sitzbänke.",
    entrancePreview: {
      entranceType: "Ebenerdiger Palastgarten & breite Parkwege",
      stepCount: 0,
      rampSlopePercent: 3,
      doorWidthCm: 160,
      automaticDoor: false,
      angles: [
        {
          id: "palace",
          title: "Rokoko-Südfassade & Wasserbecken",
          caption:
            "Rosa-weiße Rokoko-Fassade mit Blick über das große Spiegelbecken und ebene Gartenwege.",
          surfaceNote: "Breite, feste und sehr gut berollbare Gartenwege.",
        },
        {
          id: "terrace",
          title: "Gartenterrasse & Sitzbereiche",
          caption:
            "Zahlreiche schattige Bänke mit angrenzenden Stellflächen für Rollstühle und Rollatoren.",
          surfaceNote: "Ebene Übergänge ohne Bordsteinkanten.",
        },
      ],
      hotspots: [
        {
          id: "kp-1",
          label: "Ebener Palastgarten",
          status: "good",
          detail: "Breite, stufenlose Wege rund um das Wasserbecken mit vielen Sitzbänken.",
          x: 28,
          y: 76,
        },
        {
          id: "kp-2",
          label: "Rokoko-Fassade & Terrasse",
          status: "good",
          detail: "Barrierefreier Zugang über die seitliche Rampe am Willy-Brandt-Platz.",
          x: 50,
          y: 44,
        },
        {
          id: "kp-3",
          label: "Stellflächen & Ruhebereich",
          status: "good",
          detail: "Ruhige, ebene Aufenthaltsflächen im Grünen für ältere Menschen und Rollstuhlfahrende.",
          x: 76,
          y: 66,
        },
      ],
    },
    updatedAt: "2026-12-09T23:55:00.000Z",
    dataSource: "detail_profile",
  },
  {
    id: "roemerbruecke-trier",
    name: "Römerbrücke (Älteste Brücke Deutschlands)",
    category: "Kultur",
    address: "Römerbrücke, 54290 Trier",
    coordinates: { lat: 49.752, lng: 6.6267 },
    hasWheelchairRamp: true,
    hasElevator: false,
    hasAccessibleRestroom: false,
    hasTactileGuidance: true,
    hasAudioSignals: true,
    pavementType: "Glatt / Asphalt",
    accessibilityScore: 4,
    communityNotes:
      "UNESCO-Welterbe auf römischen Basaltpfeilern aus dem 2. Jahrhundert. Breite, glatt asphaltierte Fuß- und Radwege auf beiden Seiten der Brücke mit sicherem Geländer und abgesenkten Bordsteinen an den Zufahrten.",
    entrancePreview: {
      entranceType: "Breiter, glatter Gehweg über die Mosel mit Schutzgeländer",
      stepCount: 0,
      rampSlopePercent: 3,
      doorWidthCm: 240,
      automaticDoor: false,
      angles: [
        {
          id: "bridge",
          title: "Römische Basaltpfeiler & Moselblick",
          caption:
            "Historische Steinpfeiler über der Mosel mit breitem, ebenem Fußweg und freiem Ausblick.",
          surfaceNote: "Glatter Asphaltbelag, durchgehend stufenlos.",
        },
        {
          id: "crossing",
          title: "Zugang & Ampelquerung",
          caption:
            "Abgesenkte Bordsteine und akustische Ampelübergänge an beiden Brückenköpfen.",
          surfaceNote: "Leichte Brückensteigung (~3 %), gut mit Rollstuhl befahrbar.",
        },
      ],
      hotspots: [
        {
          id: "rb-1",
          label: "Glatter Gehweg (240 cm)",
          status: "good",
          detail: "Breiter, stufenloser Asphalt-Fußweg auf beiden Seiten der Brücke.",
          x: 26,
          y: 62,
        },
        {
          id: "rb-2",
          label: "Römische Basaltpfeiler & Mosel",
          status: "good",
          detail: "Über 1.800 Jahre alte römische Brückenpfeiler im Flussbett der Mosel.",
          x: 52,
          y: 48,
        },
        {
          id: "rb-3",
          label: "Abgesenkter Bordstein & Ampel",
          status: "good",
          detail: "Sichere Querung mit taktilen Platten und akustischem Signal an den Zugängen.",
          x: 78,
          y: 66,
        },
      ],
    },
    updatedAt: "2026-12-09T23:55:00.000Z",
    dataSource: "detail_profile",
  },
];

export const SEEDED_BARRIER_REPORTS: BarrierReport[] = [
  {
    id: "rep-simeonstrasse",
    title: "Baustelle mit provisorischer Kabelbrücke",
    barrierType: "construction",
    severity: "warning",
    locationName: "Simeonstraße (Höhe Hausnummer 24)",
    locationId: "porta-nigra",
    coordinates: { lat: 49.7582, lng: 6.6431 },
    description:
      "Schmale Durchfahrt neben dem Bauzaun (ca. 95 cm). Eine steile Kabelbrücke erschwert die Passage mit E-Rollstuhl. Ausweichroute über die Glockenstraße empfohlen.",
    reportedAt: "2026-12-07T09:30:00.000Z",
    status: "active",
    isExample: true,
  },
  {
    id: "rep-hbf-aufzug",
    title: "Aufzug Gleis 12/13 vorübergehend außer Betrieb",
    barrierType: "broken_elevator",
    severity: "critical",
    locationName: "Trier Hauptbahnhof – Gleis 12/13",
    locationId: "trier-hauptbahnhof",
    coordinates: { lat: 49.7571, lng: 6.6529 },
    description:
      "Laut Aushang am Bahnsteig befindet sich der Aufzug bis voraussichtlich Freitag in Reparatur. Bitte frühzeitig DB Mobilitätsservice kontaktieren.",
    reportedAt: "2026-12-08T07:45:00.000Z",
    status: "active",
    isExample: true,
  },
];
