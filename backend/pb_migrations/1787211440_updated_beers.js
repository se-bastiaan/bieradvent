/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role:lower = \"admin\" || @now >= unlock_date",
    "viewRule": "@request.auth.role:lower = \"admin\" || @now >= unlock_date"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role:lower = \"admin\" || @now > unlock_date",
    "viewRule": "@request.auth.role:lower = \"admin\" || @now > unlock_date"
  }, collection)

  return app.save(collection)
})
