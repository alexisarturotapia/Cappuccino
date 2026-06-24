const fs = require('node:fs/promises');
const path = require('node:path');
const { AccountRepository } = require('../../domain/ports/AccountRepository');
const { Account } = require('../../domain/model/Account');

/**
 * Adaptador de persistencia que escribe y lee un archivo JSON real en
 * disco, usando el módulo nativo `node:fs/promises`.
 *
 * Se incluye este adaptador (además del de memoria) específicamente para
 * tener algo "real" que probar en una PRUEBA DE INTEGRACIÓN: a diferencia
 * de `InMemoryAccountRepository` (que nunca falla ni hace I/O), este
 * adaptador toca el sistema de archivos de verdad: si el archivo no
 * existe, si el JSON está corrupto, si hay permisos, etc. Es el
 * equivalente, en este proyecto Node.js, al `AccountRepositoryImpl` con
 * JPA + H2 de la versión Java.
 *
 * CONCEPTOS DE NODE.JS que se enseñan aquí:
 *  - `fs/promises`: la API de filesystem basada en Promesas (en vez de
 *    callbacks `fs.readFile(path, cb)`, que es el estilo más antiguo).
 *  - Manejo de errores asíncronos con try/catch + async/await.
 *  - El código de error `ENOENT` ("Error NO ENTry") que Node usa para
 *    "archivo no encontrado", muy común de manejar explícitamente.
 *  - Una "cola" simple de operaciones (`#queue`) para serializar lecturas
 *    y escrituras y evitar condiciones de carrera (race conditions) si
 *    dos requests llegan casi al mismo tiempo: el event loop de Node es
 *    single-threaded, pero las operaciones de I/O son asíncronas, así que
 *    SÍ pueden entrelazarse si no se controla el orden.
 */
class JsonFileAccountRepository extends AccountRepository {
  constructor(filePath) {
    super();
    this.filePath = filePath;
    this.#queue = Promise.resolve();
  }

  #queue;

  /** Encadena cualquier operación para que se ejecute en orden, una a la vez. */
  #enqueue(operation) {
    const result = this.#queue.then(operation, operation);
    this.#queue = result.catch(() => {}); // no propagar el error a la cadena de la cola
    return result;
  }

  async #readAll() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const plainAccounts = JSON.parse(raw);
      return plainAccounts.map(Account.fromPersistence);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return []; // el archivo todavía no existe -> repositorio vacío
      }
      throw error;
    }
  }

  async #writeAll(accounts) {
    const plain = accounts.map((account) => account.toPersistence());
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(plain, null, 2), 'utf-8');
  }

  async save(account) {
    return this.#enqueue(async () => {
      const accounts = await this.#readAll();
      const index = accounts.findIndex((a) => a.id === account.id);
      if (index >= 0) {
        accounts[index] = account;
      } else {
        accounts.push(account);
      }
      await this.#writeAll(accounts);
      return account;
    });
  }

  async findById(id) {
    return this.#enqueue(async () => {
      const accounts = await this.#readAll();
      return accounts.find((a) => a.id === id) ?? null;
    });
  }

  async findAll() {
    return this.#enqueue(() => this.#readAll());
  }
}

module.exports = { JsonFileAccountRepository };
