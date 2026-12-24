// __tests__/utils/visibility.test.js
// Tests du masquage des anniversaires anonymes

import { describe, it, expect } from 'vitest'
import { maskAnonymous } from '../../utils/visibility.js'

const rows = [
    { id: 1, name: 'Secret', is_anonymous: 1, users_id: 1 },
    { id: 2, name: 'Public', is_anonymous: 0, users_id: 1 },
]

describe('maskAnonymous', () => {
    it("masque le nom d'un anonyme pour un autre utilisateur", () => {
        const result = maskAnonymous(rows, 2)
        expect(result[0].name).toBe('Anonyme')
        expect(result[1].name).toBe('Public')
    })
    it('laisse le vrai nom au créateur', () => {
        expect(maskAnonymous(rows, 1)[0].name).toBe('Secret')
    })
    it("ne modifie pas les lignes d'origine", () => {
        maskAnonymous(rows, 2)
        expect(rows[0].name).toBe('Secret')
    })
})