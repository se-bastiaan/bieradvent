routerAdd("GET", "/api/custom/secret-beers", (e) => {
    const beers = arrayOf(new Record())

    $app
        .recordQuery("beers")
        .select("id", "unlock_date")
        .orderBy("unlock_date ASC")
        .all(beers)

    // Deduplicate by calendar date (YYYY-MM-DD in Europe/Amsterdam) so locked dates never reveal multiple beers before unlock
    const seenDates = {}
    const result = []

    for (let i = 0; i < beers.length; i++) {
        const b = beers[i]
        const unlock = b.get("unlock_date")
        let dateKey = ""
        if (unlock) {
            try {
                // In PocketBase, unlock is UTC. In December in Amsterdam, CET is UTC+1 (+3600000 ms).
                const d = new Date(String(unlock).replace(" ", "T"))
                const amsTime = new Date(d.getTime() + 3600000)
                dateKey = amsTime.toISOString().slice(0, 10)
            } catch (err) {
                dateKey = String(unlock).slice(0, 10)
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

