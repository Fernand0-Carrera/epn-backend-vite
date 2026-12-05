import { ApiError } from './estudiantes.service.js';

const MIN_NOMBRE_CURSO = 5;
const MIN_CREDITOS = 1;
const MAX_CREDITOS = 6;
const MIN_CUPO = 5;
const MAX_CUPO = 40;

export function validarCurso(body) {
  const { codigo, nombre, creditos, cupo } = body ?? {};

  if (typeof codigo !== 'string' || !codigo.trim()) {
    throw new ApiError(400, 'Código obligatorio');
  }
  if (typeof nombre !== 'string' || nombre.trim().length < MIN_NOMBRE_CURSO) {
    throw new ApiError(400, `Nombre: mínimo ${MIN_NOMBRE_CURSO} caracteres`);
  }
  if (
    typeof creditos !== 'number' ||
    !Number.isInteger(creditos) ||
    creditos < MIN_CREDITOS ||
    creditos > MAX_CREDITOS
  ) {
    throw new ApiError(400, `Créditos: entero entre ${MIN_CREDITOS} y ${MAX_CREDITOS}`);
  }
  if (
    typeof cupo !== 'number' ||
    !Number.isInteger(cupo) ||
    cupo < MIN_CUPO ||
    cupo > MAX_CUPO
  ) {
    throw new ApiError(400, `Cupo: entero entre ${MIN_CUPO} y ${MAX_CUPO}`);
  }

  return {
    codigo: codigo.trim().toUpperCase(),
    nombre: nombre.trim(),
    creditos,
    cupo,
  };
}

export function crearServicioCursos(repo) {
  function obtener(id) {
    const curso = repo.buscar(id);
    if (!curso) throw new ApiError(404, 'Curso no encontrado');
    return curso;
  }

  function verificarCodigo(codigo, id) {
    if (repo.listar().some((c) => c.codigo === codigo && c.id !== id)) {
      throw new ApiError(409, 'Código ya registrado');
    }
  }

  return {
    listar: () => repo.listar(),
    obtener,
    crear(body) {
      const datos = validarCurso(body);
      verificarCodigo(datos.codigo);
      return repo.crear(datos);
    },
    actualizar(id, body) {
      obtener(id);
      const datos = validarCurso(body);
      verificarCodigo(datos.codigo, id);
      return repo.actualizar(id, datos);
    },
    eliminar(id) {
      obtener(id);
      repo.eliminar(id);
    },
  };
}
