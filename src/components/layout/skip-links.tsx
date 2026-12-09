"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/context/locale-context";

export function SkipLinks() {
  const pathname = usePathname();
  const { t } = useLocale();
  const isHome = pathname === "/";

  return (
    <nav aria-label="Skip links" className="skip-links-nav">
      <a href="#main-content" className="skip-link">
        {t.app.skipToContent}
      </a>
      {isHome && (
        <>
          <a href="#map-section" className="skip-link">
            {t.app.skipToMap}
          </a>
          <a href="#places-list" className="skip-link">
            {t.app.skipToList}
          </a>
        </>
      )}
    </nav>
  );
}
