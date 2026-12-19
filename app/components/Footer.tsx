"use client";


import Link from "next/link";
import { usePathname } from "next/navigation";

const whatsapp = "https://wa.me/923361110247";
const message = (text: string) =>
  `${whatsapp}?text=${encodeURIComponent(text)}`;

const linkStyle = "transition-colors hover:text-[#D8A73B]";

export default function Footer() {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  return (
    <footer className="mt-auto w-full bg-[#071B3A] pl-[20px] pr-[15px] lg:pl-[70px] pt-12 pb-[4px] text-white">


        <div className="mb-12 flex flex-col gap-y-[20px] border-b border-white/15 pb-0 items-center sm:flex-row sm:justify-between">
          <div className="relative -top-[25px] lg:ml-0"><h3 className="text-xl font-bold text-white lg:text-[22px]">
              Order via WhatsApp
            </h3>
            <p className="mt-2 max-w-md text-[13px] leading-5 lg:text-[14px] text-gray-400">
              Browse our collection and send your order directly. Fast <span className="whitespace-nowrap">response guaranteed.</span>
            </p>
          </div>
          <a
            href={message("Assalam-o-Alaikum! I would like to place an order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="relative -top-[25px] inline-flex w-full self-stretch justify-center text-center rounded-md bg-[#25D366] px-6 py-3 text-xs font-bold text-white lg:px-8 lg:py-[13px] lg:text-sm lg:px-8 lg:py-[13px] lg:text-sm transition-colors hover:bg-[#1DA851] sm:w-auto sm:-translate-x-[20px] sm:self-auto"
          >
            CHAT ON WHATSAPP
          </a>
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <div className="text-center lg:ml-0 lg:text-left">
            <Link href="/" className="inline-block">
              <div className="flex flex-col items-center justify-center py-5 text-center">
  <h2 className="flex flex-col items-center whitespace-nowrap font-serif font-normal leading-[0.88] text-[#D8A73B]">
  <span className="text-[32px] tracking-[0.04em] lg:text-[30px]">THE MODERN</span>
  <span className="flex items-center gap-2 text-[22px] tracking-[0.12em] lg:text-[20px]"><span className="h-px w-6 bg-[#D8A73B]"></span>PERFUMES<span className="h-px w-6 bg-[#D8A73B]"></span></span>
</h2>
<p className="mt-2 text-center font-serif text-xs italic lg:text-[13px] tracking-wide text-[#D8A73B]">
  Where Modernity Meets Legacy
</p>
</div>
            </Link>

            <p className="mt-1 text-center text-xs leading-5 lg:text-left lg:text-[13px] text-[#B8C3D1]">
              Your destination for premium fragrances, authentic perfume oils
              and attar. Located in Sadiqabad, Rawalpindi.
            </p>

            <p className="mt-5 text-[10px] leading-4 lg:text-[11px] text-[#B8C3D1]">
              Shop # 5, Ground Floor, Muhammadi Plaza, Service Road,
              Transformer Chowk, Sadiqabad, Rawalpindi
            </p>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#B8C3D1] lg:text-[15px]">
              <a
                href="https://www.tiktok.com/@premiumperfumestore"
                target="_blank"
                rel="noopener noreferrer"
                className={linkStyle}
              >
                TikTok
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={linkStyle}
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:ml-[30px]">
            <h3 className="mb-3 text-sm font-semibold lg:text-[15px] text-[#D8A73B]">Quick Links</h3>
            <ul className="space-y-1.5 text-[11px] lg:text-[12px] text-[#B8C3D1]">
              <li><Link className={linkStyle} href="/">Home</Link></li>
              <li><Link className={linkStyle} href="/products">All Products</Link></li>
              <li><Link className={linkStyle} href="/fragrance-directory">Fragrance Directory (A-Z)</Link></li>
              <li><Link className={linkStyle} href="/new-arrivals">New Arrivals</Link></li>
              <li><Link className={linkStyle} href="/brands">Shop by Brand</Link></li>
              <li><Link className={linkStyle} href="/store">Visit Our Store</Link></li>
              <li><Link className={linkStyle} href="/track-order">Track Your Order</Link></li>
              <li><Link className={linkStyle} href="/about">About Us</Link></li>
              <li><Link className={linkStyle} href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold lg:text-[15px] text-[#D8A73B]">Resources</h3>
            <ul className="space-y-1.5 text-[11px] lg:text-[12px] text-[#B8C3D1]">
              <li><Link className={linkStyle} href="/fragrance-directory">Fragrance Directory (A-Z)</Link></li>
              <li><Link className={linkStyle} href="/blog">Perfume Blog</Link></li>
              <li><Link className={linkStyle} href="/faq">FAQ</Link></li>
              <li><Link className={linkStyle} href="/authenticity-quality">Authenticity Guarantee</Link></li>
              <li><Link className={linkStyle} href="/delivery-information">Delivery Information</Link></li>
              <li><Link className={linkStyle} href="/refund-policy">Refund & Exchange Policy</Link></li>
              <li><Link className={linkStyle} href="/blog/why-bottle-gali-is-famous-for-perfumes">Bottle Gali Heritage</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold lg:text-[15px] text-[#D8A73B]">Guides</h3>
            <ul className="space-y-1.5 text-[11px] lg:text-[12px] text-[#B8C3D1]">
              <li><Link className={linkStyle} href="/blog/difference-between-attar-and-perfume">Attar vs Perfume Guide</Link></li>
              <li><Link className={linkStyle} href="/blog/top-fragrance-notes-and-what-they-mean">Fragrance Notes Guide</Link></li>
              <li><Link className={linkStyle} href="/blog/why-bottle-gali-is-famous-for-perfumes">Why Bottle Gali?</Link></li>
              <li><Link className={linkStyle} href="/blog/how-to-apply-perfume-properly">How to Apply Perfume</Link></li>
              <li><Link className={linkStyle} href="/brands">Shop by Brand</Link></li>
            </ul>
          </div>



        </div>

        <div className="mt-10 border-t border-white/15 pt-[22px] text-center">
          <p className="mb-[8px] text-xs text-gray-400 lg:text-[13px]">
            © 2027 The Modern Perfumes - Rawalpindi. All rights reserved. 
            
          </p>
        </div>

    </footer>
  );
}
























