/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    "createRule": "@request.auth.role:lower = \"admin\" || @request.auth.id != \"\"",
    "deleteRule": "@request.auth.role:lower = \"admin\"",
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "help": "",
        "hidden": false,
        "id": "date2862495610",
        "max": "",
        "min": "",
        "name": "unlock_date",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "date"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text1579384326",
        "max": 0,
        "min": 0,
        "name": "name",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text442078535",
        "max": 0,
        "min": 0,
        "name": "brewery",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text868071530",
        "max": 0,
        "min": 0,
        "name": "style",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "number1492755753",
        "max": null,
        "min": null,
        "name": "abv",
        "onlyInt": false,
        "presentable": false,
        "required": true,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "number3487802667",
        "max": null,
        "min": null,
        "name": "ibu",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "number841869598",
        "max": null,
        "min": null,
        "name": "ebc",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text3910136301",
        "max": 0,
        "min": 0,
        "name": "serving_temp",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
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
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text536706377",
        "max": 0,
        "min": 0,
        "name": "tasting_notes",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text2895943165",
        "max": 0,
        "min": 0,
        "name": "image",
        "pattern": "",
        "mimeTypes": [
          "image/png",
          "image/jpeg",
          "image/jpg",
          "image/gif",
          "image/webp"
        ],
        "thumbs": ['600x150'],
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "file"
      },
      {
        "convertURLs": false,
        "hidden": false,
        "id": "editor1843675174",
        "maxSize": 0,
        "name": "description",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "editor"
      }
    ],
    "id": "pbc_2021087443",
    "indexes": [
      "CREATE UNIQUE INDEX `idx_vznfczh3et` ON `beers` (`unlock_date`)"
    ],
    "listRule": "@request.auth.role:lower = \"admin\" || @now > unlock_date",
    "name": "beers",
    "system": false,
    "type": "base",
    "updateRule": "@request.auth.role:lower = \"admin\"",
    "viewRule": "@request.auth.role:lower = \"admin\" || @now > unlock_date"
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443");

  return app.delete(collection);
})
