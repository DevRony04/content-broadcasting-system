import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';

const PORT = parseInt(process.env.PORT, 10) || 3000;

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║   Content Broadcasting System — running      ║
  ║   http://localhost:${PORT}                      ║
  ║   Health: http://localhost:${PORT}/              ║
  ╚══════════════════════════════════════════════╝
  `);
});
