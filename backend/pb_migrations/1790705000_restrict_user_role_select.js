/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const existingUsers = app.findAllRecords("_pb_users_auth_");
    const normalizedRoles = [];
    for (let i = 0; i < existingUsers.length; i++) {
      const u = existingUsers[i];
      const raw = String(u.getString("role") || "").trim().toLowerCase();
      normalizedRoles.push({ id: u.id, role: raw === "admin" ? "admin" : "user" });
    }

    const collection = app.findCollectionByNameOrId("_pb_users_auth_");
    collection.fields.removeByName("role");
    collection.fields.add(
      new SelectField({
        id: "select_user_role",
        name: "role",
        required: true,
        maxSelect: 1,
        values: ["user", "admin"],
      }),
    );
    app.save(collection);

    for (let i = 0; i < normalizedRoles.length; i++) {
      const rec = app.findRecordById("_pb_users_auth_", normalizedRoles[i].id);
      rec.set("role", normalizedRoles[i].role);
      app.saveNoValidate(rec);
    }
  },
  (app) => {
    const existingUsers = app.findAllRecords("_pb_users_auth_");
    const savedRoles = [];
    for (let i = 0; i < existingUsers.length; i++) {
      savedRoles.push({ id: existingUsers[i].id, role: existingUsers[i].getString("role") });
    }

    const collection = app.findCollectionByNameOrId("_pb_users_auth_");
    collection.fields.removeByName("role");
    collection.fields.add(
      new TextField({
        id: "text1466534506",
        name: "role",
        required: false,
      }),
    );
    app.save(collection);

    for (let i = 0; i < savedRoles.length; i++) {
      const rec = app.findRecordById("_pb_users_auth_", savedRoles[i].id);
      rec.set("role", savedRoles[i].role);
      app.saveNoValidate(rec);
    }
  },
);
