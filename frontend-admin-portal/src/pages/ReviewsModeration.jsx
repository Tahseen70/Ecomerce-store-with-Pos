import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  Star,
  Sparkles,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  MessageSquareHeart,
} from "lucide-react";
import api from "../services/api";

export default function ReviewsModeration() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  const loadReviews = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/reviews");
      setReviews(data.reviews || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleToggleFeature = async (review) => {
    try {
      const { data } = await api.patch(`/reviews/${review._id}/feature`, {
        isFeatured: !review.isFeatured,
      });
      setReviews((prev) =>
        prev.map((r) => (r._id === review._id ? data.review : r)),
      );
      toast.success(
        data.review.isFeatured
          ? "Review is now featured on the Concept Eyewear storefront!"
          : "Review hidden from storefront showcase",
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/reviews/${id}`);
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.info("Review permanently deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const filtered = useMemo(() => {
    if (filter === "FEATURED") return reviews.filter((r) => r.isFeatured);
    if (filter === "HIDDEN") return reviews.filter((r) => !r.isFeatured);
    return reviews;
  }, [reviews, filter]);

  const featuredCount = reviews.filter((r) => r.isFeatured).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
            <MessageSquareHeart className="h-5 w-5 text-amber-400" />
            Customer Feedback &amp; Testimonials
          </h1>
          <p className="text-xs text-slate-400">
            Choose which completed-order reviews are featured on Concept Eyewear or delete unwanted feedback ({featuredCount} featured live)
          </p>
        </div>

        <button
          type="button"
          onClick={loadReviews}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "ALL", label: `All Feedback (${reviews.length})` },
          { id: "FEATURED", label: `Featured on Site (${featuredCount})` },
          {
            id: "HIDDEN",
            label: `Not Featured (${reviews.length - featuredCount})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`h-10 rounded-xl px-4 text-xs font-bold transition ${
              filter === t.id
                ? "bg-indigo-600 text-white"
                : "border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Reviews Grid */}
      {loading && reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-xs text-slate-400">
          Loading customer reviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-xs text-slate-400">
          No customer reviews match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((rev) => (
            <div
              key={rev._id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                rev.isFeatured
                  ? "border-amber-500/40 bg-slate-900 shadow-lg shadow-amber-950/20"
                  : "border-slate-800 bg-slate-900/80"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-white">
                      {rev.title || "Verified Customer Review"}
                    </h3>
                  </div>

                  {rev.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      FEATURED
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  &ldquo;{rev.comment}&rdquo;
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">
                    {rev.customerName}
                  </span>
                  <span>• {rev.customerCity}</span>
                  <span className="font-mono-num">• #{rev.orderNumber}</span>
                </div>

                {rev.productNames?.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-indigo-300">
                    Items: {rev.productNames.join(", ")}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => handleToggleFeature(rev)}
                  className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                    rev.isFeatured
                      ? "border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "bg-emerald-600 text-white hover:bg-emerald-500"
                  }`}
                >
                  {rev.isFeatured ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Unfeature
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Feature on Site
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rev._id)}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 text-xs font-bold text-rose-400 hover:bg-rose-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
