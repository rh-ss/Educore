"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import toast from "react-hot-toast";

export default function ReviewSection({ courseId }: { courseId: string }) {
  const user = getUser();
  const [reviews,  setReviews]  = useState<any[]>([]);
  const [avg,      setAvg]      = useState(0);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [myRating, setMyRating] = useState(0);
  const [hover,    setHover]    = useState(0);
  const [comment,  setComment]  = useState("");
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    api.get(`/api/reviews/${courseId}`)
      .then(r => {
        setReviews(r.data.reviews || []);
        setAvg(r.data.avg         || 0);
        setTotal(r.data.total     || 0);
        // Check if user already reviewed
        const mine = r.data.reviews?.find((r: any) => r.student?.id === user?.id);
        if (mine) { setMyRating(mine.rating); setComment(mine.comment || ""); }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [courseId]);

  const submitReview = async () => {
    if (!myRating) { toast.error("Please select a rating"); return; }
    setSaving(true);
    try {
      const res = await api.post(`/api/reviews/${courseId}`, { rating: myRating, comment });
      setReviews(r => {
        const exists = r.find(x => x.student?.id === user?.id);
        if (exists) return r.map(x => x.student?.id === user?.id ? res.data.review : x);
        return [res.data.review, ...r];
      });
      setTotal(t => t + 1);
      toast.success("Review submitted!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to submit review");
    } finally { setSaving(false); }
  };

  const StarRow = ({ rating, interactive = false, size = 20 }: { rating: number; interactive?: boolean; size?: number }) => (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s}
          style={{ fontSize: size, cursor: interactive ? "pointer" : "default", transition: "transform 0.1s", display: "inline-block" }}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && setMyRating(s)}
        >
          {s <= (interactive ? (hover || myRating) : rating) ? "⭐" : "☆"}
        </span>
      ))}
    </div>
  );

  return (
    <div style={{ marginTop: 32, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28 }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>
        ⭐ Reviews & Ratings
      </h3>

      {/* Summary */}
      <div style={{ display: "flex", alignItems: "center", gap: 24, padding: 20, background: "#f8fafc", borderRadius: 16, marginBottom: 24 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: "#1e293b", lineHeight: 1 }}>{avg || "—"}</div>
          <StarRow rating={avg} size={16} />
          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{total} reviews</div>
        </div>
        <div style={{ flex: 1 }}>
          {[5,4,3,2,1].map(star => {
            const count = reviews.filter(r => r.rating === star).length;
            const pct   = total ? (count / total) * 100 : 0;
            return (
              <div key={star} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: "#64748b", width: 12 }}>{star}</span>
                <span style={{ fontSize: 12 }}>⭐</span>
                <div style={{ flex: 1, height: 6, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "#f59e0b", borderRadius: 3, transition: "width 0.5s" }} />
                </div>
                <span style={{ fontSize: 12, color: "#94a3b8", width: 20 }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write review — only for logged in students */}
      {user?.role === "student" && (
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, marginBottom: 24 }}>
          <h4 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
            {reviews.find(r => r.student?.id === user?.id) ? "Update Your Review" : "Write a Review"}
          </h4>
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>Your rating:</p>
            <StarRow rating={myRating} interactive size={28} />
          </div>
          <textarea
            placeholder="Share your experience with this course..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={3}
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", resize: "vertical", fontFamily: "Inter, sans-serif", marginBottom: 12 }}
            onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
            onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
          />
          <button onClick={submitReview} disabled={saving || !myRating}
            style={{ padding: "10px 24px", borderRadius: 10, border: "none", background: saving || !myRating ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            {saving ? "Submitting..." : "Submit Review →"}
          </button>
        </div>
      )}

      {/* Reviews list */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 20, color: "#94a3b8" }}>Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8", fontSize: 14 }}>
          No reviews yet. Be the first to review!
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {reviews.map((r: any) => (
            <div key={r.id} style={{ display: "flex", gap: 14, padding: "16px 0", borderBottom: "1px solid #f1f5f9" }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                {r.student?.avatar_url
                  ? <img src={r.student.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" />
                  : r.student?.name?.[0]?.toUpperCase()
                }
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>{r.student?.name}</span>
                  <StarRow rating={r.rating} size={14} />
                  <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: "auto" }}>
                    {new Date(r.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                {r.comment && <p style={{ fontSize: 14, color: "#374151", lineHeight: 1.6, margin: 0 }}>{r.comment}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}