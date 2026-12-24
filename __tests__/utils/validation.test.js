// __tests__/utils/validation.test.js
// Tests des fonctions de validation

import { describe, it, expect } from 'vitest'
import { isValidMonthDay, parseIsAnonymous, isValidLocationId } from '../../utils/validation.js'

describe('isValidMonthDay', () => {
    it('accepte une date qui existe', () => {
        expect(isValidMonthDay(8, 10)).toBe(true)
    })
    it('accepte le 29 février', () => {
        expect(isValidMonthDay(2, 29)).toBe(true)
    })
    it('refuse le 31 avril', () => {
        expect(isValidMonthDay(4, 31)).toBe(false)
    })
    it('refuse un mois hors 1-12', () => {
        expect(isValidMonthDay(13, 1)).toBe(false)
    })
})

describe('parseIsAnonymous', () => {
    it('convertit true et false en 1 et 0', () => {
        expect(parseIsAnonymous(true)).toBe(1)
        expect(parseIsAnonymous(false)).toBe(0)
    })
    it('refuse une valeur autre que 0, 1, true ou false', () => {
        expect(parseIsAnonymous(5)).toBe(null)
        expect(parseIsAnonymous('abc')).toBe(null)
    })
})

describe('isValidLocationId', () => {
    it('accepte null et un entier positif', () => {
        expect(isValidLocationId(null)).toBe(true)
        expect(isValidLocationId(3)).toBe(true)
    })
    it('refuse 0 et un texte', () => {
        expect(isValidLocationId(0)).toBe(false)
        expect(isValidLocationId('1')).toBe(false)
    })
})