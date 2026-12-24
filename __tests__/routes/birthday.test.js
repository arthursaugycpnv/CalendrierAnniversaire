// __tests__/routes/birthday.test.js
// Tests des routes /api/birthdays, avec une base de données simulée

import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../../app.js'
import db from '../../db/db-birthdays.js'

vi.mock('../../db/db-birthdays.js', () => ({
    default: {
        findAll: vi.fn(),
        findByUserId: vi.fn(),
        createBirthday: vi.fn(),
        updateBirthday: vi.fn(),
        deleteBirthday: vi.fn(),
    },
}))

// Token valide pour l'utilisateur 1, signé avec la même clé que l'API
const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET)

beforeEach(() => {
    vi.clearAllMocks()
})

describe('GET /api/birthdays', () => {
    it('renvoie 401 sans token', async () => {
        const res = await request(app).get('/api/birthdays')
        expect(res.status).toBe(401)
    })

    it("masque le nom des anonymes d'un autre utilisateur", async () => {
        db.findAll.mockResolvedValue([{ id: 1, name: 'Secret', is_anonymous: 1, users_id: 2 }])

        const res = await request(app).get('/api/birthdays').set('Authorization', `Bearer ${token}`)

        expect(res.status).toBe(200)
        expect(res.body.birthdays[0].name).toBe('Anonyme')
    })
})

describe('POST /api/birthdays', () => {
    it('renvoie 400 pour le 31 avril sans appeler la base', async () => {
        const res = await request(app)
            .post('/api/birthdays')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Test', month: 4, day: 31 })

        expect(res.status).toBe(400)
        expect(db.createBirthday).not.toHaveBeenCalled()
    })

    it("crée l'anniversaire avec l'id de l'utilisateur du token", async () => {
        db.createBirthday.mockResolvedValue({ sql_answer: true, birthday: { id: 1, name: 'Test' } })

        const res = await request(app)
            .post('/api/birthdays')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Test', month: 8, day: 10 })

        expect(res.status).toBe(200)
        expect(db.createBirthday).toHaveBeenCalledWith('Test', 'person', 0, 1, null, 8, 10)
    })
})