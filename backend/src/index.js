require('dotenv').config();
require('./db/connection');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3001;
const app = createApp();

app.listen(port, () => {
  console.log(`Production Orders API listening on http://localhost:${port}`);
});
