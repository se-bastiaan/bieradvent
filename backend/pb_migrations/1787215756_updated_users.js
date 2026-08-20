/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.role:lower = \"admin\"",
    "deleteRule": "@request.auth.role:lower = \"admin\"",
    "listRule": "@request.auth.role:lower = \"admin\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.role = \"admin\"",
    "deleteRule": "id = @request.auth.id",
    "listRule": "@request.auth.role = \"admin\""
  }, collection)

  return app.save(collection)
})
