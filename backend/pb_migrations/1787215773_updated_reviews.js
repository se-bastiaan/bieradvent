/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4163081445")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.id = user.id || @request.auth.role:lower = \"admin\"",
    "listRule": "@request.auth.id != \"\"",
    "updateRule": "@request.auth.id = user.id || @request.auth.role:lower = \"admin\"",
    "viewRule": "@request.auth.id != \"\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4163081445")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.id = user.id || @request.auth.role = \"admin\"",
    "listRule": "",
    "updateRule": "@request.auth.id = user.id || @request.auth.role = \"admin\"",
    "viewRule": ""
  }, collection)

  return app.save(collection)
})
