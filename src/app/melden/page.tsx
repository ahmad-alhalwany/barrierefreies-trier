import { Suspense } from "react";
import { CommunityReportForm } from "@/components/report/community-report-form";

export default function MeldenPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border-2 border-slate-300 bg-white p-8 text-center font-bold text-[#0F2942]">
          Formular wird geladen...
        </div>
      }
    >
      <CommunityReportForm />
    </Suspense>
  );
}
