import type { CmsLegalPage } from "../types/cms";
import { Scroll } from "./Scroll";

export default function LegalPageRenderer({ page }: { page: CmsLegalPage }) {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-10 md:px-8 lg:py-16">
      <Scroll>
        <h1 className="mb-8 text-center text-[24px] font-bold uppercase md:text-[32px] lg:text-[40px]">
          {page.title}
        </h1>
      </Scroll>
      <div className="flex flex-col gap-6 text-[14px] leading-7 md:text-[16px] md:leading-8 lg:text-[18px]">
        {page.sections.map((section) => (
          <Scroll key={section.id}>
            <section className="flex flex-col gap-2">
              {section.heading && (
                <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
                  {section.heading}
                </h2>
              )}
              <div className="flex flex-col gap-2 whitespace-pre-line">
                {section.body}
              </div>
            </section>
          </Scroll>
        ))}
      </div>
    </main>
  );
}
