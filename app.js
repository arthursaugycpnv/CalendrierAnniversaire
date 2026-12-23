// Import librairie express
import express from 'express';

import swaggerUi from 'swagger-ui-express';
import { openApiSpecification } from './swagger.js'
import auth from "./middlewares/auth.js";

import birthdaysRouter from './routes/birthdays.js';
import usersRouter from './routes/users.js'
import searchRouter from './routes/search.js'

// Création du serveur web en utilisant express
const app = express();
const port = 3000;

app.use(express.json())

// doc swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpecification, { explorer: true }));

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// La liste universelle et la recherche sont réservées aux utilisateurs connectés (token JWT obligatoire).
// Le nom des anniversaires anonymes n'est visible que par leur créateur (voir utils/visibility.js).
app.use('/api/birthdays', auth, birthdaysRouter)
app.use('/api/search', auth, searchRouter)
app.use('/api/users', usersRouter)

export default app
