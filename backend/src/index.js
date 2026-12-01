require('dotenv').config();
require('./db/connection');
const { seedIfEmpty } = require('./db/seed');
const { createApp } = require('./app');

seedIfEmpty();

const port = Number(process.env.PORT) || 3001;
const app = createApp();

app.listen(port, () => {
  console.log(`Production Orders API listening on http://localhost:${port}`);
});
