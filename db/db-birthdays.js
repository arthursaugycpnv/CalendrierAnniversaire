// db/db-birthdays.js

// Requêtes sql pour anniversaire

import pool from "./db-connection.js"

const db = {
    findAll: async () => {
        // Le masquage du nom des anniversaires anonymes se fait dans la route (utils/visibility.js)
        const [rows] = await pool.execute("SELECT * FROM birthdays")
        return rows
    },
    findByUserId: async (user_id) => {
        const [rows] = await pool.execute("SELECT * FROM birthdays WHERE users_id=?", [user_id])
        return rows
    },
    createBirthday: async (name, type, is_anonymous, users_id, locations_id, dates_month, dates_day) => {
        // users_id vient du token JWT ; son existence est garantie par la clé étrangère fk_birthdays_users
        // (erreur ER_NO_REFERENCED_ROW_2 traduite en 400 dans la route)
        const [result] = await pool.execute("INSERT INTO birthdays(name, type, is_anonymous, users_id, locations_id, dates_month, dates_day) VALUES (?, ?, ?, ?, ?, ?, ?)", [name, type, is_anonymous, users_id, locations_id, dates_month, dates_day])

        if (result.affectedRows !== 1) {
            return { sql_answer: false, birthday: null }
        }

        // Renvoie la ligne complète telle qu'enregistrée (avec son id)
        const [rows] = await pool.execute("SELECT * FROM birthdays WHERE id = ?", [result.insertId])
        return { sql_answer: true, birthday: rows[0] }
    },
    updateBirthday: async (id, name, type, is_anonymous, user_id, locations_id, month, day) => {
        // Le WHERE users_id = ? empêche de modifier l'anniversaire d'un autre utilisateur
        const [result] = await pool.execute("UPDATE birthdays SET name = ?, type = ?, is_anonymous = ?, locations_id = ?, dates_month = ?, dates_day = ? WHERE id = ? AND users_id = ?", [name, type, is_anonymous, locations_id, month, day, id, user_id])

        if (result.affectedRows !== 1) {
            return { sql_answer: false, birthday: null }
        }

        // Renvoie la ligne complète telle qu'enregistrée (même forme que createBirthday)
        const [rows] = await pool.execute("SELECT * FROM birthdays WHERE id = ?", [id])
        return { sql_answer: true, birthday: rows[0] }
    },
    deleteBirthday: async (id, user_id) => {
        const [rows] = await pool.execute("DELETE FROM birthdays WHERE id = ? AND users_id = ?", [id, user_id])
        // Vérifier qu'une ligne a bien été modifiée
        return { sql_answer: rows.affectedRows === 1 }
    }
}

export default db