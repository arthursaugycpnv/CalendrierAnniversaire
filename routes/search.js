// routes/search.js
// Route search

import { Router } from "express"

import db from "../db/db-search.js";

const searchRouter = Router()

searchRouter.get('/:month/:day/:range', async (req, res) => {
    try {
        const month = Number(req.params.month)
        const day = Number(req.params.day)
        const range = Number(req.params.range)

        if (!Number.isInteger(month) || month < 1 || month > 12) {
            return res.status(400).json({ error: "month doit être un entier entre 1 et 12" })
        }

        if (!Number.isInteger(day) || day < 1 || day > 31) {
            return res.status(400).json({ error: "day doit être un entier entre 1 et 12" })
        }

        if (!Number.isInteger(range) || range < 0 || range > 183) {
            return res.status(400).json({ error: "range doit être un entier entre 0 et 183" })
        }

        // TODO : Faire attention si qqn met 31 avril (qui n'existe pas), il n'aura juste rien et aucune erreur
        const birthdays = await db.findNearby(month, day, range)

        return res.json({ birthdays: birthdays })

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

export default searchRouter