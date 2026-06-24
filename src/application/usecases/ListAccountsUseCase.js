const { toAccountResponse } = require('../dto/toAccountResponse');

class ListAccountsUseCase {
  constructor(accountRepository) {
    this.accountRepository = accountRepository;
  }

  async execute() {
    const accounts = await this.accountRepository.findAll();
    return accounts.map(toAccountResponse);
  }
}

module.exports = { ListAccountsUseCase };
