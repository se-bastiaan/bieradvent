/// <reference path="../pb_data/types.d.ts" />

routerAdd("GET", "/api/custom/secret-beers", (e) => {
    const beers = arrayOf(new Record())

    try {
        e.app
            .recordQuery("beers")
            .select("id", "unlock_date")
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
        const unlock = b.get("unlock_date")
        let dateKey = ""
        if (unlock) {
            try {
                // PocketBase stores UTC ("YYYY-MM-DD HH:mm:ss.SSSZ"). Normalize to ISO UTC before shifting to CET (UTC+1 in Dec).
                let iso = String(unlock).trim().replace(" ", "T")
                if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso)) {
                    iso += "Z"
                }
                const d = new Date(iso)
                if (!isNaN(d.getTime())) {
                    const amsTime = new Date(d.getTime() + 3600000)
                    dateKey = amsTime.toISOString().slice(0, 10)
                }
            } catch (_) {
                dateKey = ""
            }
        }
        if (dateKey && !seenDates[dateKey]) {
            const monthNum = parseInt(dateKey.slice(5, 7), 10)
            const dayNum = parseInt(dateKey.slice(8, 10), 10)
            if (monthNum !== 12 || isNaN(dayNum) || dayNum < 1 || dayNum > 24) {
                continue
            }
            seenDates[dateKey] = true
            result.push({
                id: b.id,
                unlock_date: unlock,
            })
        }
    }

    return e.json(200, result)
})

