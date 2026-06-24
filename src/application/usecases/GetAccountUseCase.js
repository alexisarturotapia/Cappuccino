const { AccountNotFoundError } = require('../../domain/errors');
const { toAccountResponse } = require('../dto/toAccountResponse');

class GetAccountUseCase {
  constructor(accountRepository) {
    this.accountRepository = accountRepository;
  }

  async execute(accountId) {
    const account = await this.accountRepository.findById(accountId);
    if (!account) {
      throw new AccountNotFoundError(accountId);
    }
    return toAccountResponse(account);
  }
}

module.exports = { GetAccountUseCase };
