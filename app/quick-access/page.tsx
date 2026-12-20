import Link from "next/link";

export const metadata = {
  title: "Quick Access | The Modern Perfumes",
  description:
    "Access our social media QR codes and bank payment QR code.",
};

const socialPlatforms = ["TikTok", "Instagram", "Facebook", "WhatsApp", "YouTube"];

export default function QuickAccessPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1500px] px-5 pt-8 md:px-8">
        <nav className="mb-5 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Link href="/" className="transition hover:text-[#D8A73B]">Home</Link>
          <span>/</span>
          <span className="font-medium text-[#071B3A]">Quick Access</span>
        </nav>
      </div>

      <section className="px-6 pb-10 pt-2 text-center">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D8A73B]">
          Stay Connected
        </p>
        <h1 className="text-[30px] font-medium tracking-wide text-[#071B3A] md:text-[36px]">
          Quick Access
        </h1>
        <div className="mx-auto mt-3 h-px w-[90px] bg-gradient-to-r from-transparent via-[#D8A73B] to-transparent" />
        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-6 text-gray-500">
          Scan our QR codes to connect with us on social media or make a bank payment.
        </p>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-6">
        <h2 className="mb-6 border-b border-gray-200 pb-3 text-[21px] font-semibold text-[#071B3A]">
          Social Media
        </h2>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {socialPlatforms.map((platform) => (
            <div key={platform} className="rounded-xl border border-gray-200 p-4 text-center shadow-sm">
              <h3 className="mb-4 text-[15px] font-semibold text-[#071B3A]">
                {platform}
              </h3>
              <div className="mx-auto flex aspect-square w-full max-w-[170px] items-center justify-center rounded-lg border-2 border-dashed border-[#D8A73B]/60 bg-[#F8F7F3] p-3">
                <span className="text-[11px] leading-5 text-gray-500">
                  {platform} QR Code
                  <br />
                  Will Be Added
                </span>
              </div>
              <p className="mt-3 text-[11px] text-gray-500">Scan to connect</p>
            </div>
          ))}
        </div>

        <div className="mt-14">
          <h2 className="mb-6 border-b border-gray-200 pb-3 text-[21px] font-semibold text-[#071B3A]">
            Bank Payment
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {["Bank Transfer", "JazzCash", "Easypaisa"].map((method) => (
              <div key={method} className="rounded-xl border border-gray-200 p-5 text-center shadow-sm">
                <h3 className="mb-4 text-[16px] font-semibold text-[#071B3A]">
                  {method}
                </h3>
                <div className="mx-auto flex aspect-square w-full max-w-[190px] items-center justify-center rounded-lg border-2 border-dashed border-[#D8A73B]/60 bg-[#F8F7F3] p-4">
                  <span className="text-[12px] leading-5 text-gray-500">
                    {method}
                    <br />
                    QR Code
                    <br />
                    Will Be Added
                  </span>
                </div>
                <p className="mt-3 text-[11px] text-gray-500">
                  Scan to pay
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-[12px] leading-5 text-gray-500">
            Please confirm payment details with our team before making a transfer.
          </p>
        </div>
      </section>
    </main>
  );
}
