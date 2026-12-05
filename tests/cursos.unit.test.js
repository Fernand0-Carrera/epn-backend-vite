import { describe, it, expect, beforeEach } from 'vitest';
import { crearRepositorioCursos } from '../src/repositories/cursos.repository.js';
import { validarCurso, crearServicioCursos } from '../src/services/cursos.service.js';

const datos = {
  codigo: 'AW001',
  nombre: 'Aplicaciones Web',
  creditos: 3,
  cupo: 30,
};

describe('Validación de cursos', () => {
  it('normaliza datos válidos', () => {
    expect(
      validarCurso({ ...datos, codigo: ' aw001 ', nombre: ' Aplicaciones Web ' })
    ).toEqual(datos);
  });

  it.each(['', '   ', null])('rechaza código inválido %s', (codigo) => {
    expect(() => validarCurso({ ...datos, codigo })).toThrow('Código obligatorio');
  });

  it.each(['', 'Web', 'ABCD', null])('rechaza nombre menor a 5 caracteres (%s)', (nombre) => {
    expect(() => validarCurso({ ...datos, nombre })).toThrow('Nombre: mínimo 5 caracteres');
  });

  it('acepta nombre en el límite de 5 caracteres', () => {
    expect(validarCurso({ ...datos, nombre: 'Redes' }).nombre).toBe('Redes');
  });

  it.each([0, 7, -1, 2.5, '3', null])('rechaza créditos inválidos (%s)', (creditos) => {
    expect(() => validarCurso({ ...datos, creditos })).toThrow('Créditos: entero entre 1 y 6');
  });

  it.each([1, 6])('acepta créditos en los límites (%i)', (creditos) => {
    expect(validarCurso({ ...datos, creditos }).creditos).toBe(creditos);
  });

  it.each([4, 41, -5, 10.5, '20', null])('rechaza cupo inválido (%s)', (cupo) => {
    expect(() => validarCurso({ ...datos, cupo })).toThrow('Cupo: entero entre 5 y 40');
  });

  it.each([5, 40])('acepta cupo en los límites (%i)', (cupo) => {
    expect(validarCurso({ ...datos, cupo }).cupo).toBe(cupo);
  });

  it('rechaza cuerpo ausente', () => {
    expect(() => validarCurso(undefined)).toThrow('Código obligatorio');
  });
});

describe('Servicio de cursos', () => {
  let servicio;

  beforeEach(() => {
    servicio = crearServicioCursos(crearRepositorioCursos());
  });

  it('crea y lista un curso', () => {
    const nuevo = servicio.crear(datos);
    expect(nuevo).toEqual({ id: 1, ...datos });
    expect(servicio.listar()).toEqual([nuevo]);
  });

  it('rechaza código duplicado sin importar mayúsculas (RC01)', () => {
    servicio.crear(datos);
    expect(() => servicio.crear({ ...datos, codigo: 'aw001' })).toThrow('Código ya registrado');
  });

  it('permite actualizar conservando el código propio', () => {
    const { id } = servicio.crear(datos);
    const actualizado = servicio.actualizar(id, { ...datos, creditos: 4, cupo: 35 });
    expect(actualizado).toEqual({ id, ...datos, creditos: 4, cupo: 35 });
  });

  it('rechaza actualizar con código de otro curso', () => {
    servicio.crear(datos);
    const otro = servicio.crear({ ...datos, codigo: 'BD002', nombre: 'Bases de Datos' });
    expect(() => servicio.actualizar(otro.id, datos)).toThrow('Código ya registrado');
  });

  it('rechaza actualizar curso inexistente (RC05)', () => {
    expect(() => servicio.actualizar(99, datos)).toThrow('Curso no encontrado');
  });

  it('rechaza eliminar curso inexistente (RC06)', () => {
    expect(() => servicio.eliminar(99)).toThrow('Curso no encontrado');
  });

  it('elimina un curso existente', () => {
    const { id } = servicio.crear(datos);
    servicio.eliminar(id);
    expect(servicio.listar()).toEqual([]);
  });
});
