const {
  AccountNotFoundError,
  InsufficientFundsError,
  InvalidAmountError,
} = require('../../domain/errors');

/**
 * Middleware de manejo de errores de Express.
 *
 * NOTA SOBRE NODE.JS/EXPRESS: Express identifica un "error handler" porque
 * tiene 4 parámetros `(err, req, res, next)`, en vez de los 3 habituales
 * `(req, res, next)`. Debe registrarse SIEMPRE al final, después de todas
 * las rutas (`app.use(errorHandler)`).
 *
 * Esta función traduce excepciones de DOMINIO (que no conocen HTTP) a
 * códigos de estado HTTP apropiados. Mantiene al dominio limpio de
 * detalles web: la regla de Arquitectura Limpia de que las dependencias
 * apuntan hacia adentro (domain no sabe qué es un status code).
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof AccountNotFoundError) {
    return res.status(404).json({ status: 404, error: 'Not Found', message: err.message });
  }

  if (err instanceof InsufficientFundsError) {
    return res
      .status(422)
      .json({ status: 422, error: 'Unprocessable Entity', message: err.message });
  }

  if (err instanceof InvalidAmountError) {
    return res.status(400).json({ status: 400, error: 'Bad Request', message: err.message });
  }

  // Cualquier otro error no anticipado: no exponemos detalles internos al cliente.
  console.error('Error inesperado:', err); // eslint-disable-line no-console
  return res.status(500).json({
    status: 500,
    error: 'Internal Server Error',
    message: 'Ocurrió un error inesperado',
  });
}

module.exports = { errorHandler };
