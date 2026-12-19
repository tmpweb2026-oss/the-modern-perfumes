"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Search,
  RefreshCw,
  LoaderCircle,
  Trash2,
  Eye,
  EyeOff,
  MessageSquare,
  Package,
  CheckCircle,
  Clock,
} from "lucide-react";

type Review = {
  _id: string;
  productId: string;
  productName: string;
  productSlug: string;
  customerName: string;
  rating: number;
  review: string;
  status: "published" | "pending";
  createdAt?: string;
};

export default function ReviewsPage() {
  const router = useRouter();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadReviews() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/reviews", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.reviews || []);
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
          await loadReviews();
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

  async function updateStatus(item: Review) {
    const nextStatus =
      item.status === "published" ? "pending" : "published";

    setBusyId(item._id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/reviews/${item._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update review.");
      }

      setReviews((current) =>
        current.map((review) =>
          review._id === item._id
            ? { ...review, status: nextStatus }
            : review
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteReview(item: Review) {
    if (
      !window.confirm(
        `Permanently delete the review from "${item.customerName}"?`
      )
    ) {
      return;
    }

    setBusyId(item._id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/reviews/${item._id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete review.");
      }

      setReviews((current) =>
        current.filter((review) => review._id !== item._id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setBusyId(null);
    }
  }

  const filteredReviews = useMemo(() => {
    const term = search.toLowerCase().trim();

    return reviews.filter((item) => {
      const matchesFilter =
        filter === "all" || item.status === filter;

      const matchesSearch =
        !term ||
        item.customerName.toLowerCase().includes(term) ||
        item.productName.toLowerCase().includes(term) ||
        item.review.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [reviews, search, filter]);

  function formatDate(value?: string) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="min-h-[80px] border-b border-white/10 bg-[#101010] flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-8 py-4">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Reviews Management
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Review, approve, hide and manage customer product reviews
          </p>
        </div>

        <button
          onClick={loadReviews}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-white/10 hover:border-[#D8A73B]/50 text-gray-300 hover:text-[#D8A73B] text-sm px-5 py-3 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Reviews
        </button>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Total Reviews</p>
              <MessageSquare className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {reviews.length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Pending Approval</p>
              <Clock className="text-yellow-400" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {reviews.filter((item) => item.status === "pending").length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Published</p>
              <CheckCircle className="text-green-400" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {reviews.filter((item) => item.status === "published").length}
            </h2>
          </div>
        </div>

        <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col gap-4">
            <div>
              <h2 className="font-semibold">Customer Product Reviews</h2>
              <p className="text-xs text-gray-500 mt-1">
                {filteredReviews.length} reviews found
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customer, product or review..."
                  className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-[#D8A73B] placeholder:text-gray-600"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="h-11 sm:w-[190px] bg-[#080808] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-[#D8A73B]"
              >
                <option value="all">All Reviews</option>
                <option value="pending">Pending</option>
                <option value="published">Published</option>
              </select>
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
          ) : filteredReviews.length === 0 ? (
            <div className="py-24 text-center px-5">
              <MessageSquare
                size={38}
                className="mx-auto text-gray-600 mb-4"
              />
              <h3 className="text-lg font-medium">
                {search || filter !== "all"
                  ? "No reviews found"
                  : "No customer reviews yet"}
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                {search || filter !== "all"
                  ? "Try changing your search or filter."
                  : "Customer-submitted product reviews will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filteredReviews.map((item) => (
                <article
                  key={item._id}
                  className="p-5 sm:p-6 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <h3 className="font-semibold text-white">
                          {item.customerName}
                        </h3>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            item.status === "published"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {item.status === "published"
                            ? "Published"
                            : "Pending"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mb-3">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={15}
                            className={
                              index < item.rating
                                ? "fill-[#D8A73B] text-[#D8A73B]"
                                : "text-gray-700"
                            }
                          />
                        ))}
                        <span className="text-xs text-gray-500 ml-2">
                          {item.rating}/5
                        </span>
                      </div>

                      <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
                        {item.review}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Package size={14} />
                          {item.productName}
                        </span>
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => updateStatus(item)}
                        disabled={busyId === item._id}
                        className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                          item.status === "published"
                            ? "border border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/10"
                            : "bg-[#D8A73B] text-black hover:bg-[#c4972f]"
                        }`}
                      >
                        {busyId === item._id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : item.status === "published" ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                        {item.status === "published" ? "Hide" : "Approve"}
                      </button>

                      <button
                        onClick={() => deleteReview(item)}
                        disabled={busyId === item._id}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/40 transition-colors disabled:opacity-50"
                        aria-label="Delete review"
                      >
                        {busyId === item._id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
