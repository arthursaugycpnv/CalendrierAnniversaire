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
