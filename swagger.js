// swagger.js
// Configuration de la documentation de l'API (swagger-jsdoc), accessible sur /api-docs

import swaggerJsdoc from 'swagger-jsdoc'

const options = {
    definition: {
        openapi: '3.0.4',
        info: {
            title: 'CalendrierAnniversaire',
            description: 'API REST pour chercher, ajouter, mettre à jour, supprimer des anniversaires',
            version: '1.0.0',
        },
        servers : [
            {
                url : 'http://localhost:3000/',
            },
        ],
        "components":
        {
            // Token JWT obtenu via /api/users/login, envoyé dans le header Authorization: Bearer <token>
            "securitySchemes":
            {
                "bearerAuth": { "type": "http", "scheme": "bearer", "bearerFormat": "JWT" }
            },
            "schemas":
            {
                "birthday":
                {
                    "type": "object",
                    "properties":
                    {
                        "id": { "type": "integer", "example": 1, "description": "Identifiant de l'anniversaire" },
                        "name": { "type": "string", "example": "Michel", "description": "Nom (de la personne ou de l'anniversaire) relié à l'anniversaire"  },
                        "type" : { "type": "string", "enum": ["person", "event"], "example": "person", "description": "Type de l'anniversaire (d'une personne ou d'un événement)"  },
                        "is_anonymous" : {"type": "integer", "example": 1, "description": "Booléen indiquant si les données doivent restées secretes"},
                        "users_id": { "type": "integer", "example": 1 },
                        "locations_id": { "type": "integer", "nullable": true, "example": null },
                        "dates_month": { "type": "integer", "example": 8 },
                        "dates_day": { "type": "integer", "example": 10 }
                    },
                    required: ['id', 'name', 'type', "is_anonymous"]
                },
                "birthdayInput":
                {
                    "type": "object",
                    "properties":
                    {
                        "name": { "type": "string", "maxLength": 45, "example": "Michel" },
                        "month": { "type": "integer", "minimum": 1, "maximum": 12, "example": 8 },
                        "day": { "type": "integer", "minimum": 1, "maximum": 31, "example": 10 },
                        "type": { "type": "string", "enum": ["person", "event"], "default": "person" },
                        "is_anonymous": { "type": "integer", "enum": [0, 1], "default": 0 },
                        "locations_id": { "type": "integer", "nullable": true, "default": null }
                    },
                    required: ['name', 'month', 'day']
                },
                "birthdaySearch":
                {
                    "allOf":
                    [
                        { "$ref": "#/components/schemas/birthday" },
                        { "type": "object", "properties": { "distance": { "type": "integer", "example": 2 } } }
                    ]
                },
                "userCreate":
                {
                    "type": "object",
                    "properties":
                    {
                        "username": { "type": "string", "example": "arthur" },
                        "password": { "type": "string", "example": "motdepasse" },
                        "firstname": { "type": "string", "example": "Arthur" },
                        "lastname": { "type": "string", "example": "Saugy" }
                    },
                    required: ['username', 'password', 'firstname', 'lastname']
                },
                "userLogin":
                {
                    "type": "object",
                    "properties":
                    {
                        "username": { "type": "string", "example": "arthur" },
                        "password": { "type": "string", "example": "motdepasse" }
                    },
                    required: ['username', 'password']
                },
            },
            "parameters":
            {
                "birthdayId": { "in": "path", "name": "id", "required": true, "schema": { "type": "integer", "minimum": 1 } }
            }
        }
    },
    apis: ['./routes/*.js'], // where to find information to generate documentation
};

const openApiSpecification = swaggerJsdoc(options);
export {openApiSpecification};
