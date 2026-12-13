/// <reference path="../pb_data/types.d.ts" />

// Server-side blind rating enforcement:
// Users can always see *who* has already reviewed a beer (id, beer, user, userName, userAvatar, created, updated),
// but score, comment, and taste_aroma of other participants are redacted until the requester has reviewed that beer.
onRecordEnrich((e) => {
  if (!e.record || !e.requestInfo) return e.next();

  const auth = e.requestInfo.auth;
  if (auth) {
    if (auth.isSuperuser()) return e.next();
    if (String(auth.getString("role") || "").toLowerCase() === "admin") return e.next();
    if (e.record.getString("user") === auth.id) return e.next();
  }

  const beerId = e.record.getString("beer");
  let hasReviewed = false;

  if (auth && beerId) {
    try {
      const existing = e.app.findFirstRecordByFilter(
        "reviews",
        "beer = {:beer} && user = {:user}",
        { beer: beerId, user: auth.id }
      );
      hasReviewed = !!existing;
    } catch (_) {
      hasReviewed = false;
    }
  }

  if (!hasReviewed) {
    e.record.set("score", 0);
    e.record.set("comment", "");
    e.record.set("taste_aroma", "");
  }

  return e.next();
}, "reviews");

// Ensure non-admin participants cannot spoof another user's display name or avatar on review creation/update
onRecordCreateRequest((e) => {
  if (e.auth && !e.auth.isSuperuser() && String(e.auth.getString("role") || "").toLowerCase() !== "admin" && e.record) {
    const fallbackName = (e.auth.email() || "").split("@")[0] || "Proever";
    e.record.set("userName", e.auth.getString("name") || fallbackName);
    e.record.set("userAvatar", e.auth.getString("avatar") || "");
  }
  return e.next();
}, "reviews");

onRecordUpdateRequest((e) => {
  if (e.auth && !e.auth.isSuperuser() && String(e.auth.getString("role") || "").toLowerCase() !== "admin" && e.record) {
    const fallbackName = (e.auth.email() || "").split("@")[0] || "Proever";
    e.record.set("userName", e.auth.getString("name") || fallbackName);
    e.record.set("userAvatar", e.auth.getString("avatar") || "");
  }
  return e.next();
}, "reviews");
