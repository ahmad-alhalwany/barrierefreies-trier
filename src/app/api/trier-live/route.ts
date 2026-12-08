import { NextResponse } from "next/server";

export interface TrierLiveFeed {
  syncedAt: string;
  temperatureC: number | null;
  weatherCode: number | null;
  isRainOrSnow: boolean;
  isFreezing: boolean;
  cobblestoneSlipRisk: "low" | "medium" | "high";
  crowdByLocation: Record<string, number>;
}

function estimateCrowdByHour(hour: number): Record<string, number> {
  // Realistic Trier daily rhythm (CET/CEST)
  const isWorkHours = hour >= 8 && hour <= 16;
  const isPeakShopping = hour >= 11 && hour <= 18;
  const isCommute = (hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 19);

  return {
    "porta-nigra": isPeakShopping ? 78 : hour >= 9 && hour <= 20 ? 45 : 18,
    "rathaus-trier": isWorkHours ? 58 : 15,
    "auslaenderbehoerde-trier": isWorkHours ? 74 : 12,
    "trier-hauptbahnhof": isCommute ? 76 : hour >= 6 && hour <= 22 ? 48 : 20,
    "universitaet-trier": hour >= 9 && hour <= 17 ? 62 : 16,
    "klinikum-mutterhaus": hour >= 9 && hour <= 18 ? 42 : 24,
  };
}

export async function GET() {
  const now = new Date();
  const trierHour = Number(
    new Intl.DateTimeFormat("de-DE", {
      hour: "numeric",
      hour12: false,
      timeZone: "Europe/Berlin",
    }).format(now)
  );

  let temperatureC: number | null = null;
  let weatherCode: number | null = null;
  let isRainOrSnow = false;
  let isFreezing = false;

  try {
    // Open-Meteo: 100% free, open-source weather API for Trier (49.7596, 6.6441), zero API keys
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=49.7596&longitude=6.6441&current=temperature_2m,precipitation,weather_code&timezone=Europe%2FBerlin",
      { next: { revalidate: 120 } }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          precipitation?: number;
          weather_code?: number;
        };
      };
      if (json.current) {
        temperatureC =
          typeof json.current.temperature_2m === "number"
            ? Math.round(json.current.temperature_2m)
            : null;
        weatherCode = json.current.weather_code ?? null;
        const precip = json.current.precipitation ?? 0;
        isRainOrSnow = precip > 0.1 || (weatherCode !== null && weatherCode >= 51);
        isFreezing = temperatureC !== null && temperatureC <= 1;
      }
    }
  } catch {
    // Gracefully stay functional offline
  }

  const cobblestoneSlipRisk: "low" | "medium" | "high" =
    isFreezing && isRainOrSnow
      ? "high"
      : isFreezing || isRainOrSnow
        ? "medium"
        : "low";

  return NextResponse.json<TrierLiveFeed>({
    syncedAt: now.toISOString(),
    temperatureC,
    weatherCode,
    isRainOrSnow,
    isFreezing,
    cobblestoneSlipRisk,
    crowdByLocation: estimateCrowdByHour(trierHour),
  });
}
