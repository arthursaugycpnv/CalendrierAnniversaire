// utils/validation.js
// Fonctions de validation partagées entre les routes

// Vérifie qu'un couple mois/jour existe dans le calendrier (refuse par ex. le 31 avril)
// Année de référence 2024 (bissextile) pour accepter le 29 février, comme la table dates
export const isValidMonthDay = (month, day) => {
    if (!Number.isInteger(month) || !Number.isInteger(day)) return false
    if (month < 1 || month > 12 || day < 1) return false

    // Date "déborde" sur le mois suivant si le jour n'existe pas (31 avril -> 1er mai)
    const date = new Date(Date.UTC(2024, month - 1, day))
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

// Convertit is_anonymous en 0 ou 1 (accepte 0, 1, true ou false)
// Retourne null si la valeur n'est pas valide (ex. 5, "abc")
export const parseIsAnonymous = (value) => {
    if (value === 0 || value === false) return 0
    if (value === 1 || value === true) return 1
    return null
}

// Vérifie que locations_id est null (pas de lieu) ou un entier positif
// L'existence du lieu en base est vérifiée ensuite par la clé étrangère
export const isValidLocationId = (value) => {
    if (value === null) return true
    return Number.isInteger(value) && value > 0
}
