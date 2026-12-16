/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    // 1. Users: admin-only updates (prevent self-rename spoofing) and align name max with reviews.userName (120)
    const users = app.findCollectionByNameOrId("_pb_users_auth_");
    unmarshal(
      {
        updateRule: '@request.auth.role:lower = "admin"',
      },
      users,
    );
    const nameField = users.fields.getByName("name");
    if (nameField) nameField.max = 120;
    app.save(users);

    // 2. Reviews: admin-only delete so participants cannot post-peek-delete to erase blind-rating unlock traces
    const reviews = app.findCollectionByNameOrId("pbc_4163081445");
    unmarshal(
      {
        deleteRule: '@request.auth.role:lower = "admin"',
      },
      reviews,
    );
    app.save(reviews);
  },
  (app) => {
    const users = app.findCollectionByNameOrId("_pb_users_auth_");
    unmarshal(
      {
        updateRule:
          '@request.auth.role:lower = "admin" || (id = @request.auth.id && @request.body.role:isset = false)',
      },
      users,
    );
    const nameField = users.fields.getByName("name");
    if (nameField) nameField.max = 255;
    app.save(users);

    const reviews = app.findCollectionByNameOrId("pbc_4163081445");
    unmarshal(
      {
        deleteRule: '@request.auth.id = user.id || @request.auth.role:lower = "admin"',
      },
      reviews,
    );
    app.save(reviews);
  },
);
