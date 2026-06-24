/**
 * Convierte una entidad de dominio (Account) en un objeto plano "seguro"
 * para exponer hacia afuera (respuesta HTTP, por ejemplo).
 *
 * ¿Por qué no devolver la entidad `Account` directamente desde la API?
 * Porque acoplaría el contrato público de la API a la implementación
 * interna del dominio. Si mañana la entidad cambia (agregamos un campo
 * interno, un método, etc.), el contrato de la API no debería romperse
 * por eso. Este mapeo explícito es la capa de traducción entre mundos.
 */
function toAccountResponse(account) {
  return {
    id: account.id,
    ownerName: account.ownerName,
    balance: account.balance,
  };
}

module.exports = { toAccountResponse };
