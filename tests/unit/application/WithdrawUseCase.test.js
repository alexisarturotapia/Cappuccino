const { WithdrawUseCase } = require('../../../src/application/usecases/WithdrawUseCase');
const { Account } = require('../../../src/domain/model/Account');
const { AccountNotFoundError, InsufficientFundsError } = require('../../../src/domain/errors');

describe('WithdrawUseCase', () => {
  let accountRepository;
  let withdrawUseCase;

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    withdrawUseCase = new WithdrawUseCase(accountRepository);
  });

  test('debe retirar correctamente y guardar el nuevo estado, en el orden esperado', async () => {
    const existing = new Account('acc-1', 'Ana', 100);
    accountRepository.findById.mockResolvedValue(existing);
    accountRepository.save.mockImplementation(async (account) => account);

    const response = await withdrawUseCase.execute('acc-1', 30);

    expect(response.balance).toBe(70);

    // Verificamos el ORDEN de las llamadas usando `mock.invocationCallOrder`
    // (equivalente al `InOrder` de Mockito): findById debe llamarse antes que save.
    const findOrder = accountRepository.findById.mock.invocationCallOrder[0];
    const saveOrder = accountRepository.save.mock.invocationCallOrder[0];
    expect(findOrder).toBeLessThan(saveOrder);
  });

  test('debe propagar InsufficientFundsError sin guardar cambios', async () => {
    const existing = new Account('acc-1', 'Ana', 50);
    accountRepository.findById.mockResolvedValue(existing);

    await expect(withdrawUseCase.execute('acc-1', 999)).rejects.toThrow(InsufficientFundsError);

    expect(accountRepository.save).not.toHaveBeenCalled();
  });

  test('debe lanzar AccountNotFoundError cuando la cuenta no existe, sin invocar al dominio', async () => {
    accountRepository.findById.mockResolvedValue(null);

    await expect(withdrawUseCase.execute('acc-x', 10)).rejects.toThrow(AccountNotFoundError);

    expect(accountRepository.save).not.toHaveBeenCalled();
  });
});
