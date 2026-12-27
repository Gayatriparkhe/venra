/**
 * VENRA DIGITAL STUDIO — Unified Node.js CMS & Vercel Serverless Entrypoint
 * Local:  node server.js (or npm start)
 * Vercel: routed via vercel.json -> @vercel/node
 */
'use strict';

const http = require('node:http');
const { handleRequest } = require('./cms-core');

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 8765;
  const HOST = process.env.HOST || '127.0.0.1';

  const server = http.createServer((req, res) => {
    handleRequest(req, res);
  });

  server.listen(PORT, HOST, () => {
    console.log(`VENRA Studio CMS running at http://${HOST}:${PORT}`);
    console.log(`Admin Panel available at http://${HOST}:${PORT}/admin`);
  });
}

module.exports = async function handler(req, res) {
  return handleRequest(req, res);
};
