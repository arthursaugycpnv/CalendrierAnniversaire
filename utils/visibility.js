// utils/visibility.js
// Règles de visibilité des anniversaires renvoyés aux utilisateurs

// Remplace le nom des anniversaires anonymes par 'Anonyme',
// sauf pour leur créateur qui voit toujours le vrai nom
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