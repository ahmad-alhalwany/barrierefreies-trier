import { NextResponse } from "next/server";

const WIKIPEDIA_TITLE_MAP: Record<string, string> = {
  "porta-nigra": "Porta_Nigra",
  "rathaus-trier": "Rathaus_Trier",
  "trier-hauptbahnhof": "Trier_Hauptbahnhof",
  "universitaet-trier": "Universität_Trier",
  "klinikum-mutterhaus": "Klinikum_Mutterhaus_der_Borromäerinnen",
  "dom-trier": "Trierer_Dom",
  "konstantinbasilika-trier": "Konstantinbasilika_(Trier)",
  "hauptmarkt-trier": "Hauptmarkt_(Trier)",
  "kaiserthermen-trier": "Kaiserthermen_(Trier)",
  "kurfuerstliches-palais-trier": "Kurfürstliches_Palais_(Trier)",
  "roemerbruecke-trier": "Römerbrücke_(Trier)",
};

const USER_AGENT =
  "Barrierefreies-Trier/1.0 (https://github.com/ahmad-alhalwany/barrierefreies-trier)";

export interface WikimediaPhotoResponse {
  available: boolean;
  imageUrl?: string;
  title?: string;
  extract?: string;
  pageUrl?: string;
  attribution: string;
}

async function fetchCommonsFallbackPhoto(
  query: string
): Promise<WikimediaPhotoResponse | null> {
  try {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrnamespace: "6",
      gsrlimit: "4",
      gsrsearch: `${query} Trier filetype:bitmap`,
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "960",
      format: "json",
    });

    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params.toString()}`,
      {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              thumburl?: string;
              url?: string;
              descriptionurl?: string;
            }>;
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      const titleLower = (page.title ?? "").toLowerCase();
      if (titleLower.includes("bunker") || titleLower.includes("logo")) continue;
      const info = page.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      if (imgUrl && /\.(jpe?g|png|webp)/i.test(imgUrl)) {
        return {
          available: true,
          imageUrl: imgUrl,
          title: page.title?.replace(/^File:/i, ""),
          pageUrl: info?.descriptionurl,
          attribution: "Foto: Wikimedia Commons (CC BY-SA)",
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") ?? "").trim();
  const fallbackName = (searchParams.get("name") ?? "").trim();

  const wikiTitle = WIKIPEDIA_TITLE_MAP[id] || fallbackName;
  if (!wikiTitle) {
    return NextResponse.json<WikimediaPhotoResponse>({
      available: false,
      attribution: "Wikimedia Commons / Wikipedia (CC BY-SA)",
    });
  }

  try {
    const res = await fetch(
      `https://de.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        wikiTitle
      )}`,
      {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        next: { revalidate: 86400 },
      }
    );

    if (res.ok) {
      const data = (await res.json()) as {
        title?: string;
        extract?: string;
        thumbnail?: { source?: string };
        originalimage?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      };

      // Use exact thumbnail URL returned by Wikimedia CDN (never rewrite width to non-standard size)
      const imageUrl = data.thumbnail?.source || data.originalimage?.source;
      if (imageUrl) {
        return NextResponse.json<WikimediaPhotoResponse>({
          available: true,
          imageUrl,
          title: data.title,
          extract: data.extract,
          pageUrl: data.content_urls?.desktop?.page,
          attribution: "Foto: Wikimedia Commons / Wikipedia (CC BY-SA)",
        });
      }
    }
  } catch {
    // Fall through to Wikimedia Commons search
  }

  // Fallback: direct Wikimedia Commons file search (works for Rathaus Trier, etc.)
  const commonsResult = await fetchCommonsFallbackPhoto(
    fallbackName || wikiTitle.replace(/_/g, " ")
  );
  if (commonsResult) {
    return NextResponse.json<WikimediaPhotoResponse>(commonsResult);
  }

  return NextResponse.json<WikimediaPhotoResponse>({
    available: false,
    attribution: "Wikimedia Commons / Wikipedia (CC BY-SA)",
  });
}
