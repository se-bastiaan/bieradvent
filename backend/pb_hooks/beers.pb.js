routerAdd("GET", "/api/custom/secret-beers", (e) => {
    const beers = arrayOf(new Record())

    $app
        .recordQuery("beers")
        .select("id", "unlock_date")
        .orderBy("unlock_date ASC")
        .all(beers)

    return e.json(200, beers.map((beer) => ({
            id: beer.id,
            unlock_date: beer.get("unlock_date"),
        })),
    )
})
