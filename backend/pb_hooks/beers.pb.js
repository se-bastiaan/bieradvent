/// <reference path="../pb_data/types.d.ts" />

routerAdd("GET", "/api/custom/secret-beers", (e) => {
    // Load inside handler because PocketBase JSVM runs route callbacks without top-level bindings
    const { getBrandConfig } = require(`${__hooks}/brand_config.js`)
    const brand = getBrandConfig()
    const zone = new Timezone(brand.timezone)

    const beers = arrayOf(new Record())

    try {
        e.app
            .recordQuery("beers")
            .select("id", "unlock_date", "secret")
            .orderBy("unlock_date ASC")
            .all(beers)
    } catch (err) {
        e.app.logger().error("Failed to query secret-beers", "error", err)
        return e.json(500, { message: "Kon bieren niet ophalen." })
    }

    // Deduplicate by calendar date (YYYY-MM-DD in configured brand timezone) so locked dates never reveal multiple beers before unlock
    const seenDates = {}
    const result = []

    for (let i = 0; i < beers.length; i++) {
        const b = beers[i]
        // Skip secret bonus beers before seenDates so they never hide a normal beer on the same date
        if (b.getBool("secret")) {
            continue
        }
        const unlock = b.get("unlock_date")
        let dateKey = ""
        const rawUnlock = String(unlock || "").trim()
        // Check non-empty first because new DateTime("") returns the current timestamp in PocketBase
        if (rawUnlock) {
            try {
                const dt = new DateTime(rawUnlock)
                if (!dt.isZero()) {
                    dateKey = dt.time().in(zone).format("2006-01-02")
                }
            } catch (_) {
                dateKey = ""
            }
        }
        if (dateKey && !seenDates[dateKey]) {
            seenDates[dateKey] = true
            result.push({
                id: b.id,
                unlock_date: unlock,
            })
        }
    }

    return e.json(200, result)
})

