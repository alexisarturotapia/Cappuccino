const crypto = require('node:crypto');
const { InsufficientFundsError, InvalidAmountError } = require('../errors');

/**
 * Entidad de dominio "Cuenta Bancaria".
 *
 * NOTA SOBRE NODE.JS: usamos `crypto.randomUUID()`, una función nativa del
 * módulo `node:crypto` (disponible desde Node 14.17+), para no depender de
 * ninguna librería externa solo para generar ids.
 *
 * Esta clase es un objeto de negocio puro: no importa Express, no importa
 * una base de datos, no sabe nada de HTTP. Por eso se puede probar con
 * pruebas unitarias instantáneas, sin mocks ni framework alguno.
 *
 * Aplica el principio de Responsabilidad Única (S de SOLID): su única
 * razón de cambio es "cómo se comporta una cuenta bancaria". Encapsula su
 * propio estado (`#balance` es un campo privado real de JavaScript, no una
 * convención con guion bajo) para que nadie pueda mutar el saldo sin pasar
 * por las reglas de negocio (`deposit` / `withdraw`).
 */
class Account {
  #balance;

  constructor(id, ownerName, initialBalance) {
    if (initialBalance < 0) {
      throw new InvalidAmountError(initialBalance);
    }
    this.id = id;
    this.ownerName = ownerName;
    this.#balance = initialBalance;
  }

  static createNew(ownerName, initialBalance) {
    return new Account(crypto.randomUUID(), ownerName, initialBalance);
  }

  get balance() {
    return this.#balance;
  }

  deposit(amount) {
    this.#validateAmount(amount);
    this.#balance += amount;
  }

  withdraw(amount) {
    this.#validateAmount(amount);
    if (amount > this.#balance) {
      throw new InsufficientFundsError(this.id, this.#balance, amount);
    }
    this.#balance -= amount;
  }

  #validateAmount(amount) {
    if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
      throw new InvalidAmountError(amount);
    }
  }

  /**
   * Reconstruye una cuenta desde datos planos (por ejemplo, los que vienen
   * de una base de datos o de un archivo JSON). Centralizar esta lógica
   * aquí evita que la infraestructura tenga que conocer los detalles
   * internos de la entidad.
   */
  static fromPersistence({ id, ownerName, balance }) {
    return new Account(id, ownerName, balance);
  }

  toPersistence() {
    return { id: this.id, ownerName: this.ownerName, balance: this.#balance };
  }
}

module.exports = { Account };
