// routes/birthdays.js
// Route birthdays

import { Router } from "express"

import db from "../db/db-birthdays.js";
import auth from "../middlewares/auth.js";
import { isValidMonthDay } from "../utils/validation.js";
import { maskAnonymous } from "../utils/visibility.js";

const birthdaysRouter = Router()

/**
 * @openapi
 * /api/activities:
 *   get:
 *     summary: Retourne la liste des anniversaires.
 *     description: X
 *     parameters: 
 *  
 *     responses:
 *       200:
 *         description: Retourne une liste d'anniversaires
 *         content:
 *             application/json:
 *              schema:
 *                  type: array
 *                  items:
 *                    $ref: "#/components/schemas/birthday"
 *       500:
 *         description: system exception describing the error.
 */

birthdaysRouter.get('', async (req, res) => {
    try {

        const rows = await db.findAll()

        // Le nom des anniversaires anonymes des autres utilisateurs est masqué
        const birthdays = maskAnonymous(rows, req.auth.userId)

        return res.json({ birthdays })
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

birthdaysRouter.get('/me', async (req, res) => {
    try {
        const user_id = req.auth.userId

        const birthdays = await db.findByUserId(user_id)

        return res.json({ birthdays })
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

birthdaysRouter.post('', async (req, res) => {
    try {
        const name = req.body.name
        const month = Number(req.body.month)
        const day = Number(req.body.day)

        let type = req.body.type
        let is_anonymous = req.body.is_anonymous
        let locations_id = req.body.locations_id

        // Traitement valeur par défaut
        if (typeof type === "undefined") type = "person"
        if (typeof is_anonymous === "undefined") is_anonymous = 0
        if (typeof locations_id === "undefined") locations_id = null

        if (!name || !month || !day) {
            return res.status(400).json({ error: 'Champs obligatoires : name, month, day' })
        }

        if (!['person', 'event'].includes(type)) {
            return res.status(400).json({ error: "type doit valoir 'person' ou 'event'" })
        }

        if (typeof name !== 'string' || name.length > 45) {
            return res.status(400).json({ error: 'name invalide (45 caractères max)' })
        }

        if (!isValidMonthDay(month, day)) {
            return res.status(400).json({ error: "Date invalide : ce jour n'existe pas dans le calendrier (ex. 31 avril)" })
        }

        const user_id = req.auth.userId

        const { sql_answer, birthday } = await db.createBirthday(name, type, is_anonymous, user_id, locations_id, month, day)

        if (sql_answer) {
            return res.json({ birthday: birthday })
        } else {
            // Aucune ligne insérée sans erreur MySQL : cas anormal
            return res.status(500).json({ error: "L'anniversaire n'a pas pu être créé." })
        }
    } catch (error) {
        // locations_id ou utilisateur du token inexistant -> 400 au lieu de 500
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ error: "locations_id ou utilisateur inexistant" })
        }

        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

birthdaysRouter.put('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id)

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'id invalide' })
        }

        const name = req.body.name
        const month = Number(req.body.month)
        const day = Number(req.body.day)

        let type = req.body.type
        let is_anonymous = req.body.is_anonymous
        let locations_id = req.body.locations_id

        // Traitement valeur par défaut
        if (typeof type === "undefined") type = "person"
        if (typeof is_anonymous === "undefined") is_anonymous = 0
        if (typeof locations_id === "undefined") locations_id = null

        if (!name || !month || !day) {
            return res.status(400).json({ error: 'Champs obligatoires : name, month, day' })
        }

        if (!['person', 'event'].includes(type)) {
            return res.status(400).json({ error: "type doit valoir 'person' ou 'event'" })
        }

        if (typeof name !== 'string' || name.length > 45) {
            return res.status(400).json({ error: 'name invalide (45 caractères max)' })
        }

        if (!isValidMonthDay(month, day)) {
            return res.status(400).json({ error: "Date invalide : ce jour n'existe pas dans le calendrier (ex. 31 avril)" })
        }

        const user_id = req.auth.userId

        const { sql_answer, birthday } = await db.updateBirthday(id, name, type, is_anonymous, user_id, locations_id, month, day)

        if (sql_answer) {
            return res.json({ birthday: birthday })
        } else {
            return res.status(404).json({ error: 'Anniversaire introuvable' })
        }
    } catch (error) {
        // Lieu ou date inexistant -> 400 au lieu de 500
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ error: "locations_id ou utilisateur inexistant" })
        }

        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

birthdaysRouter.delete('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id)

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'id invalide' })
        }

        const user_id = req.auth.userId

        const { sql_answer } = await db.deleteBirthday(id, user_id)

        if (sql_answer) {
            return res.status(200).json({ message: `L'anniversaire ${id} a bien été supprimé` })
        } else {
            return res.status(404).json({ error: 'Anniversaire introuvable' })
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

export default birthdaysRouter