/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  collection.indexes = [
    "CREATE INDEX `idx_vznfczh3et` ON `beers` (`unlock_date`)"
  ]

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  collection.indexes = [
    "CREATE UNIQUE INDEX `idx_vznfczh3et` ON `beers` (`unlock_date`)"
  ]

  return app.save(collection)
})
