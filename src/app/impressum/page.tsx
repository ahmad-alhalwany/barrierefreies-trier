import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum — Barrierefreies Trier",
};

export default function ImpressumPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
          Impressum
        </h1>
        <p className="mt-2 rounded-xl border border-amber-500 bg-amber-50 p-3 text-xs font-bold text-amber-950">
          Platzhalter-Struktur – bitte vor dem produktiven Betrieb mit den
          eigenen Angaben vervollständigen.
        </p>

        <div className="mt-6 space-y-5 text-base text-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              Angaben gemäß § 5 DDG
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"[NAME]\n[ADRESSE]\n[PLZ / ORT]"}
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">Kontakt</h2>
            <p className="mt-2 whitespace-pre-line">
              {"E-Mail: [E-MAIL]\nTelefon (optional): [TELEFON]"}
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              Verantwortlich für den Inhalt
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"[NAME]\n[ADRESSE]\n[PLZ / ORT]"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
