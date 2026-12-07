/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // add field
  collection.fields.add(new Field({
    "hidden": false,
    "id": "json_image_focus",
    "maxSize": 1024,
    "name": "image_focus",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // remove field
  collection.fields.removeById("json_image_focus")

  return app.save(collection)
})
