import { createServer } from 'node:http';
const server = createServer((req, res) => {
 res.setHeader('Content-Type', 'application/json; charset=utf-8');
 if (req.method === 'GET' && req.url === '/') {
 res.statusCode = 200;
 return res.end(JSON.stringify({ mensaje: 'Servidor EPN' }));
 }
 if (req.method === 'GET' && req.url === '/salud') {
 res.statusCode = 200;
 return res.end(JSON.stringify({ estado: 'OK' }));
 }
 res.statusCode = 404;
 res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});
server.listen(3000, '127.0.0.1', () => {
 console.log('HTTP: http://127.0.0.1:3000');
});