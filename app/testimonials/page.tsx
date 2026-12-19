import Link from "next/link";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Testimonial from "@/lib/models/Testimonial";

export const metadata = {
  title: "Customer Testimonials | The Modern Perfumes",
  description:
    "Discover what fragrance lovers say about their experience with The Modern Perfumes.",
};

export const instant = false;

export default async function TestimonialsPage() {
  await connection();

  let testimonials: any[] = [];

  try {
    await connectDB();

    const rawTestimonials = await Testimonial.find({
      status: "published",
    })
      .sort({ createdAt: -1 })
      .lean();

    testimonials = rawTestimonials.map((item: any) => ({
      _id: String(item._id),
      customerName: item.customerName,
      designation: item.designation || "",
      review: item.review,
      rating: item.rating || 5,
      image: item.image || "",
    }));
  } catch (error) {
    console.error("Testimonials page error:", error);
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8">
        <nav className="mb-10 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">
            Home
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-[#071B3A]">Testimonials</span>
        </nav>

        <section className="mb-6 text-center">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
            Voices of Distinction
          </p>

          <h1 className="text-[26px] font-medium tracking-wide text-[#071B3A] md:text-[32px]">
            Customer Testimonials
          </h1>

          <p className="mx-auto mt-1 max-w-xl text-[12px] leading-5 text-gray-500">
            Discover what fragrance lovers say about their experience with
            The Modern Perfumes.
          </p>

          <div className="mx-auto mt-3 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        </section>

        {testimonials.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-[#071B3A]">
              No testimonials available yet.
            </p>
            <p className="mt-2 text-[11px] leading-5 text-gray-500">
              Customer reviews will appear here soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:relative lg:left-1/2 lg:w-full lg:max-w-[1400px] lg:-translate-x-1/2 lg:grid-cols-3">
            {testimonials.map((item) => {
              const sentenceEnd = item.review.indexOf(". ");
              const firstSentence =
                sentenceEnd >= 0
                  ? item.review.slice(0, sentenceEnd + 1)
                  : item.review;
              const remainingReview =
                sentenceEnd >= 0
                  ? item.review.slice(sentenceEnd + 2)
                  : "";

              return (
                <article
                  key={item._id}
                  className="flex h-full flex-col rounded-xl border border-[#071B3A] bg-white p-3"
                >
                  <div className="mb-1 flex h-14 w-full flex-nowrap items-center justify-between">
                    <div className="flex h-14 shrink-0 flex-nowrap items-center justify-start gap-1 text-sm leading-none whitespace-nowrap">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <span
                          key={index}
                          className={
                            index < item.rating
                              ? "font-bold text-[#D8A73B] [text-shadow:0_0_0.6px_#D8A73B]"
                              : "text-gray-300 [text-shadow:0_0_0.6px_#D1D5DB]"
                          }
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex h-14 shrink-0 translate-y-3 items-center whitespace-nowrap text-6xl font-normal leading-none text-transparent [-webkit-text-stroke:1px_#9CA3AF]">{"\u201D"}</span>
                  </div>

                  <p className="flex-1 text-[13px] italic leading-[20px] text-gray-500">
                    <span className="font-normal italic text-gray-500">
                      {firstSentence}
                    </span>
                    {remainingReview && ` ${remainingReview}`}
                  </p>
<div className="mt-auto flex items-center gap-2 border-t border-gray-100 pt-2">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.customerName}
                        className="h-7 w-7 shrink-0 rounded-full border border-[#D8A73B]/30 object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#071B3A] text-sm font-semibold text-white">
                        {item.customerName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#071B3A]">
                        {item.customerName}
                      </p>
                      {item.designation && (
                        <p className="mt-0 text-xs leading-4 text-gray-500">
                          {item.designation}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}



























