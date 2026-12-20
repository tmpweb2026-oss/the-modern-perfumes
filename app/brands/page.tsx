import Link from "next/link";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/lib/models/Product";
import fs from "node:fs";
import path from "node:path";

export const metadata = {
  title: "Shop by Brand | The Modern Perfumes",
  description: "Explore our complete collection of fragrances from leading perfume brands.",
};





export const instant = false;

export default async function BrandsPage() {
  await connection();
  await connectDB();

  const productCounts = await Product.aggregate([
    {
      $match: {
        active: true,
        $or: [{ status: "published" }, { status: { $exists: false } }],
      },
    },
    {
      $group: {
        _id: "$brand",
        count: { $sum: 1 },
      },
    },
  ]);

  const normalizeBrand = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");

  const brandCorrections: Record<string, string> = {
    alhermain: "Al Haramain",
    guerlian: "Guerlain",
    davidbackham: "David Beckham",
    geofferybeene: "Geoffrey Beene",
    mercedez: "Mercedes-Benz",
    narsicorodriguez: "Narciso Rodriguez",
    thespritofdubai: "The Spirit of Dubai",
    victouriassacrett: "Victoria's Secret",
    maisonfranciskurkdijian: "Maison Francis Kurkdjian",
    latafa: "Lattafa",
    killian: "Kilian",
    frankoliver: "Franck Olivier",
    phlippplein: "Philipp Plein",
    tedlapedus: "Ted Lapidus",
    atyabalsheekh: "Atyab al Sheikh",
    atyabalsheikh: "Atyab al Sheikh",
  };

  const brandCounts = new Map<string, number>();
  const brandNames = new Map<string, string>();

  for (const item of productCounts) {
    const originalName = String(item._id ?? "").trim();
    if (!originalName || ["unknown", "uncategorized"].includes(originalName.toLowerCase())) continue;

    const correctedName = brandCorrections[normalizeBrand(originalName)] ?? originalName;
    const key = normalizeBrand(correctedName);

    brandNames.set(key, correctedName);
    brandCounts.set(key, (brandCounts.get(key) ?? 0) + item.count);
  }

  const brands = Array.from(brandCounts, ([key, count]) => ({
    name: brandNames.get(key)!,
    count,
  })).sort((a, b) => a.name.localeCompare(b.name));

  const imageFiles = fs.readdirSync(path.join(process.cwd(), "public", "images"));
  const logoAliases: Record<string, string> = {
    ahmadalmaghribi: "Ahmed al Maghribi.jpg",
    alhermain: "Al Haramain.jpg",
    christiandior: "Dior.jpg",
    diptyque: "Diptqyue.jpg",
    guerlian: "Guerlain.jpg",
    killian: "Kilian.jpg",
    latafa: "Lattafa.jpg",
    maisonfranciskurkdijian: "Maison Francis Kurkdjian.jpg",
    marcantoinebarrois: "Marc Antoine Barrois.jpg",
    mercedez: "Mercedes Benz.jpg",
    narsicorodriguez: "Narciso Rodriguez.jpg",
    pacorabanne: "Rabanne.jpg",
    parfumdemarly: "Parums de Marly.jpg",
    thespritofdubai: "The Spirit of Dubai.jpg",
    thierrymugler: "Mugler.jpg",
    victouriassacrett: "Victoria's Secret.jpg",
  };

  const findBrandLogo = (name: string) => {
    const key = normalizeBrand(name);
    const alias = logoAliases[key];

    if (alias && imageFiles.includes(alias)) return alias;

    return imageFiles.find((file) => {
      const filename = file.substring(0, file.lastIndexOf("."));
      return normalizeBrand(filename) === key;
    });
  };

  return (
    <main className="min-h-screen bg-white text-[#071B3A]">
      <section className="mx-auto max-w-[1400px] px-5 pb-16 pt-10 md:px-10">

        <nav className="mb-8 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#071B3A]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#071B3A]">Brands</span>
        </nav>

        <div className="mb-9 text-center">
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
            World-Class Fragrance Houses
          </p>

          <h1 className="text-[40px] font-extralight tracking-wide text-[#071B3A]">
            Shop by Brand
          </h1>

          <div className="mx-auto mt-3 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Discover your favourite fragrances from our carefully selected
            collection of international and local perfume brands.
          </p>
        </div>



        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {brands.map((brand) => (
            <Link
              key={brand.name}
              href={`/brands/${encodeURIComponent(brand.name)}`}
              aria-label={`Shop ${brand.name}, ${brand.count} fragrances`}
              className="group flex min-h-[305px] flex-col overflow-hidden rounded-xl border border-black bg-white p-3 transition-colors duration-300 hover:border-transparent hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:p-4"
            >
              <div className="flex h-[136px] shrink-0 items-center justify-center rounded-md border border-gray-200 bg-[#F8F9FA]">
                <div className="flex h-[80px] w-[80px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white p-2 text-center transition-transform duration-300 group-hover:scale-110">
                  {findBrandLogo(brand.name) ? (
                    <img
                      src={`/images/${encodeURIComponent(findBrandLogo(brand.name)!)}`}
                      alt={`${brand.name} logo`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="px-1 text-center text-[11px] font-bold leading-tight tracking-wide text-[#071B3A]">
  {brand.name.length > 12 ? brand.name.split(/\s+/).filter((word) => !["al", "the", "of", "and", "de", "la"].includes(word.toLowerCase())).map((word) => word[0]).join("").toUpperCase() : brand.name.toUpperCase()}
</span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center px-2 py-3 text-center">
                <h2 className="text-[13px] font-semibold leading-5 text-[#071B3A] sm:text-[15px]">
                  {brand.name}
                </h2>
                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-gray-500 sm:text-[11px]">
                  Discover fragrances from {brand.name}, selected for their distinctive character and quality.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-1 pt-3">
                <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 text-[9px] font-medium text-gray-500 sm:text-[10px]">
                  {brand.count} Fragrances
                </span>
                <span className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-wider text-[#071B3A] transition-colors duration-300 group-hover:text-[#D8A73B] sm:text-[10px]">
                  Explore <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                </span>
              </div>            </Link>
          ))}
        </div>
        <section className="mt-16 border-t border-gray-200 pt-12">
          <div className="mb-8 text-center">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D8A73B]">
              The Art of Fine Fragrance
            </p>
            <h2 className="text-[28px] font-light tracking-wide text-[#071B3A] sm:text-[32px]">
              Our Fragrance Manufacturers
            </h2>
            <div className="mx-auto mt-3 h-px w-[85px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
            <p className="mx-auto mt-3 max-w-xl text-[13px] leading-6 text-gray-500">
              Discover the renowned fragrance houses and manufacturing partners behind our carefully selected fragrance collection.
            </p>
          </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {[
              { logo: "charabot.jpeg", manufacturer: "Charabot" },
              { logo: "Iberchem.jpeg", manufacturer: "Iberchem" },
              { logo: "keva.jpeg", manufacturer: "Kaawa" },
              { logo: "Parfex.jpeg", manufacturer: "Parfex" },
              { logo: "Alkhaleej.jpeg", manufacturer: "Al Khaleej Perfumes" },
              { logo: "Expressions.jpeg", manufacturer: "Expressions Parfumees" },
              { logo: "Only Fragrances.jpeg", manufacturer: "Only Fragrances" },
              { logo: "Mane.jpeg", manufacturer: "MANE" },
              { logo: "Luzi.jpeg", manufacturer: "LUZI" },
              { logo: "Seluz.jpeg", manufacturer: "Seluz" },            ].map(({ logo, manufacturer }) => (
              <a
                key={logo}
                href={`/manufacturers/${encodeURIComponent(manufacturer)}`}
                className="flex min-h-[130px] items-center justify-center rounded-lg border border-gray-200 bg-white p-5 transition-colors duration-300 hover:border-[#D8A73B]"
                title={`View ${manufacturer} perfumes`}
              >
                <img
                  src={`/images/${logo}`}
                  alt=""
                  className="h-[90px] w-full object-contain"
                />
              </a>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}


