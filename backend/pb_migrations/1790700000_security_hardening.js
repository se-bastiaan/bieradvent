/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // 1. Users: prevent self-privilege escalation via role mutation & make viewRule explicit
  const users = app.findCollectionByNameOrId("_pb_users_auth_")
  unmarshal({
    "updateRule": "@request.auth.role:lower = \"admin\" || (id = @request.auth.id && @request.body.role:isset = false)",
    "viewRule": "id = @request.auth.id || @request.auth.role:lower = \"admin\""
  }, users)
  app.save(users)

  // 2. Beers: admin-only creation, require unlock_date so drafts can't leak publicly
  const beers = app.findCollectionByNameOrId("pbc_2021087443")
  unmarshal({
    "createRule": "@request.auth.role:lower = \"admin\"",
    "listRule": "@request.auth.role:lower = \"admin\" || (unlock_date != \"\" && @now >= unlock_date)",
    "viewRule": "@request.auth.role:lower = \"admin\" || (unlock_date != \"\" && @now >= unlock_date)"
  }, beers)

  const unlockDateField = beers.fields.getByName("unlock_date")
  if (unlockDateField) {
    unlockDateField.required = true
  }
  app.save(beers)

  // 3. Reviews: prevent user spoofing, pre-unlock reviewing, owner/beer mutation, duplicates & unbounded fields
  const reviews = app.findCollectionByNameOrId("pbc_4163081445")
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.body.user = @request.auth.id && (@request.auth.role:lower = \"admin\" || (beer.unlock_date != \"\" && @now >= beer.unlock_date))",
    "updateRule": "@request.auth.role:lower = \"admin\" || (@request.auth.id = user.id && (@request.body.user:isset = false || @request.body.user = @request.auth.id) && (@request.body.beer:isset = false || @request.body.beer = beer))",
    "indexes": [
      "CREATE UNIQUE INDEX `idx_reviews_beer_user` ON `reviews` (`beer`, `user`)",
      "CREATE INDEX `idx_reviews_beer` ON `reviews` (`beer`)",
      "CREATE INDEX `idx_reviews_user` ON `reviews` (`user`)"
    ]
  }, reviews)

  const commentField = reviews.fields.getByName("comment")
  if (commentField) commentField.max = 2000

  const tasteAromaField = reviews.fields.getByName("taste_aroma")
  if (tasteAromaField) tasteAromaField.max = 500

  const userNameField = reviews.fields.getByName("userName")
  if (userNameField) userNameField.max = 120

  app.save(reviews)
}, (app) => {
  const users = app.findCollectionByNameOrId("_pb_users_auth_")
  unmarshal({
    "updateRule": "id = @request.auth.id",
    "viewRule": "id = @request.auth.id"
  }, users)
  app.save(users)

  const beers = app.findCollectionByNameOrId("pbc_2021087443")
  unmarshal({
    "createRule": "@request.auth.role:lower = \"admin\" || @request.auth.id != \"\"",
    "listRule": "@request.auth.role:lower = \"admin\" || @now >= unlock_date",
    "viewRule": "@request.auth.role:lower = \"admin\" || @now >= unlock_date"
  }, beers)

  const unlockDateField = beers.fields.getByName("unlock_date")
  if (unlockDateField) {
    unlockDateField.required = false
  }
  app.save(beers)

  const reviews = app.findCollectionByNameOrId("pbc_4163081445")
  unmarshal({
    "createRule": "@request.auth.id != \"\"",
    "updateRule": "@request.auth.id = user.id || @request.auth.role:lower = \"admin\"",
    "indexes": []
  }, reviews)

  const commentField = reviews.fields.getByName("comment")
  if (commentField) commentField.max = 0

  const tasteAromaField = reviews.fields.getByName("taste_aroma")
  if (tasteAromaField) tasteAromaField.max = 0

  const userNameField = reviews.fields.getByName("userName")
  if (userNameField) userNameField.max = 0

  app.save(reviews)
})
