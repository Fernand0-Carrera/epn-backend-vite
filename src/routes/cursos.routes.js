import { Router } from 'express';
import { validarId } from '../services/estudiantes.service.js';

export function crearRouterCursos(servicio) {
  const router = Router();

  router.get('/', (req, res) => res.json(servicio.listar()));

  router.get('/:id', (req, res) => {
    res.json(servicio.obtener(validarId(req.params.id)));
  });

  router.post('/', (req, res) => {
    const nuevo = servicio.crear(req.body);
    res.location(`/api/cursos/${nuevo.id}`).status(201).json(nuevo);
  });

  router.put('/:id', (req, res) => {
    res.json(servicio.actualizar(validarId(req.params.id), req.body));
  });

  router.delete('/:id', (req, res) => {
    servicio.eliminar(validarId(req.params.id));
    res.status(204).end();
  });

  return router;
}
