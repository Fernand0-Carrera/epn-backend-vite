import { beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import { crearApp } from '../src/app.js';

const base = '/api/estudiantes';
const datos = { nombre: 'Ana Pérez', email: 'ana@ejemplo.edu', carrera: 'Computación' };

let app;

beforeEach(() => {
  app = crearApp();
});

async function registrar() {
  return (await request(app).post(base).send(datos).expect(201)).body;
}

describe('API REST de estudiantes', () => {
  it('GET /salud responde OK', async () => {
    await request(app).get('/salud').expect(200, { estado: 'OK' });
  });

  it('GET devuelve lista vacía', async () => {
    await request(app).get(base).expect(200, []);
  });

  it('POST crea y devuelve Location', async () => {
    const res = await request(app).post(base).send(datos)
      .expect(201).expect('Location', `${base}/1`).expect('Content-Type', /json/);
    expect(res.body).toEqual({ id: 1, ...datos });
  });
  it('GET consulta por ID', async () => {
    const nuevo = await registrar();
    await request(app).get(`${base}/${nuevo.id}`).expect(200, nuevo);
  });
  it('POST rechaza nombre corto', async () => {
    await request(app).post(base).send({ ...datos, nombre: 'A' }).expect(400);
    await request(app).get(base).expect(200, []);
  });
  it('POST rechaza email inválido', async () => {
    await request(app).post(base).send({ ...datos, email: 'mal' }).expect(400);
  });
  it('POST rechaza email duplicado', async () => {
    await registrar();
    await request(app).post(base).send(datos).expect(409);
    const res = await request(app).get(base).expect(200);
    expect(res.body).toHaveLength(1);
  });
  it('GET devuelve 404 si no existe', async () => {
    await request(app).get(`${base}/999`).expect(404);
  });
  it('GET devuelve 400 si ID inválido', async () => {
    await request(app).get(`${base}/abc`).expect(400);
  });
  it('PUT actualiza y persiste el cambio', async () => {
    const { id } = await registrar();
    const actualizados = { ...datos, carrera: 'Software' };
    await request(app).put(`${base}/${id}`).send(actualizados).expect(200,
      { id, ...actualizados });
    await request(app).get(`${base}/${id}`).expect(200, { id, ...actualizados });
  });
  it('PUT rechaza cuerpo incompleto', async () => {
    const nuevo = await registrar();
    await request(app).put(`${base}/${nuevo.id}`).send({ nombre: 'Ana' }).expect(400);
    await request(app).get(`${base}/${nuevo.id}`).expect(200, nuevo);
  });
  it('PUT devuelve 404 si no existe', async () => {
    await request(app).put(`${base}/999`).send(datos).expect(404);
  });
  it('DELETE elimina y devuelve 204 sin cuerpo', async () => {
    const { id } = await registrar();
    const res = await request(app).delete(`${base}/${id}`).expect(204);
    expect(res.text).toBe('');
    await request(app).get(`${base}/${id}`).expect(404);
  });
  it('DELETE inexistente devuelve 404', async () => {
    await request(app).delete(`${base}/999`).expect(404);
  });
  it('POST rechaza JSON mal formado', async () => {
    await request(app).post(base).set('Content-Type',
      'application/json').send('{').expect(400, { error: 'JSON inválido' });
  });
  it('ruta desconocida devuelve 404', async () => {
    await request(app).get('/desconocida').expect(404, { error: 'Ruta no encontrada' });
  });
});

