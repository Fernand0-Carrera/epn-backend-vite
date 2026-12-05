import { crearApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);

crearApp().listen(port, '127.0.0.1', () => {
  console.log(`API: http://127.0.0.1:${port}`);
});
