const { AccountNotFoundError } = require('../../domain/errors');
const { toAccountResponse } = require('../dto/toAccountResponse');

class DepositUseCase {
  constructor(accountRepository) {
    this.accountRepository = accountRepository;
  }

  async execute(accountId, amount) {
    const account = await this.accountRepository.findById(accountId);
    if (!account) {
      throw new AccountNotFoundError(accountId);
    }

    account.deposit(amount); // la regla de negocio vive en el dominio, no aquí

    const updated = await this.accountRepository.save(account);
    return toAccountResponse(updated);
  }
}

module.exports = { DepositUseCase };
