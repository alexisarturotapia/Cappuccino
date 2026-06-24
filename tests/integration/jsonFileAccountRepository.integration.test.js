const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {
  JsonFileAccountRepository,
} = require('../../src/infrastructure/persistence/JsonFileAccountRepository');
const { Account } = require('../../src/domain/model/Account');

/**
 * PRUEBA DE INTEGRACIÓN de la capa de persistencia.
 *
 * A diferencia de los tests unitarios anteriores (que usaban un objeto
 * con `jest.fn()` simulando el repositorio), aquí usamos la implementación
 * REAL `JsonFileAccountRepository`, que lee y escribe un archivo en disco
 * de verdad usando `fs/promises`. Esto verifica que:
 *   - La serialización/deserialización JSON <-> Account funciona.
 *   - Las operaciones de I/O (leer, escribir, crear carpetas) ocurren
 *     correctamente sobre el sistema de archivos real.
 *
 * CONCEPTOS DE NODE.JS / JEST:
 *  - `os.tmpdir()`: directorio temporal del sistema operativo, ideal para
 *    no ensuciar el proyecto con archivos de prueba.
 *  - `beforeEach` / `afterEach`: hooks de Jest que corren antes/después de
 *    CADA test dentro del `describe`. Los usamos para crear un archivo
 *    temporal distinto en cada test (aislamiento) y borrarlo al terminar
 *    (limpieza), evitando que un test deje "basura" que afecte a otro.
 */
describe('JsonFileAccountRepository (integración con filesystem real)', () => {
  let tempFilePath;
  let repository;

  beforeEach(() => {
    tempFilePath = path.join(os.tmpdir(), `accounts-test-${Date.now()}-${Math.random()}.json`);
    repository = new JsonFileAccountRepository(tempFilePath);
  });

  afterEach(async () => {
    await fs.rm(tempFilePath, { force: true });
  });

  test('findAll debe devolver un arreglo vacío si el archivo no existe todavía', async () => {
    const accounts = await repository.findAll();

    expect(accounts).toEqual([]);
  });

  test('debe guardar y recuperar una cuenta desde el archivo real', async () => {
    const account = Account.createNew('Marta Ríos', 250);

    await repository.save(account);

    const found = await repository.findById(account.id);

    expect(found).not.toBeNull();
    expect(found.ownerName).toBe('Marta Ríos');
    expect(found.balance).toBe(250);

    // Verificamos que el archivo realmente se escribió en disco
    const rawContent = await fs.readFile(tempFilePath, 'utf-8');
    const parsed = JSON.parse(rawContent);
    expect(parsed).toHaveLength(1);
  });

  test('debe reflejar actualizaciones de saldo tras guardar de nuevo la cuenta', async () => {
    const account = Account.createNew('Pedro Luna', 100);
    await repository.save(account);

    account.deposit(50);
    await repository.save(account);

    const found = await repository.findById(account.id);

    expect(found.balance).toBe(150);
  });

  test('findById debe devolver null si la cuenta no existe', async () => {
    const found = await repository.findById('id-inexistente');

    expect(found).toBeNull();
  });

  test('debe manejar múltiples cuentas guardadas en el mismo archivo', async () => {
    const a1 = Account.createNew('Cliente 1', 10);
    const a2 = Account.createNew('Cliente 2', 20);

    await repository.save(a1);
    await repository.save(a2);

    const all = await repository.findAll();

    expect(all).toHaveLength(2);
  });
});
