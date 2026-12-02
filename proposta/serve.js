// Servidor estático mínimo para visualizar a proposta (sem dependências).
// Uso: node proposta/serve.js  ->  http://localhost:5050
const http = require('http');
const fs = require('fs');
const path = require('path');

const raiz = __dirname;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const arquivo = path.normalize(path.join(raiz, url === '/' ? 'index.html' : url));
    if (!arquivo.startsWith(raiz)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(arquivo, (erro, dados) => {
      if (erro) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Arquivo não encontrado');
        return;
      }
      res.writeHead(200, { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' }).end(dados);
    });
  })
  .listen(5050, () => console.log('Proposta em http://localhost:5050'));
