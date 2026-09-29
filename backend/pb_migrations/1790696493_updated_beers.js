/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // remove field
  collection.fields.removeById("text826851356")

  // remove field
  collection.fields.removeById("text3347656900")

  // remove field
  collection.fields.removeById("text389539213")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // add field
  collection.fields.addAt(9, new Field({
    "autogeneratePattern": "",
    "help": "",
    "hidden": false,
    "id": "text826851356",
    "max": 0,
    "min": 0,
    "name": "glass_type",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(10, new Field({
    "autogeneratePattern": "",
    "help": "",
    "hidden": false,
    "id": "text3347656900",
    "max": 0,
    "min": 0,
    "name": "food_pairing",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(11, new Field({
    "autogeneratePattern": "",
    "help": "",
    "hidden": false,
    "id": "text389539213",
    "max": 0,
    "min": 0,
    "name": "curator_quote",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
})
