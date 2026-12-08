"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Eye, Info, MapPin, PlusCircle } from "lucide-react";
import { useLocale } from "@/context/locale-context";

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  const items = [
    { href: "/", label: t.nav.map, icon: MapPin },
    { href: "/sehhilfe", label: t.nav.vision, icon: Eye },
    { href: "/melden", label: t.nav.report, icon: PlusCircle },
    { href: "/ueber", label: t.nav.about, icon: Info },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#0F2942] bg-white shadow-lg md:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/" || pathname.startsWith("/ort/")
              : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#0F2942] text-white"
                    : "text-[#0F2942] hover:bg-slate-100"
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
