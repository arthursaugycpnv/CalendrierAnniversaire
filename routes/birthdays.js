// routes/birthdays.js
// Route birthdays

import { Router } from "express"

import db from "../db/db-birthdays.js";
import auth from "../middlewares/auth.js";
import { isValidMonthDay, parseIsAnonymous, isValidLocationId } from "../utils/validation.js";
import { maskAnonymous } from "../utils/visibility.js";

const birthdaysRouter = Router()

/**
 * @openapi
 * /api/birthdays:
 *   get:
 *     summary: Retourne la liste des anniversaires.
 *     description: X
 *     tags: [Birthdays]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Retourne une liste d'anniversaires
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 birthdays:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/birthday"
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       500:
 *         description: Erreur interne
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

/**
 * @openapi
 * /api/birthdays/me:
 *   get:
 *     summary: Retourne les anniversaires de l'utilisateur connecté.
 *     description: X
 *     tags: [Birthdays]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Retourne une liste d'anniversaires
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 birthdays:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/birthday"
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       500:
 *         description: Erreur interne
 */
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

/**
 * @openapi
 * /api/birthdays:
 *   post:
 *     summary: Crée un anniversaire.
 *     description: X
 *     tags: [Birthdays]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/birthdayInput"
 *     responses:
 *       200:
 *         description: Retourne l'anniversaire créé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 birthday:
 *                   $ref: "#/components/schemas/birthday"
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       500:
 *         description: Erreur interne
 */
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

        // is_anonymous ramené à 0 ou 1, sinon le masquage du nom ne fonctionnerait pas (ex. valeur 5)
        is_anonymous = parseIsAnonymous(is_anonymous)
        if (is_anonymous === null) {
            return res.status(400).json({ error: "is_anonymous doit valoir 0, 1, true ou false" })
        }

        if (!isValidLocationId(locations_id)) {
            return res.status(400).json({ error: "locations_id doit être un entier positif ou null" })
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

/**
 * @openapi
 * /api/birthdays/{id}:
 *   put:
 *     summary: Modifie un anniversaire de l'utilisateur connecté.
 *     description: X
 *     tags: [Birthdays]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/birthdayId"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/birthdayInput"
 *     responses:
 *       200:
 *         description: Retourne l'anniversaire modifié
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 birthday:
 *                   $ref: "#/components/schemas/birthday"
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       404:
 *         description: Anniversaire introuvable
 *       500:
 *         description: Erreur interne
 */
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

        // is_anonymous ramené à 0 ou 1, sinon le masquage du nom ne fonctionnerait pas (ex. valeur 5)
        is_anonymous = parseIsAnonymous(is_anonymous)
        if (is_anonymous === null) {
            return res.status(400).json({ error: "is_anonymous doit valoir 0, 1, true ou false" })
        }

        if (!isValidLocationId(locations_id)) {
            return res.status(400).json({ error: "locations_id doit être un entier positif ou null" })
        }

        const user_id = req.auth.userId

        const { sql_answer, birthday } = await db.updateBirthday(id, name, type, is_anonymous, user_id, locations_id, month, day)

        if (sql_answer) {
            return res.json({ birthday: birthday })
        } else {
            return res.status(404).json({ error: 'Anniversaire introuvable' })
        }
    } catch (error) {
        // locations_id inexistant -> 400 au lieu de 500
        // (la date est déjà validée et l'UPDATE ne modifie pas users_id)
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ error: "locations_id inexistant" })
        }

        console.log(error);
        res.status(500).json({ error: "Une erreur interne est survenue." })
    }
})

/**
 * @openapi
 * /api/birthdays/{id}:
 *   delete:
 *     summary: Supprime un anniversaire de l'utilisateur connecté.
 *     description: X
 *     tags: [Birthdays]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/birthdayId"
 *     responses:
 *       200:
 *         description: Retourne un message de confirmation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Token manquant, invalide ou expiré
 *       404:
 *         description: Anniversaire introuvable
 *       500:
 *         description: Erreur interne
 */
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