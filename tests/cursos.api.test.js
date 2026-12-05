import { beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import { crearApp } from '../src/app.js';

const base = '/api/cursos';
const datos = {
  codigo: 'AW001',
  nombre: 'Aplicaciones Web',
  creditos: 3,
  cupo: 30,
};

let app;

beforeEach(() => {
  app = crearApp();
});

async function registrar(curso = datos) {
  return (await request(app).post(base).send(curso).expect(201)).body;
}

describe('API REST de cursos', () => {
  it('GET devuelve lista vacía inicialmente', async () => {
    await request(app).get(base).expect(200, []);
  });

  it('POST crea un curso y devuelve Location', async () => {
    const res = await request(app)
      .post(base)
      .send(datos)
      .expect(201)
      .expect('Location', `${base}/1`)
      .expect('Content-Type', /json/);

    expect(res.body).toEqual({ id: 1, ...datos });
  });

  it('GET consulta un curso por ID', async () => {
    const nuevo = await registrar();
    await request(app).get(`${base}/${nuevo.id}`).expect(200, nuevo);
  });

  it('GET devuelve 404 si el curso no existe', async () => {
    await request(app).get(`${base}/999`).expect(404, { error: 'Curso no encontrado' });
  });

  it('GET devuelve 400 si el ID es inválido', async () => {
    await request(app).get(`${base}/abc`).expect(400, { error: 'ID inválido' });
  });

  it('POST rechaza código duplicado con 409', async () => {
    await registrar();
    await request(app).post(base).send({ ...datos, codigo: 'aw001' }).expect(409);
    const res = await request(app).get(base).expect(200);
    expect(res.body).toHaveLength(1);
  });

  it('POST rechaza nombre corto, créditos o cupo fuera de rango con 400', async () => {
    await request(app).post(base).send({ ...datos, nombre: 'Web' }).expect(400);
    await request(app).post(base).send({ ...datos, creditos: 7 }).expect(400);
    await request(app).post(base).send({ ...datos, cupo: 4 }).expect(400);
    await request(app).get(base).expect(200, []);
  });

  it('PUT actualiza y persiste el cambio', async () => {
    const { id } = await registrar();
    const actualizados = { ...datos, nombre: 'Arquitectura Web', creditos: 4, cupo: 25 };
    await request(app).put(`${base}/${id}`).send(actualizados).expect(200, { id, ...actualizados });
    await request(app).get(`${base}/${id}`).expect(200, { id, ...actualizados });
  });

  it('PUT devuelve 404 si el curso no existe', async () => {
    await request(app).put(`${base}/999`).send(datos).expect(404);
  });

  it('PUT rechaza datos inválidos y no modifica el registro', async () => {
    const nuevo = await registrar();
    await request(app).put(`${base}/${nuevo.id}`).send({ ...datos, cupo: 50 }).expect(400);
    await request(app).get(`${base}/${nuevo.id}`).expect(200, nuevo);
  });

  it('DELETE elimina y devuelve 204 sin cuerpo', async () => {
    const { id } = await registrar();
    const res = await request(app).delete(`${base}/${id}`).expect(204);
    expect(res.text).toBe('');
    await request(app).get(`${base}/${id}`).expect(404);
  });

  it('DELETE devuelve 404 si el curso no existe', async () => {
    await request(app).delete(`${base}/999`).expect(404);
  });
});
