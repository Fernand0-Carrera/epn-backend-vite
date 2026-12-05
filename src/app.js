import express from 'express';
import { crearRepositorio } from './repositories/estudiantes.repository.js';
import { ApiError, crearServicio } from './services/estudiantes.service.js';
import { crearRouter } from './routes/estudiantes.routes.js';
import { crearRepositorioCursos } from './repositories/cursos.repository.js';
import { crearServicioCursos } from './services/cursos.service.js';
import { crearRouterCursos } from './routes/cursos.routes.js';

export function crearApp() {
  const app = express();
  const servicio = crearServicio(crearRepositorio());
  const servicioCursos = crearServicioCursos(crearRepositorioCursos());

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/salud', (req, res) => res.json({ estado: 'OK' }));
  app.use('/api/estudiantes', crearRouter(servicio));
  app.use('/api/cursos', crearRouterCursos(servicioCursos));

  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON inválido' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Cuerpo demasiado grande' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}
