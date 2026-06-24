const express = require('express');

/**
 * Crea el router de cuentas.
 *
 * NOTA SOBRE NODE.JS / EXPRESS: en vez de una clase con `@RestController`
 * como en Spring, en el ecosistema Node lo idiomático es una FUNCIÓN
 * FÁBRICA que recibe sus dependencias (los casos de uso) y devuelve un
 * `express.Router`. Esto es exactamente Inyección de Dependencias, solo
 * que sin un framework de DI: nosotros mismos decidimos, en `container.js`,
 * qué implementaciones concretas se inyectan aquí.
 *
 * El router depende únicamente de los CASOS DE USO (capa application),
 * nunca del repositorio ni de Express dentro de la lógica de negocio.
 *
 * Cada handler es `async` y delega cualquier error con `next(error)` al
 * middleware de manejo de errores (ver `errorHandler.js`); así evitamos
 * que una excepción no controlada tumbe el proceso de Node entero.
 */
function createAccountRouter({
  createAccountUseCase,
  depositUseCase,
  withdrawUseCase,
  getAccountUseCase,
  listAccountsUseCase,
}) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const { ownerName, initialBalance } = req.body;

      if (typeof ownerName !== 'string' || ownerName.trim() === '') {
        return res.status(400).json({
          status: 400,
          error: 'Bad Request',
          message: 'ownerName es obligatorio y debe ser un texto no vacío',
        });
      }
      if (typeof initialBalance !== 'number' || initialBalance < 0) {
        return res.status(400).json({
          status: 400,
          error: 'Bad Request',
          message: 'initialBalance debe ser un número mayor o igual a cero',
        });
      }

      const account = await createAccountUseCase.execute({ ownerName, initialBalance });
      return res.status(201).json(account);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const accounts = await listAccountsUseCase.execute();
      return res.status(200).json(accounts);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const account = await getAccountUseCase.execute(req.params.id);
      return res.status(200).json(account);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/:id/deposit', async (req, res, next) => {
    try {
      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          status: 400,
          error: 'Bad Request',
          message: 'amount debe ser un número mayor a cero',
        });
      }
      const account = await depositUseCase.execute(req.params.id, amount);
      return res.status(200).json(account);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/:id/withdraw', async (req, res, next) => {
    try {
      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          status: 400,
          error: 'Bad Request',
          message: 'amount debe ser un número mayor a cero',
        });
      }
      const account = await withdrawUseCase.execute(req.params.id, amount);
      return res.status(200).json(account);
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createAccountRouter };
