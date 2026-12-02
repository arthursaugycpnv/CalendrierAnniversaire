// db/db-connection.js

// Requête sql pour recherche

import pool from "./db-connection.js"

const db = {
    findByDate: async (month, day) => {
        const [rows] = await pool.execute("SELECT * from ")
    }
}

export default db