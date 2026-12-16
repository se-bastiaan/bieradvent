/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const reviews = app.findCollectionByNameOrId("pbc_4163081445");

    // Remove unused userAvatar field (UI uses initial-letter placeholders only)
    reviews.fields.removeByName("userAvatar");

    // Drop redundant idx_reviews_beer (covered by leftmost prefix of idx_reviews_beer_user)
    unmarshal(
      {
        indexes: [
          "CREATE UNIQUE INDEX `idx_reviews_beer_user` ON `reviews` (`beer`, `user`)",
          "CREATE INDEX `idx_reviews_user` ON `reviews` (`user`)",
        ],
      },
      reviews,
    );

    return app.save(reviews);
  },
  (app) => {
    const reviews = app.findCollectionByNameOrId("pbc_4163081445");

    reviews.fields.add(
      new Field({
        autogeneratePattern: "",
        hidden: false,
        id: "text4133666789",
        max: 0,
        min: 0,
        name: "userAvatar",
        pattern: "",
        presentable: false,
        primaryKey: false,
        required: false,
        system: false,
        type: "text",
      }),
    );

    unmarshal(
      {
        indexes: [
          "CREATE UNIQUE INDEX `idx_reviews_beer_user` ON `reviews` (`beer`, `user`)",
          "CREATE INDEX `idx_reviews_beer` ON `reviews` (`beer`)",
          "CREATE INDEX `idx_reviews_user` ON `reviews` (`user`)",
        ],
      },
      reviews,
    );

    return app.save(reviews);
  },
);
