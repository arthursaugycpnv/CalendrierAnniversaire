// utils/visibility.js
// Règles de visibilité des anniversaires renvoyés aux utilisateurs

export function maskAnonymous(birthdays, userId) {
    const result = []

    for (const birthday of birthdays) {
        const isAnonymous = birthday.is_anonymous === 1
        const isOwner = birthday.users_id === userId

        if (isAnonymous && !isOwner) {
            // Copie de la ligne pour ne pas modifier l'objet d'origine
            const maskedBirthday = Object.assign({}, birthday)
            maskedBirthday.name = 'Anonyme'

            result.push(maskedBirthday)
        } else {
            result.push(birthday)
        }
    }

    return result
}