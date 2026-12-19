"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquareQuote,
  Search,
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
  RefreshCw,
  Star,
  Image as ImageIcon,
  X,
  Upload,
} from "lucide-react";

type Testimonial = {
  _id: string;
  customerName: string;
  designation?: string;
  review: string;
  rating: number;
  image?: string;
  status: "draft" | "published";
  createdAt?: string;
};

const EMPTY_FORM = {
  customerName: "",
  designation: "",
  review: "",
  rating: 5,
  image: "",
  status: "published" as "draft" | "published",
};

export default function TestimonialsPage() {
  const router = useRouter();

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadTestimonials() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/testimonials", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load testimonials.");
      }

      setTestimonials(data.testimonials || []);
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
          await loadTestimonials();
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

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEditForm(item: Testimonial) {
    setEditingId(item._id);
    setForm({
      customerName: item.customerName,
      designation: item.designation || "",
      review: item.review,
      rating: item.rating,
      image: item.image || "",
      status: item.status || "published",
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving || uploading) return;
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleImageUpload(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(
        "/api/admin/testimonials/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
      }

      setForm((current) => ({
        ...current,
        image: data.image,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        editingId
          ? `/api/admin/testimonials/${editingId}`
          : "/api/admin/testimonials",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save testimonial.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadTestimonials();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (
      !window.confirm(
        `Are you sure you want to delete the testimonial from "${name}"?`
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/testimonials/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete testimonial.");
      }

      setTestimonials((current) =>
        current.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredTestimonials = testimonials.filter((item) => {
    const value = search.toLowerCase();

    return (
      item.customerName.toLowerCase().includes(value) ||
      item.review.toLowerCase().includes(value)
    );
  });

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="min-h-[80px] border-b border-white/10 bg-[#101010] flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-8 py-4">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Testimonials Management
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage customer reviews and ratings
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold text-sm px-5 py-3 rounded-lg transition-colors"
        >
          <Plus size={18} />
          Add Testimonial
        </button>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Total Testimonials</p>
              <MessageSquareQuote className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {testimonials.length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Published</p>
              <Star className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {testimonials.filter((item) => item.status === "published").length}
            </h2>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">Drafts</p>
              <Pencil className="text-[#D8A73B]" size={21} />
            </div>
            <h2 className="text-3xl font-semibold mt-4">
              {testimonials.filter((item) => item.status === "draft").length}
            </h2>
          </div>
        </div>

        {showForm && (
          <div className="mb-7 bg-[#111111] border border-[#D8A73B]/30 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/10">
              <div>
                <h2 className="font-semibold">
                  {editingId ? "Edit Testimonial" : "Add New Testimonial"}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Enter customer review details below
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving || uploading}
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-white"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required={form.status === "published"}
                    maxLength={100}
                    value={form.customerName}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        customerName: event.target.value,
                      }))
                    }
                    placeholder="Enter customer name"
                    className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-[#D8A73B]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Customer Designation (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={150}
                    value={form.designation}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        designation: event.target.value,
                      }))
                    }
                    placeholder="e.g. Fragrance Collector, Rawalpindi"
                    className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-[#D8A73B]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Star Rating *
                  </label>
                  <div className="flex items-center gap-2 h-11">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            rating: star,
                          }))
                        }
                        className="p-1"
                        aria-label={`${star} star rating`}
                      >
                        <Star
                          size={23}
                          className={
                            star <= form.rating
                              ? "fill-[#D8A73B] text-[#D8A73B]"
                              : "text-gray-600"
                          }
                        />
                      </button>
                    ))}
                    <span className="text-xs text-gray-500 ml-2">
                      {form.rating}/5
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Customer Review *
                </label>
                <textarea
                  required={form.status === "published"}
                  maxLength={2000}
                  rows={5}
                  value={form.review}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      review: event.target.value,
                    }))
                  }
                  placeholder="Write the customer's feedback..."
                  className="w-full bg-[#080808] border border-white/10 rounded-lg p-4 text-sm outline-none focus:border-[#D8A73B] resize-y"
                />
                <p className="text-xs text-gray-600 text-right mt-1">
                  {form.review.length}/2000
                </p>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Customer Photo (Optional)
                </label>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-[#080808] border border-white/10 overflow-hidden flex items-center justify-center">
                    {form.image ? (
                      <img
                        src={form.image}
                        alt="Customer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={24} className="text-gray-600" />
                    )}
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer border border-white/10 hover:border-[#D8A73B]/50 rounded-lg px-4 py-3 text-sm text-gray-300 transition-colors">
                    {uploading ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Upload size={17} />
                    )}
                    {uploading ? "Uploading..." : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        void handleImageUpload(file);
                        event.target.value = "";
                      }}
                    />
                  </label>

                  {form.image && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          image: "",
                        }))
                      }
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Image formats only. Maximum file size: 5MB.
                </p>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Publication Status
                </label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as "draft" | "published",
                    }))
                  }
                  className="w-full sm:w-[240px] h-11 bg-[#080808] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-[#D8A73B]"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] disabled:opacity-50 text-black font-semibold px-6 py-3 rounded-lg text-sm"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Plus size={17} />
                  )}
                  {saving
                    ? "Saving..."
                    : form.status === "draft"
                      ? "Save Draft"
                      : editingId
                        ? "Update & Publish"
                        : "Publish Testimonial"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving || uploading}
                  className="border border-white/10 hover:bg-white/5 text-gray-300 px-6 py-3 rounded-lg text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">All Testimonials</h2>
              <p className="text-xs text-gray-500 mt-1">
                {filteredTestimonials.length} testimonials found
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
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search testimonials..."
                  className="w-full h-11 bg-[#080808] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-[#D8A73B] placeholder:text-gray-600"
                />
              </div>

              <button
                onClick={loadTestimonials}
                disabled={loading}
                className="w-11 h-11 shrink-0 flex items-center justify-center border border-white/10 rounded-lg text-gray-400 hover:text-[#D8A73B] transition-colors"
                aria-label="Refresh testimonials"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {error && !showForm && (
            <div className="m-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 flex justify-center">
              <LoaderCircle className="w-8 h-8 text-[#D8A73B] animate-spin" />
            </div>
          ) : filteredTestimonials.length === 0 ? (
            <div className="py-24 text-center px-5">
              <MessageSquareQuote
                size={38}
                className="mx-auto text-gray-600 mb-4"
              />
              <h3 className="text-lg font-medium">
                {search ? "No testimonials found" : "No testimonials yet"}
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                {search
                  ? "Try another search term."
                  : "Add your first customer testimonial to get started."}
              </p>

              {!search && (
                <button
                  onClick={openAddForm}
                  className="mt-6 inline-flex items-center gap-2 bg-[#D8A73B] text-black font-semibold px-5 py-3 rounded-lg text-sm"
                >
                  <Plus size={17} />
                  Add First Testimonial
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-[#080808] text-xs text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Review</th>
                    <th className="px-6 py-4">Rating</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {filteredTestimonials.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 shrink-0 rounded-full bg-[#080808] border border-white/10 overflow-hidden flex items-center justify-center">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.customerName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon size={18} className="text-gray-600" />
                            )}
                          </div>
                          <p className="text-sm font-medium">
                            {item.customerName}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-400 max-w-[350px]">
                        <p className="line-clamp-2">{item.review}</p>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Star
                              key={index}
                              size={13}
                              className={
                                index < item.rating
                                  ? "fill-[#D8A73B] text-[#D8A73B]"
                                  : "text-gray-700"
                              }
                            />
                          ))}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`text-xs px-3 py-1.5 rounded-full ${
                            item.status === "published"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {item.status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditForm(item)}
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-[#D8A73B] hover:border-[#D8A73B]/40 transition-colors"
                            aria-label="Edit testimonial"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(item._id, item.customerName)
                            }
                            disabled={deletingId === item._id}
                            className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/40 transition-colors disabled:opacity-50"
                            aria-label="Delete testimonial"
                          >
                            {deletingId === item._id ? (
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
      </div>
    </main>
  );
}


