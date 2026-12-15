/// <reference path="../pb_data/types.d.ts" />

// Score-free reviewer preview endpoint used by BlindReviewPrompt before the user submits their own rating.
// Never exposes score, comment, or taste_aroma and does not allow arbitrary score filters/sorts.
routerAdd(
  "GET",
  "/api/custom/beer-reviewers/{beerId}",
  (e) => {
    const beerId = String(e.request.pathValue("beerId") || "").trim();
    if (!beerId) {
      return e.json(400, { message: "Ongeldig bier-ID." });
    }

    const reviews = arrayOf(new Record());
    try {
      e.app
        .recordQuery("reviews")
        .select("id", "user", "userName", "userAvatar")
        .andWhere($dbx.hashExp({ beer: beerId }))
        .orderBy("created DESC")
        .all(reviews);
    } catch (err) {
      e.app.logger().error("Failed to query beer reviewers", "beerId", beerId, "error", err);
      return e.json(500, { message: "Kon proevers niet ophalen." });
    }

    const result = [];
    for (let i = 0; i < reviews.length; i++) {
      const r = reviews[i];
      result.push({
        id: r.id,
        user: r.getString("user"),
        userName: r.getString("userName"),
        userAvatar: r.getString("userAvatar"),
      });
    }

    return e.json(200, result);
  },
  $apis.requireAuth(),
);

// Ensure non-admin participants cannot spoof another user's display name or avatar on review creation/update
onRecordCreateRequest((e) => {
  if (
    e.auth &&
    !e.auth.isSuperuser() &&
    String(e.auth.getString("role") || "").toLowerCase() !== "admin" &&
    e.record
  ) {
    const fallbackName = (e.auth.email() || "").split("@")[0] || "Proever";
    e.record.set("userName", e.auth.getString("name") || fallbackName);
    e.record.set("userAvatar", e.auth.getString("avatar") || "");
  }
  return e.next();
}, "reviews");

onRecordUpdateRequest((e) => {
  if (
    e.auth &&
    !e.auth.isSuperuser() &&
    String(e.auth.getString("role") || "").toLowerCase() !== "admin" &&
    e.record
  ) {
    const fallbackName = (e.auth.email() || "").split("@")[0] || "Proever";
    e.record.set("userName", e.auth.getString("name") || fallbackName);
    e.record.set("userAvatar", e.auth.getString("avatar") || "");
  }
  return e.next();
}, "reviews");
