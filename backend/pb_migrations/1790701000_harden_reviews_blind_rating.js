/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // Enforce blind-rating access control at the SQL query level so non-admins cannot
  // bypass redaction using filter=(score>=...) or sort=-score before submitting their own review.
  const reviews = app.findCollectionByNameOrId("pbc_4163081445");
  const blindRule =
    '@request.auth.role:lower = "admin" || user = @request.auth.id || (@request.auth.id != "" && @collection.reviews.beer ?= beer && @collection.reviews.user ?= @request.auth.id)';

  unmarshal(
    {
      listRule: blindRule,
      viewRule: blindRule,
    },
    reviews,
  );

  return app.save(reviews);
}, (app) => {
  const reviews = app.findCollectionByNameOrId("pbc_4163081445");

  unmarshal(
    {
      listRule: '@request.auth.id != ""',
      viewRule: '@request.auth.id != ""',
    },
    reviews,
  );

  return app.save(reviews);
});
