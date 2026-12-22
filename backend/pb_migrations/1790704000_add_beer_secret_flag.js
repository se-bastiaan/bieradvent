/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // add field
  collection.fields.add(new Field({
    "hidden": false,
    "id": "bool_beer_secret",
    "name": "secret",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  app.save(collection)

  // Preserve previous hidden behavior for beers outside December 1-24
  const beers = app.findAllRecords("beers")
  for (let i = 0; i < beers.length; i++) {
    const b = beers[i]
    const unlock = b.get("unlock_date")
    let monthNum = NaN
    let dayNum = NaN
    if (unlock) {
      try {
        let iso = String(unlock).trim().replace(" ", "T")
        if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso)) {
          iso += "Z"
        }
        const d = new Date(iso)
        if (!isNaN(d.getTime())) {
          const amsTime = new Date(d.getTime() + 3600000)
          const dateKey = amsTime.toISOString().slice(0, 10)
          monthNum = parseInt(dateKey.slice(5, 7), 10)
          dayNum = parseInt(dateKey.slice(8, 10), 10)
        }
      } catch (_) {
        // leave NaN so it gets treated as outside Dec 1-24
      }
    }
    if (monthNum !== 12 || isNaN(dayNum) || dayNum < 1 || dayNum > 24) {
      b.set("secret", true)
      app.saveNoValidate(b)
    }
  }
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2021087443")

  // remove field
  collection.fields.removeById("bool_beer_secret")

  return app.save(collection)
})
