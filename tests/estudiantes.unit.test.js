import { describe, it, expect, beforeEach } from 'vitest';
import { crearRepositorio } from '../src/repositories/estudiantes.repository.js';
import {
  validarEstudiante,
  validarId,
  crearServicio,
} from '../src/services/estudiantes.service.js';

const datos = { nombre: 'Ana Pérez', email: 'ana@ejemplo.edu', carrera: 'Computación' };

describe('Validación de estudiantes', () => {
  it('normaliza datos válidos', () => {
    expect(
      validarEstudiante({ ...datos, nombre: ' Ana Pérez ', email: 'ANA@EJEMPLO.EDU' })
    ).toEqual(datos);
  });

  it.each(['', 'A', 'AB', null])('rechaza nombre %s', (nombre) => {
    expect(() => validarEstudiante({ ...datos, nombre })).toThrow('Nombre');
  });

  it('acepta el límite de tres caracteres', () => {
    expect(validarEstudiante({ ...datos, nombre: 'Ana' }).nombre).toBe('Ana');
  });

  it('rechaza email inválido', () => {
    expect(() => validarEstudiante({ ...datos, email: 'mal' })).toThrow('Email inválido');
  });

  it('rechaza carrera vacía', () => {
    expect(() => validarEstudiante({ ...datos, carrera: ' ' })).toThrow(
      'Carrera obligatoria'
    );
  });

  it('rechaza cuerpo ausente', () => {
    expect(() => validarEstudiante(undefined)).toThrow('Nombre');
  });

  it('convierte ID válido', () => expect(validarId('1')).toBe(1));

  it.each(['0', '-1', 'abc', '1.5', '9007199254740992'])('rechaza ID %s', (id) => {
    expect(() => validarId(id)).toThrow('ID inválido');
  });

  it('rechaza nombres mayores a 80 caracteres', () => {
    const entrada = { ...datos, nombre: 'A'.repeat(81) };
    expect(() => validarEstudiante(entrada))
      .toThrow('Nombre demasiado largo');
  });

  it.each([79, 80])('acepta nombre de %i caracteres', (longitud) => {
    const nombre = 'A'.repeat(longitud);
    expect(validarEstudiante({ ...datos, nombre }).nombre).toBe(nombre);
  });
});
describe('Servicio de estudiantes', () => {
  let servicio;

  beforeEach(() => {
    servicio = crearServicio(crearRepositorio());
  });

  it('crea y lista un estudiante', () => {
    const nuevo = servicio.crear(datos);
    expect(nuevo.id).toBe(1);
    expect(servicio.listar()).toEqual([nuevo]);
  });

  it('rechaza email duplicado sin importar mayúsculas', () => {
    servicio.crear(datos);
    expect(() =>
      servicio.crear({ ...datos, email: datos.email.toUpperCase() })
    ).toThrow('Email ya registrado');
  });

  it('permite actualizar conservando el email propio', () => {
    const { id } = servicio.crear(datos);
    expect(servicio.actualizar(id, { ...datos, nombre: 'Ana María' }).nombre).toBe(
      'Ana María'
    );
  });

  it('rechaza actualizar con email de otro estudiante', () => {
    servicio.crear(datos);
    const otro = servicio.crear({ ...datos, email: 'otro@ejemplo.edu' });
    expect(() => servicio.actualizar(otro.id, datos)).toThrow('Email ya registrado');
  });

  it('rechaza consulta inexistente', () => {
    expect(() => servicio.obtener(99)).toThrow('Estudiante no encontrado');
  });

  it('elimina un estudiante', () => {
    const { id } = servicio.crear(datos);
    servicio.eliminar(id);
    expect(servicio.listar()).toEqual([]);
  });
});
