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
        <p className="mt-2 text-sm font-bold text-slate-700">
          Privates, nicht-kommerzielles Open-Source-Projekt.
        </p>

        <div className="mt-6 space-y-5 text-base text-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              Angaben zum Projektbetreiber
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"Ahmad Alhalwany\nTrier, Deutschland"}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Privates, nicht-kommerzielles, ehrenamtliches Open-Source-Projekt
              ohne Gewinnerzielungsabsicht. Kontakt bitte per E-Mail.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">Kontakt</h2>
            <p className="mt-2">
              E-Mail:{" "}
              <a
                href="mailto:ahmad.s.alhalwany@gmail.com"
                className="font-bold text-[#008080] underline hover:text-[#0F2942]"
              >
                ahmad.s.alhalwany@gmail.com
              </a>
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0F2942]">
              Verantwortlich für den Inhalt
            </h2>
            <p className="mt-2 whitespace-pre-line">
              {"Ahmad Alhalwany\nE-Mail: ahmad.s.alhalwany@gmail.com"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
