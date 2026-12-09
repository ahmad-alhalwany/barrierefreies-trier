import { NextResponse } from "next/server";

export interface TransitElevatorItem {
  equipmentnumber: number;
  description: string;
  state: "ACTIVE" | "INACTIVE" | "UNKNOWN";
}

export interface TrierTransitStatusResponse {
  stationName: string;
  liveConfigured: boolean;
  elevators: TransitElevatorItem[];
  officialLinks: {
    dbElevators: string;
    vrtAccessibility: string;
  };
}

const OFFICIAL_LINKS = {
  dbElevators: "https://www.bahnhof.de/trier-hbf/aufzuege",
  vrtAccessibility: "https://www.vrt-info.de/service/barrierefreiheit",
};

/**
 * Fetches live elevator status for Trier Hauptbahnhof (DB Station 6259)
 * when DB_FASTA_CLIENT_ID and DB_FASTA_API_KEY are configured.
 * Never fabricates live elevator status when keys are absent.
 */
export async function GET() {
  const clientId = process.env.DB_FASTA_CLIENT_ID;
  const apiKey = process.env.DB_FASTA_API_KEY;

  if (!clientId || !apiKey) {
    const payload: TrierTransitStatusResponse = {
      stationName: "Trier Hbf",
      liveConfigured: false,
      elevators: [],
      officialLinks: OFFICIAL_LINKS,
    };
    return NextResponse.json(payload);
  }

  try {
    const res = await fetch(
      "https://apis.deutschebahn.com/db-api-marketplace/apis/fasta/v2/stations/6259",
      {
        headers: {
          "DB-Client-Id": clientId,
          "DB-Api-Key": apiKey,
          Accept: "application/json",
        },
        next: { revalidate: 180 },
      }
    );

    if (!res.ok) {
      return NextResponse.json<TrierTransitStatusResponse>({
        stationName: "Trier Hbf",
        liveConfigured: false,
        elevators: [],
        officialLinks: OFFICIAL_LINKS,
      });
    }

    const data = (await res.json()) as {
      facilities?: Array<{
        equipmentnumber: number;
        type: string;
        description?: string;
        state?: string;
      }>;
    };

    const elevators: TransitElevatorItem[] = (data.facilities ?? [])
      .filter((f) => f.type === "ELEVATOR")
      .map((f) => ({
        equipmentnumber: f.equipmentnumber,
        description: f.description ?? `Aufzug #${f.equipmentnumber}`,
        state:
          f.state === "ACTIVE"
            ? "ACTIVE"
            : f.state === "INACTIVE"
              ? "INACTIVE"
              : "UNKNOWN",
      }));

    return NextResponse.json<TrierTransitStatusResponse>({
      stationName: "Trier Hbf",
      liveConfigured: true,
      elevators,
      officialLinks: OFFICIAL_LINKS,
    });
  } catch {
    return NextResponse.json<TrierTransitStatusResponse>({
      stationName: "Trier Hbf",
      liveConfigured: false,
      elevators: [],
      officialLinks: OFFICIAL_LINKS,
    });
  }
}
