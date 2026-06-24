const { Account } = require('../../../src/domain/model/Account');
const {
  InsufficientFundsError,
  InvalidAmountError,
} = require('../../../src/domain/errors');

/**
 * PRUEBA UNITARIA "pura" sobre la entidad de dominio.
 *
 * CONCEPTOS DE JEST que se enseñan en este archivo:
 *  - `describe(nombre, fn)`: agrupa pruebas relacionadas (como @Nested en JUnit).
 *  - `test` / `it` (son alias, ambos funcionan igual): define un caso de prueba.
 *  - `expect(valor).toBe(...)`, `.toEqual(...)`, `.toThrow(...)`: aserciones.
 *  - Jest NO necesita configuración extra para correr: detecta automáticamente
 *    cualquier archivo `*.test.js`.
 *
 * Esta prueba no usa Express, no usa la base de datos, no usa mocks: es la
 * base de la pirámide de testing, rápida y aislada.
 */
describe('Account (dominio)', () => {
  describe('creación de cuenta', () => {
    test('debe crear una cuenta válida con saldo inicial', () => {
      const account = new Account('acc-1', 'Ana Pérez', 100);

      expect(account.id).toBe('acc-1');
      expect(account.ownerName).toBe('Ana Pérez');
      expect(account.balance).toBe(100);
    });

    test('debe rechazar saldo inicial negativo', () => {
      expect(() => new Account('acc-1', 'Ana Pérez', -50)).toThrow(InvalidAmountError);
    });

    test('createNew debe generar un id único automáticamente', () => {
      const a1 = Account.createNew('Carlos', 0);
      const a2 = Account.createNew('Carlos', 0);

      expect(a1.id).toBeTruthy();
      expect(a1.id).not.toBe(a2.id);
    });
  });

  describe('depósitos', () => {
    test('depositar un monto positivo debe incrementar el saldo', () => {
      const account = new Account('acc-1', 'Ana', 100);

      account.deposit(50);

      expect(account.balance).toBe(150);
    });

    test('depositar un monto cero o negativo debe lanzar InvalidAmountError', () => {
      const account = new Account('acc-1', 'Ana', 100);

      expect(() => account.deposit(0)).toThrow(InvalidAmountError);
      expect(() => account.deposit(-10)).toThrow(InvalidAmountError);

      // El saldo no debe haberse modificado tras los intentos fallidos
      expect(account.balance).toBe(100);
    });
  });

  describe('retiros', () => {
    test('retirar un monto menor o igual al saldo debe descontarlo correctamente', () => {
      const account = new Account('acc-1', 'Ana', 100);

      account.withdraw(40);

      expect(account.balance).toBe(60);
    });

    test('retirar exactamente el saldo disponible debe dejar la cuenta en cero', () => {
      const account = new Account('acc-1', 'Ana', 100);

      account.withdraw(100);

      expect(account.balance).toBe(0);
    });

    test('retirar más del saldo disponible debe lanzar InsufficientFundsError', () => {
      const account = new Account('acc-1', 'Ana', 100);

      expect(() => account.withdraw(150)).toThrow(InsufficientFundsError);
      expect(() => account.withdraw(150)).toThrow(/Fondos insuficientes/);

      // Regla importante: una operación fallida NO debe alterar el estado
      expect(account.balance).toBe(100);
    });

    test('retirar un monto negativo debe lanzar InvalidAmountError', () => {
      const account = new Account('acc-1', 'Ana', 100);

      expect(() => account.withdraw(-1)).toThrow(InvalidAmountError);
    });
  });

  describe('serialización', () => {
    test('toPersistence/fromPersistence deben ser simétricos', () => {
      const original = new Account('acc-1', 'Ana', 100);
      original.deposit(25);

      const plain = original.toPersistence();
      const reconstructed = Account.fromPersistence(plain);

      expect(reconstructed.id).toBe(original.id);
      expect(reconstructed.ownerName).toBe(original.ownerName);
      expect(reconstructed.balance).toBe(original.balance);
    });
  });
});
