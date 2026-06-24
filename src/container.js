const path = require('node:path');
const { JsonFileAccountRepository } = require('./infrastructure/persistence/JsonFileAccountRepository');
const { CreateAccountUseCase } = require('./application/usecases/CreateAccountUseCase');
const { DepositUseCase } = require('./application/usecases/DepositUseCase');
const { WithdrawUseCase } = require('./application/usecases/WithdrawUseCase');
const { GetAccountUseCase } = require('./application/usecases/GetAccountUseCase');
const { ListAccountsUseCase } = require('./application/usecases/ListAccountsUseCase');
const { createApp } = require('./infrastructure/web/app');

/**
 * COMPOSITION ROOT ("raíz de composición").
 *
 * En frameworks como Spring, un contenedor de Inyección de Dependencias
 * (IoC container) hace este trabajo automáticamente leyendo anotaciones
 * (`@Service`, `@Autowired`, etc.). Node.js, por defecto, NO trae un
 * contenedor de DI — y la mayoría de proyectos pequeños/medianos no lo
 * necesitan: basta con UN único lugar en todo el proyecto donde se decide
 * "qué implementación concreta de cada puerto se usa" y se construyen
 * los objetos a mano, pasando las dependencias por el constructor.
 *
 * Esta es la ÚNICA parte del proyecto que conoce, a la vez, una
 * implementación concreta de infraestructura (`JsonFileAccountRepository`)
 * Y los casos de uso. El resto del código solo conoce abstracciones.
 */
function buildContainer() {
  const dataFilePath = path.join(__dirname, '..', 'data', 'accounts.json');
  const accountRepository = new JsonFileAccountRepository(dataFilePath);

  const useCases = {
    createAccountUseCase: new CreateAccountUseCase(accountRepository),
    depositUseCase: new DepositUseCase(accountRepository),
    withdrawUseCase: new WithdrawUseCase(accountRepository),
    getAccountUseCase: new GetAccountUseCase(accountRepository),
    listAccountsUseCase: new ListAccountsUseCase(accountRepository),
  };

  const app = createApp(useCases);

  return { app, accountRepository, useCases };
}

module.exports = { buildContainer };
