const { AccountNotFoundError } = require('../../domain/errors');
const { toAccountResponse } = require('../dto/toAccountResponse');

class WithdrawUseCase {
  constructor(accountRepository) {
    this.accountRepository = accountRepository;
  }

  async execute(accountId, amount) {
    const account = await this.accountRepository.findById(accountId);
    if (!account) {
      throw new AccountNotFoundError(accountId);
    }

    account.withdraw(amount); // puede lanzar InsufficientFundsError

    const updated = await this.accountRepository.save(account);
    return toAccountResponse(updated);
  }
}

module.exports = { WithdrawUseCase };
