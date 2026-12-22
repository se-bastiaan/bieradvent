/// <reference path="../pb_data/types.d.ts" />

routerAdd("GET", "/api/custom/secret-beers", (e) => {
    // Defined inside handler because PocketBase JSVM runs route callbacks without top-level bindings
    function lastSundayUtcMs(year, monthIndex) {
        const d = new Date(Date.UTC(year, monthIndex + 1, 0, 1, 0, 0))
        d.setUTCDate(d.getUTCDate() - d.getUTCDay())
        return d.getTime()
    }

    function getAmsterdamOffsetMs(d) {
        const y = d.getUTCFullYear()
        const t = d.getTime()
        return t >= lastSundayUtcMs(y, 2) && t < lastSundayUtcMs(y, 9) ? 7200000 : 3600000
    }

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

    // Deduplicate by calendar date (YYYY-MM-DD in Europe/Amsterdam) so locked dates never reveal multiple beers before unlock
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
        if (unlock) {
            try {
                // PocketBase stores UTC ("YYYY-MM-DD HH:mm:ss.SSSZ"). Normalize to ISO UTC before applying Europe/Amsterdam CET/CEST offset.
                let iso = String(unlock).trim().replace(" ", "T")
                if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso)) {
                    iso += "Z"
                }
                const d = new Date(iso)
                if (!isNaN(d.getTime())) {
                    const amsTime = new Date(d.getTime() + getAmsterdamOffsetMs(d))
                    dateKey = amsTime.toISOString().slice(0, 10)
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

