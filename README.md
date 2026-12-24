# CalendrierAnniversaire
 
API REST pour gérer un calendrier d'anniversaires : ajout, modification, suppression et recherche des anniversaires proches d'une date.
 
Node.js (Express) · MySQL · authentification par token JWT · documentation Swagger.
 
## Installation
 
1. Créer la base de données avec le script `docs/script_CalendrierAnniversaire_v3_02.12.26.sql`.
2. Copier `.env.example` en `.env` et le remplir :
 
   | Variable | Rôle |
   | --- | --- |
   | `DB_HOST`, `DB_PORT` | Serveur MySQL |
   | `DB_USER`, `DB_PASSWORD` | Compte MySQL |
   | `DB_DATABASE` | `calendrier_anniversaire` |
   | `PORT` | Port de l'API (ex. `3000`) |
   | `JWT_SECRET` | Clé de signature des tokens |
 
3. Installer et lancer :
 
```Shell
npm install
npm start
```
 
## Utilisation
 
- Documentation de l'API : `http://localhost:3000/api-docs`
- Créer un compte avec `POST /api/users/create`, puis se connecter avec `POST /api/users/login` pour obtenir un token.
- Les routes `/api/birthdays` et `/api/search` demandent le header `Authorization: Bearer <token>`.
 
## Tests
 
```Shell
npm run test:run
```
 
## Documentation
 
Le dossier `docs/` contient le MCD, le MLD, le script SQL et le journal de travail.