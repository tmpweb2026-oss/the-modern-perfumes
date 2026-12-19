import Link from "next/link";

type InfoSection = {
  title: string;
  description: string;
};

type InfoPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  sections: InfoSection[];
  ctaLabel?: string;
  ctaHref?: string;
};

export default function InfoPage({
  eyebrow,
  title,
  description,
  sections,
  ctaLabel,
  ctaHref,
}: InfoPageProps) {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">{title}</span>
        </nav>

        <header className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
            {eyebrow}
          </p>
          <h1 className="text-[27px] font-medium tracking-wide text-[#071B3A] md:text-[36px]">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[13px] leading-6 text-gray-500">
            {description}
          </p>
          <div className="mx-auto mt-5 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </header>

        <div className="mx-auto max-w-4xl">
          <div className="grid gap-5 sm:grid-cols-2">
            {sections.map((section, index) => (
              <section
                key={section.title}
                className="rounded-lg border border-gray-200 bg-white p-5 md:p-6"
              >
                <span className="mb-3 block text-[11px] font-semibold tracking-[0.15em] text-[#D8A73B]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-base font-semibold text-[#071B3A]">
                  {section.title}
                </h2>
                <p className="mt-2 text-[13px] leading-6 text-gray-500">
                  {section.description}
                </p>
              </section>
            ))}
          </div>

          {ctaLabel && ctaHref && (
            <div className="mt-9 text-center">
              <a
                href={ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-[#071B3A] px-7 py-3 text-[12px] font-semibold tracking-wide text-white transition hover:bg-[#102c50]"
              >
                {ctaLabel}
              </a>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
