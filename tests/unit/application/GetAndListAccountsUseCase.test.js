const { GetAccountUseCase } = require('../../../src/application/usecases/GetAccountUseCase');
const { ListAccountsUseCase } = require('../../../src/application/usecases/ListAccountsUseCase');
const { Account } = require('../../../src/domain/model/Account');
const { AccountNotFoundError } = require('../../../src/domain/errors');

describe('GetAccountUseCase', () => {
  test('debe devolver la cuenta cuando existe', async () => {
    const repo = { findById: jest.fn().mockResolvedValue(new Account('acc-1', 'Ana', 100)) };
    const useCase = new GetAccountUseCase(repo);

    const result = await useCase.execute('acc-1');

    expect(result).toEqual({ id: 'acc-1', ownerName: 'Ana', balance: 100 });
  });

  test('debe lanzar AccountNotFoundError cuando no existe', async () => {
    const repo = { findById: jest.fn().mockResolvedValue(null) };
    const useCase = new GetAccountUseCase(repo);

    await expect(useCase.execute('acc-x')).rejects.toThrow(AccountNotFoundError);
  });
});

describe('ListAccountsUseCase', () => {
  test('debe mapear todas las cuentas a su DTO de respuesta', async () => {
    const repo = {
      findAll: jest.fn().mockResolvedValue([
        new Account('acc-1', 'Ana', 100),
        new Account('acc-2', 'Bruno', 50),
      ]),
    };
    const useCase = new ListAccountsUseCase(repo);

    const result = await useCase.execute();

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ id: 'acc-1', ownerName: 'Ana', balance: 100 });
  });

  test('debe devolver un arreglo vacío si no hay cuentas', async () => {
    const repo = { findAll: jest.fn().mockResolvedValue([]) };
    const useCase = new ListAccountsUseCase(repo);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });
});
