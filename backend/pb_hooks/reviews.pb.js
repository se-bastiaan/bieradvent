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

    let beer;
    try {
      beer = e.app.findRecordById("beers", beerId);
    } catch (_) {
      return e.json(404, { message: "Bier niet gevonden." });
    }

    const isAdmin =
      e.auth &&
      (e.auth.isSuperuser() || String(e.auth.getString("role") || "").toLowerCase() === "admin");
    if (!isAdmin) {
      const rawUnlock = String(beer.get("unlock_date") || "").trim();
      let isUnlocked = false;
      // Check non-empty first because new DateTime("") returns the current timestamp in PocketBase
      if (rawUnlock) {
        try {
          const unlockDt = new DateTime(rawUnlock);
          if (!unlockDt.isZero() && !unlockDt.after(new DateTime())) {
            isUnlocked = true;
          }
        } catch (_) {
          isUnlocked = false;
        }
      }
      if (!isUnlocked) {
        return e.json(404, { message: "Bier niet gevonden." });
      }
    }

    const reviews = arrayOf(new Record());
    try {
      e.app
        .recordQuery("reviews")
        .select("id", "user", "userName")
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
      });
    }

    return e.json(200, result);
  },
  $apis.requireAuth(),
);

// Ensure non-admin participants cannot spoof another user's display name on review creation/update
function enforceReviewerIdentity(e) {
  if (
    e.auth &&
    !e.auth.isSuperuser() &&
    String(e.auth.getString("role") || "").toLowerCase() !== "admin" &&
    e.record
  ) {
    const fallbackName = (e.auth.email() || "").split("@")[0] || "Proever";
    e.record.set("userName", e.auth.getString("name") || fallbackName);
  }
  return e.next();
}

onRecordCreateRequest(enforceReviewerIdentity, "reviews");
onRecordUpdateRequest(enforceReviewerIdentity, "reviews");
