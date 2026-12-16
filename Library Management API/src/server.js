require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/db');

const port = Number(process.env.PORT) || 3000;
let server;

async function start() {
  await connectDatabase();
  server = app.listen(port, () => console.info(`Library API listening on port ${port}.`));
}

async function shutdown(signal) {
  console.info(`${signal} received; shutting down.`);
  if (server) server.close();
  const mongoose = require('mongoose');
  await mongoose.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
start().catch((error) => {
  console.error('Failed to start the API:', error.message);
  process.exit(1);
});
