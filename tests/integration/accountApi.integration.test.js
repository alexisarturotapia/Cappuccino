const request = require('supertest');
const { createApp } = require('../../src/infrastructure/web/app');
const {
  InMemoryAccountRepository,
} = require('../../src/infrastructure/persistence/InMemoryAccountRepository');
const { CreateAccountUseCase } = require('../../src/application/usecases/CreateAccountUseCase');
const { DepositUseCase } = require('../../src/application/usecases/DepositUseCase');
const { WithdrawUseCase } = require('../../src/application/usecases/WithdrawUseCase');
const { GetAccountUseCase } = require('../../src/application/usecases/GetAccountUseCase');
const { ListAccountsUseCase } = require('../../src/application/usecases/ListAccountsUseCase');

/**
 * PRUEBA DE INTEGRACIÓN END-TO-END.
 *
 * Aquí NO se mockea nada de la lógica de negocio: se construye la
 * aplicación Express REAL, con los casos de uso REALES, conectados a un
 * repositorio REAL (`InMemoryAccountRepository`, elegido por velocidad ya
 * que la integración con el filesystem ya se prueba aparte). Se usa
 * `supertest` para hacer peticiones HTTP de verdad contra la app (sin
 * necesidad de levantar un puerto real con `app.listen`).
 *
 * CONCEPTOS DE SUPERTEST/JEST:
 *  - `request(app)`: envuelve la app de Express para poder hacer
 *    `.get()`, `.post()`, etc. directamente, sin un servidor TCP real.
 *  - `.send(body)`: envía el cuerpo JSON de la petición.
 *  - `.expect(status)`: verifica el código de estado HTTP (se puede
 *    encadenar varias veces).
 *
 * Esto valida que TODAS las capas (web -> aplicación -> dominio ->
 * infraestructura) colaboran correctamente de extremo a extremo. Son las
 * pruebas más "realistas" pero también las más lentas, por eso son las
 * menos numerosas en la pirámide de testing.
 */
describe('API de cuentas bancarias (integración end-to-end)', () => {
  let app;

  beforeEach(() => {
    // Cada test arranca con un repositorio limpio: evita que el estado de
    // un test "se filtre" al siguiente (independencia de las pruebas).
    const accountRepository = new InMemoryAccountRepository();
    app = createApp({
      createAccountUseCase: new CreateAccountUseCase(accountRepository),
      depositUseCase: new DepositUseCase(accountRepository),
      withdrawUseCase: new WithdrawUseCase(accountRepository),
      getAccountUseCase: new GetAccountUseCase(accountRepository),
      listAccountsUseCase: new ListAccountsUseCase(accountRepository),
    });
  });

  test('flujo completo: crear cuenta -> depositar -> retirar -> consultar saldo final', async () => {
    const createResponse = await request(app)
      .post('/api/accounts')
      .send({ ownerName: 'Sofía Méndez', initialBalance: 100 })
      .expect(201);

    expect(createResponse.body.balance).toBe(100);
    const accountId = createResponse.body.id;

    await request(app)
      .post(`/api/accounts/${accountId}/deposit`)
      .send({ amount: 50 })
      .expect(200)
      .expect((res) => {
        expect(res.body.balance).toBe(150);
      });

    await request(app)
      .post(`/api/accounts/${accountId}/withdraw`)
      .send({ amount: 30 })
      .expect(200)
      .expect((res) => {
        expect(res.body.balance).toBe(120);
      });

    const finalResponse = await request(app).get(`/api/accounts/${accountId}`).expect(200);

    expect(finalResponse.body).toEqual({
      id: accountId,
      ownerName: 'Sofía Méndez',
      balance: 120,
    });
  });

  test('intentar retirar más del saldo disponible debe devolver 422 a través de toda la pila', async () => {
    const createResponse = await request(app)
      .post('/api/accounts')
      .send({ ownerName: 'Diego Torres', initialBalance: 20 })
      .expect(201);

    const accountId = createResponse.body.id;

    const response = await request(app)
      .post(`/api/accounts/${accountId}/withdraw`)
      .send({ amount: 9999 })
      .expect(422);

    expect(response.body.message).toMatch(/Fondos insuficientes/);
  });

  test('consultar una cuenta inexistente debe devolver 404 a través de toda la pila', async () => {
    await request(app).get('/api/accounts/no-existe-123').expect(404);
  });

  test('crear cuenta con nombre vacío debe devolver 400', async () => {
    await request(app)
      .post('/api/accounts')
      .send({ ownerName: '', initialBalance: 100 })
      .expect(400);
  });

  test('GET /api/accounts debe listar las cuentas creadas', async () => {
    await request(app)
      .post('/api/accounts')
      .send({ ownerName: 'Valentina Cruz', initialBalance: 10 })
      .expect(201);

    const response = await request(app).get('/api/accounts').expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(1);
  });

  test('GET /health debe responder UP', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toEqual({ status: 'UP' });
  });
});
