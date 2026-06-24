/**
 * Errores de DOMINIO.
 *
 * En Node.js es común extender la clase nativa `Error`. Hacemos esto en
 * lugar de lanzar strings sueltos o códigos genéricos, porque así:
 *   1. Conservamos el stack trace (muy útil para depurar).
 *   2. Podemos usar `instanceof` en los tests y en el manejador de errores
 *      HTTP para decidir qué código de estado devolver.
 *
 * Estas clases viven en `domain/errors` porque representan REGLAS DE
 * NEGOCIO ("no se puede retirar más de lo que hay"), no errores técnicos
 * de infraestructura (esos serían, por ejemplo, errores de conexión a una
 * base de datos).
 */

class InsufficientFundsError extends Error {
  constructor(accountId, balance, requestedAmount) {
    super(
      `Fondos insuficientes en la cuenta ${accountId}. ` +
        `Saldo disponible: ${balance.toFixed(2)}, monto solicitado: ${requestedAmount.toFixed(2)}`
    );
    this.name = 'InsufficientFundsError';
    this.accountId = accountId;
  }
}

class AccountNotFoundError extends Error {
  constructor(accountId) {
    super(`No se encontró la cuenta con id: ${accountId}`);
    this.name = 'AccountNotFoundError';
    this.accountId = accountId;
  }
}

class InvalidAmountError extends Error {
  constructor(amount) {
    super(`El monto debe ser mayor a cero. Monto recibido: ${amount}`);
    this.name = 'InvalidAmountError';
  }
}

module.exports = { InsufficientFundsError, AccountNotFoundError, InvalidAmountError };
