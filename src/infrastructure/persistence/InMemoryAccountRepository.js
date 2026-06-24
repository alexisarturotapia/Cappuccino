const { AccountRepository } = require('../../domain/ports/AccountRepository');

/**
 * Adaptador en memoria del puerto `AccountRepository`.
 *
 * Usamos un `Map` nativo de JavaScript en lugar de un array para tener
 * `O(1)` en `findById` y `save` (por clave), en vez de `O(n)` recorriendo
 * un array buscando coincidencias.
 *
 * `extends AccountRepository` no es estrictamente necesario en JS para que
 * "funcione" (duck typing), pero documenta la intención: "esta clase
 * cumple el contrato del puerto", y si olvidamos implementar un método,
 * heredamos el error explícito de la clase base.
 */
class InMemoryAccountRepository extends AccountRepository {
  constructor() {
    super();
    /** @type {Map<string, import('../../domain/model/Account').Account>} */
    this.accounts = new Map();
  }

  async save(account) {
    this.accounts.set(account.id, account);
    return account;
  }

  async findById(id) {
    return this.accounts.get(id) ?? null;
  }

  async findAll() {
    return Array.from(this.accounts.values());
  }
}

module.exports = { InMemoryAccountRepository };
