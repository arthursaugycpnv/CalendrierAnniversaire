// db/db-search.js

// Requête sql pour recherche

import pool from "./db-connection.js"

const db = {
    findNearby: async (month, day, range) => {
        /*
        * SELECT ... distance   -> distance circulaire entre l'anniversaire (d) et la date (t)
        *                             ABS(...)       : écart direct dans l'année
        *                             366 - ABS(...) : écart en passant par le changement d'année
        *                             LEAST(...)     : on garde le plus court des deux
        *                             Ex : 30 déc (365) et 3 janv (3) -> LEAST(362, 4) = 4 jours
        */
        // Le masquage du nom des anniversaires anonymes se fait dans la route (utils/visibility.js)
        const [rows] = await pool.execute(
            `SELECT b.*,
                LEAST(ABS(d.day_of_year - t.day_of_year),
                    366 - ABS(d.day_of_year - t.day_of_year)) AS distance
            FROM birthdays b
            JOIN dates d ON d.month = b.dates_month AND d.day = b.dates_day
            JOIN dates t ON t.month = ? AND t.day = ?
            HAVING distance <= ?
            ORDER BY distance`,
            [month, day, range]
        )
        return rows
    },
}

export default db