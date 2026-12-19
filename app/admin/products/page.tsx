
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Search,
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  images?: string[];
  sizes?: { image?: string }[];
  category: string;
  brand?: string;
  stock?: number;
  featured?: boolean;
  bestSeller?: boolean;
  active?: boolean;
  status?: "draft" | "published";
};

export default function ProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/admin/login");
          return;
        }

        if (active) {
          await loadProducts();
        }
      } catch {
        router.replace("/admin/login");
      }
    }

    checkAdmin();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleDelete(id: string, name: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setProducts((current) =>
        current.filter((product) => product._id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredProducts = products.filter((product) => {
    const value = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(value) ||
      product.category.toLowerCase().includes(value) ||
      (product.brand || "").toLowerCase().includes(value)
    );
  });

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="h-[80px] border-b border-white/10 bg-[#101010] flex items-center justify-between px-5 sm:px-8">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Products Management
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage your store products
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/admin/products/bulk-import")}
            className="border border-[#D8A73B]/50 text-[#D8A73B] hover:bg-[#D8A73B]/10 font-semibold text-xs sm:text-sm px-3 sm:px-5 py-3 rounded-lg transition-colors"
          >
            Bulk Import
          </button>

          <button
            onClick={() => router.push("/admin/products/new")}
            className="flex items-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold text-xs sm:text-sm px-3 sm:px-5 py-3 rounded-lg transition-colors"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Add Product</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Total Products</p>
              <Package className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {products.length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Featured Products</p>
              <Package className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {products.filter((p) => p.featured).length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Best Sellers</p>
              <Package className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {products.filter((p) => p.bestSeller).length}
            </h2>
          </div>
        </div>

        <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">All Products</h2>
              <p className="text-xs text-gray-500 mt-1">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex gap-3">
              <div className="relative flex-1 sm:w-[280px]">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-[#D8A73B] placeholder:text-gray-600"
                />
              </div>

              <button
                onClick={loadProducts}
                disabled={loading}
                className="w-11 h-11 shrink-0 flex items-center justify-center border border-white/10 rounded-lg text-gray-400 hover:text-[#D8A73B] transition-colors"
                aria-label="Refresh products"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {error && (
            <div className="m-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 flex justify-center">
              <LoaderCircle className="w-8 h-8 text-[#D8A73B] animate-spin" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-24 text-center px-5">
              <Package
                size={38}
                className="mx-auto text-gray-600 mb-4"
              />

              <h3 className="text-lg font-medium">
                {search ? "No products found" : "No products yet"}
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                {search
                  ? "Try another search term."
                  : "Start by adding your first perfume product."}
              </p>

              {!search && (
                <button
                  onClick={() => router.push("/admin/products/new")}
                  className="mt-6 inline-flex items-center gap-2 bg-[#D8A73B] text-black font-semibold px-5 py-3 rounded-lg text-sm"
                >
                  <Plus size={17} />
                  Add First Product
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#080808] text-xs text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 shrink-0 rounded-lg bg-[#080808] border border-white/10 overflow-hidden flex items-center justify-center">
                            {(product.sizes?.find((size) => size.image)?.image || product.images?.[0]) ? (
                              <img
                                src={product.sizes?.find((size) => size.image)?.image || product.images?.[0] || ""}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={20}
                                className="text-gray-600"
                              />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-medium">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {product.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-400">
                        {product.category}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium">
                        Rs. {product.price.toLocaleString("en-PK")}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-400">
                        {product.stock ?? 0}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs px-3 py-1.5 rounded-full ${
                              (product.status ?? "published") === "published"
                                ? "bg-green-500/10 text-green-400"
                                : "bg-yellow-500/10 text-yellow-400"
                            }`}
                          >
                            {(product.status ?? "published") === "published"
                              ? "Published"
                              : "Draft"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              router.push(
                                `/admin/products/${product._id}/edit`
                              )
                            }
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-[#D8A73B] hover:border-[#D8A73B]/40 transition-colors"
                            aria-label="Edit product"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(product._id, product.name)
                            }
                            disabled={deletingId === product._id}
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/40 transition-colors disabled:opacity-50"
                            aria-label="Delete product"
                          >
                            {deletingId === product._id ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-600 mt-8">
          The Modern Perfumes Â· Product Management
        </p>
      </div>
    </main>
  );
}


