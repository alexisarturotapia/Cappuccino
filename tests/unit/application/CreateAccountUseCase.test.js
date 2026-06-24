const { CreateAccountUseCase } = require('../../../src/application/usecases/CreateAccountUseCase');

/**
 * PRUEBA UNITARIA del caso de uso con MOCKS DE JEST.
 *
 * CONCEPTOS DE JEST que se enseñan aquí (equivalentes a Mockito en Java):
 *  - `jest.fn()`: crea una función "espía"/mock. Por defecto no hace nada
 *    y devuelve `undefined`, pero registra cómo fue llamada.
 *  - `.mockImplementation(fn)` / `.mockResolvedValue(valor)`: configuran
 *    qué debe devolver el mock cuando se le llame (igual que
 *    `when(...).thenReturn(...)` en Mockito). Como nuestros métodos del
 *    repositorio son `async`, usamos `mockResolvedValue` /
 *    `mockImplementation` con una función async, para que el mock
 *    devuelva una Promesa resuelta.
 *  - `expect(mockFn).toHaveBeenCalledWith(...)`: verifica que el mock fue
 *    llamado con ciertos argumentos (equivalente a `verify(mock).metodo(...)`).
 *  - `expect(mockFn).toHaveBeenCalledTimes(n)`: cuenta invocaciones.
 *
 * En lugar de instanciar `InMemoryAccountRepository` o
 * `JsonFileAccountRepository`, construimos un OBJETO LITERAL con métodos
 * `jest.fn()` que cumple el mismo contrato (duck typing): esto es un
 * "mock manual", la forma más simple y explícita de hacer mocking en JS,
 * sin necesidad de ninguna librería adicional a Jest.
 */
describe('CreateAccountUseCase', () => {
  /** @type {{ save: jest.Mock }} */
  let accountRepository;
  let createAccountUseCase;

  beforeEach(() => {
    accountRepository = {
      save: jest.fn(),
    };
    createAccountUseCase = new CreateAccountUseCase(accountRepository);
  });

  test('debe crear una cuenta y delegar la persistencia al repositorio', async () => {
    accountRepository.save.mockImplementation(async (account) => account);

    const response = await createAccountUseCase.execute({
      ownerName: 'Juan Soto',
      initialBalance: 200,
    });

    expect(response.ownerName).toBe('Juan Soto');
    expect(response.balance).toBe(200);
    expect(response.id).toBeTruthy();

    // Verificamos que el caso de uso efectivamente delegó la persistencia
    expect(accountRepository.save).toHaveBeenCalledTimes(1);
  });

  test('debe construir el Account de dominio con los datos correctos antes de guardarlo', async () => {
    accountRepository.save.mockImplementation(async (account) => account);

    await createAccountUseCase.execute({ ownerName: 'Lucía Gómez', initialBalance: 500 });

    // Capturamos el argumento exacto con el que se llamó al mock
    const accountPassedToSave = accountRepository.save.mock.calls[0][0];

    expect(accountPassedToSave.ownerName).toBe('Lucía Gómez');
    expect(accountPassedToSave.balance).toBe(500);
  });
});
