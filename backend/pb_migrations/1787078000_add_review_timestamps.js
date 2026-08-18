/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("reviews");

  collection.fields.add(
    new AutodateField({
      name: "created",
      system: true,
      hidden: false,
      onCreate: true,
      onUpdate: false,
    }),
    new AutodateField({
      name: "updated",
      system: true,
      hidden: false,
      onCreate: true,
      onUpdate: true,
    }),
  );

  app.save(collection);

  // Give existing reviews a stable timestamp so chronological sorting works
  // immediately after upgrading an existing database.
  app.db().newQuery(`
    UPDATE reviews
    SET created = strftime('%Y-%m-%d %H:%M:%fZ', 'now'),
        updated = strftime('%Y-%m-%d %H:%M:%fZ', 'now')
    WHERE created = '' OR updated = ''
  `).execute();
}, (app) => {
  const collection = app.findCollectionByNameOrId("reviews");
  collection.fields.removeByName("created");
  collection.fields.removeByName("updated");

  return app.save(collection);
});
