const { DepositUseCase } = require('../../../src/application/usecases/DepositUseCase');
const { Account } = require('../../../src/domain/model/Account');
const { AccountNotFoundError, InvalidAmountError } = require('../../../src/domain/errors');

describe('DepositUseCase', () => {
  let accountRepository;
  let depositUseCase;

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    depositUseCase = new DepositUseCase(accountRepository);
  });

  test('debe depositar correctamente cuando la cuenta existe', async () => {
    const existing = new Account('acc-1', 'Ana', 100);
    accountRepository.findById.mockResolvedValue(existing);
    accountRepository.save.mockImplementation(async (account) => account);

    const response = await depositUseCase.execute('acc-1', 50);

    expect(response.balance).toBe(150);
    expect(accountRepository.findById).toHaveBeenCalledWith('acc-1');
    expect(accountRepository.save).toHaveBeenCalledWith(existing);
  });

  test('debe lanzar AccountNotFoundError si la cuenta no existe', async () => {
    accountRepository.findById.mockResolvedValue(null);

    await expect(depositUseCase.execute('acc-x', 50)).rejects.toThrow(AccountNotFoundError);

    // Importante: si la cuenta no existe, NUNCA debe intentar guardar
    expect(accountRepository.save).not.toHaveBeenCalled();
  });

  test('no debe guardar la cuenta si el monto del depósito es inválido', async () => {
    const existing = new Account('acc-1', 'Ana', 100);
    accountRepository.findById.mockResolvedValue(existing);

    await expect(depositUseCase.execute('acc-1', -10)).rejects.toThrow(InvalidAmountError);

    expect(accountRepository.save).not.toHaveBeenCalled();
  });
});
