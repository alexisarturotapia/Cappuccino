const express = require('express');
const { createAccountRouter } = require('./accountController');
const { errorHandler } = require('./errorHandler');

/**
 * Construye la aplicación Express.
 *
 * Recibe los casos de uso YA CONSTRUIDOS desde afuera (ver `container.js`),
 * en vez de crearlos aquí dentro. Esto es la clave para poder testear: en
 * las pruebas de integración de la API, podemos llamar a `createApp(...)`
 * pasando un repositorio en memoria (rápido, aislado) en lugar del
 * repositorio de archivo JSON que se usaría en producción, sin tocar una
 * sola línea de este archivo.
 */
function createApp(useCases) {
  const app = express();

  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).json({ status: 'UP' }));

  app.use('/api/accounts', createAccountRouter(useCases));

  // El manejador de errores SIEMPRE va al final, después de las rutas.
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
