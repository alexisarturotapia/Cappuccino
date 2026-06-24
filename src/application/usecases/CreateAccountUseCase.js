const { Account } = require('../../domain/model/Account');
const { toAccountResponse } = require('../dto/toAccountResponse');

/**
 * Caso de uso: Crear Cuenta.
 *
 * Patrón de Inyección de Dependencias "a mano" (sin contenedor IoC, como
 * sí tendríamos en Spring con @Autowired): el repositorio se recibe por
 * el constructor. Quien construye este objeto (ver `container.js`) decide
 * QUÉ implementación concreta de `AccountRepository` inyectar. Esto es lo
 * que permite, en los tests, inyectar un mock de Jest en su lugar.
 *
 * Responsabilidad única (S de SOLID): esta clase solo sabe crear cuentas.
 */
class CreateAccountUseCase {
  /** @param {import('../../domain/ports/AccountRepository').AccountRepository} accountRepository */
  constructor(accountRepository) {
    this.accountRepository = accountRepository;
  }

  async execute({ ownerName, initialBalance }) {
    const account = Account.createNew(ownerName, initialBalance);
    const saved = await this.accountRepository.save(account);
    return toAccountResponse(saved);
  }
}

module.exports = { CreateAccountUseCase };
