/**
 * "Puerto" del dominio (en términos de Arquitectura Limpia / Hexagonal):
 * define QUÉ necesita el negocio de la persistencia, sin decir CÓMO se
 * implementa (memoria, archivo JSON, SQL, MongoDB, etc.).
 *
 * NOTA SOBRE NODE.JS / JAVASCRIPT: a diferencia de Java, JavaScript no
 * tiene `interface` como construcción del lenguaje. La forma idiomática
 * de declarar un "contrato" es:
 *   1. Duck typing puro: "si camina como pato y nada como pato, es un
 *      pato" -> cualquier objeto con los métodos correctos sirve, sin
 *      necesidad de heredar de nada. Esto es válido y muy usado en JS.
 *   2. Una CLASE BASE ABSTRACTA que lanza un error si no se sobrescribe
 *      un método -> falla rápido y explícito si una implementación está
 *      incompleta. Es la técnica que usamos aquí, porque hace el
 *      contrato visible y autodocumentado, ideal con fines didácticos.
 *
 * Gracias a esta abstracción, los casos de uso (capa application) nunca
 * importan `InMemoryAccountRepository` ni `JsonFileAccountRepository`
 * directamente: solo conocen esta clase. Esto es la D (Dependency
 * Inversion) de SOLID.
 */
class AccountRepository {
  // eslint-disable-next-line no-unused-vars
  async save(account) {
    throw new Error('AccountRepository.save() no implementado');
  }

  // eslint-disable-next-line no-unused-vars
  async findById(id) {
    throw new Error('AccountRepository.findById() no implementado');
  }

  async findAll() {
    throw new Error('AccountRepository.findAll() no implementado');
  }
}

module.exports = { AccountRepository };
