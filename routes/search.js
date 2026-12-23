// routes/search.js
// Route search

import { Router } from "express"

import db from "../db/db-search.js";
import { isValidMonthDay } from "../utils/validation.js";
import { maskAnonymous } from "../utils/visibility.js";

const searchRouter = Router()

/**
 * @openapi
 * /api/search/{month}/{day}/{range}:
 *   get:
 *     summary: Retourne les anniversaires à moins de range jours d'une date.
 *     description: X
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: month
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *       - in: path
 *         name: day
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 31
 *       - in: path
 *         name: range
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 183
 *     responses:
 *       200:
 *         description: Retourne une liste d'anniversaires triée par distance
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 birthdays:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/birthdaySearch"
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       500:
 *         description: Erreur interne
 */
searchRouter.get('/:month/:day/:range', async (req, res) => {
    try {
        const month = Number(req.params.month)
        const day = Number(req.params.day)
        const range = Number(req.params.range)

        if (!Number.isInteger(month) || month < 1 || month > 12) {
            return res.status(400).json({ error: "month doit être un entier entre 1 et 12" })
        }

        if (!Number.isInteger(day) || day < 1 || day > 31) {
            return res.status(400).json({ error: "day doit être un entier entre 1 et 31" })
        }

        // Refuse les jours qui n'existent pas dans le mois (31 avril, 30 février...)
        if (!isValidMonthDay(month, day)) {
            return res.status(400).json({ error: "Date invalide : ce jour n'existe pas dans le calendrier (ex. 31 avril)" })
        }

        if (!Number.isInteger(range) || range < 0 || range > 183) {
            return res.status(400).json({ error: "range doit être un entier entre 0 et 183" })
        }

        const rows = await db.findNearby(month, day, range)

        // Le nom des anniversaires anonymes des autres utilisateurs est masqué
        const birthdays = maskAnonymous(rows, req.auth.userId)

        return res.json({ birthdays: birthdays })

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

export default searchRouter