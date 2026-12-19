
"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquareQuote,
  Star,
  Settings,
  LogOut,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    if (!window.confirm("Are you sure you want to log out?")) return;

    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="flex min-h-screen bg-[#080808] text-white">

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-white/10 bg-[#101010] lg:flex">

        {/* Logo and Admin Panel */}
        <div className="flex h-[80px] shrink-0 items-center gap-0.5 border-b border-white/10 px-4">

          <Image
            src="/images/logo.webp"
            alt="The Modern Perfumes"
            width={48}
            height={48}
            priority
            className="h-[48px] w-[48px] shrink-0 object-contain"
          />

          <p className="whitespace-nowrap text-[10px] font-semibold tracking-[1px] text-[#D8A73B]">
            ADMIN PANEL
          </p>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-2 p-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  active
                    ? "border border-[#D8A73B]/20 bg-[#D8A73B]/10 text-[#D8A73B]"
                    : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}

          {/* Logout below Settings */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Mobile Admin Header */}
        <div className="border-b border-white/10 bg-[#101010] px-4 py-4 lg:hidden">

          <div className="flex h-[48px] items-center justify-center gap-0.5">

            <Image
              src="/images/logo.webp"
              alt="The Modern Perfumes"
              width={48}
              height={46}
              priority
              className="h-[46px] w-[48px] shrink-0 object-contain"
            />

            <p className="whitespace-nowrap text-[10px] font-semibold tracking-[1px] text-[#D8A73B]">
              ADMIN PANEL
            </p>
          </div>

          {/* Mobile Navigation */}
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                    active
                      ? "border-[#D8A73B]/30 bg-[#D8A73B]/10 text-[#D8A73B]"
                      : "border-white/10 text-gray-400"
                  }`}
                >
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 hover:border-red-500/30 hover:text-red-400"
            >
              <LogOut size={15} />
              Logout
            </button>
          </nav>
        </div>

        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}

