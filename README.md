# Bank Account (Node.js) — Proyecto demostrativo

Mismo dominio que la versión Java (una cuenta bancaria con depósito y
retiro), reescrito en **Node.js puro** (JavaScript + Express), con el mismo
foco: **Arquitectura Limpia**, **SOLID**, y una explicación profunda de
**testing unitario y de integración** — esta vez con **Jest** y **Supertest**
en lugar de JUnit/Mockito.

Como plus, este README también enseña conceptos específicos de **Node.js**
que no existen (o son distintos) en Java.

## Cómo ejecutar

```bash
npm install
npm start
```

API disponible en `http://localhost:3000/api/accounts`. Los datos se
persisten en un archivo real: `data/accounts.json` (se crea solo).

## Cómo correr las pruebas

```bash
npm test                 # todas las pruebas + reporte de cobertura
npm run test:unit        # solo unitarias (rápidas)
npm run test:integration # solo de integración
npm run test:watch       # modo watch, ideal durante desarrollo
```

---

## 1. Conceptos de Node.js que aparecen en este proyecto

Como viniste del proyecto en Java, aquí van las diferencias clave que vale
la pena entender:

| Concepto | Java / Spring | Node.js (este proyecto) |
|---|---|---|
| Sistema de módulos | `import`/paquetes | **CommonJS**: `require(...)` / `module.exports`. Cada archivo es su propio "módulo" automáticamente — no existe `public class` por archivo. |
| Tipado | Estático (compilador) | **Dinámico**: no hay compilador que te avise de errores de tipos; por eso las pruebas son aún más importantes. |
| Interfaces | `interface` (palabra clave) | No existen. Se usa **duck typing** (cualquier objeto con los métodos correctos sirve) o clases base abstractas que lanzan error si no se sobrescribe un método (técnica usada en `domain/ports/AccountRepository.js`). |
| Contenedor de Inyección de Dependencias | Spring (`@Autowired`, `@Service`) automático | **No hay uno por defecto.** Se hace "a mano" en un único archivo (`src/container.js`), el patrón llamado *Composition Root*. |
| Concurrencia | Multi-hilo (varios threads) | **Single-threaded + Event Loop**: un solo hilo ejecuta tu código JS, pero las operaciones de I/O (leer archivos, red, etc.) son asíncronas y no bloquean ese hilo. Por eso casi todo en este proyecto es `async`/`await`. |
| Acceso a archivos | `java.io` / `java.nio` | `node:fs/promises` (API de filesystem basada en Promesas) — usado en `JsonFileAccountRepository.js`. |
| Generar UUIDs | `java.util.UUID` | `node:crypto`'s `randomUUID()` — módulo nativo, sin librerías externas. |
| Framework web | Spring MVC (anotaciones `@RestController`) | **Express**: rutas definidas explícitamente (`router.post('/', handler)`), sin anotaciones ni "magia". |
| Testing | JUnit 5 + Mockito | **Jest** (test runner + aserciones + mocks, todo en uno) + **Supertest** (para probar endpoints HTTP). |

### Sobre `async`/`await` y las Promesas

Casi todos los métodos del proyecto son `async function` o `async metodo()`.
Esto significa que devuelven una `Promise` (una "promesa" de un valor futuro).
`await` pausa la ejecución de ESA función (sin bloquear el resto del programa)
hasta que la promesa se resuelve. Es el mecanismo central para trabajar con
operaciones que toman tiempo (leer un archivo, consultar una base de datos,
hacer una petición HTTP) sin bloquear el único hilo de Node.

### Sobre el Event Loop y por qué `JsonFileAccountRepository` tiene una "cola"

Como Node.js es single-threaded pero las operaciones de I/O son asíncronas,
si dos peticiones HTTP llegan casi al mismo tiempo y ambas intentan leer y
escribir el mismo archivo JSON, podrían "pisarse" la una a la otra (ambas
leen el mismo estado viejo, ambas escriben, y la segunda escritura borra los
cambios de la primera). Por eso `JsonFileAccountRepository` encadena sus
operaciones con una pequeña cola de Promesas (`#enqueue`), garantizando que
se ejecuten una por una, en orden. Este es un ejemplo real de una condición
de carrera (*race condition*) propia del modelo asíncrono de Node.

---

## 2. Arquitectura Limpia

```
src/
├── domain/                  <- Núcleo: reglas de negocio puras, cero dependencias externas
│   ├── model/Account.js            (entidad rica, con campo privado #balance)
│   ├── errors/                     (errores de negocio, extienden Error)
│   └── ports/AccountRepository.js  (el "contrato"/PUERTO)
│
├── application/             <- Casos de uso (orquestan el dominio)
│   ├── usecases/                   (una clase por caso de uso)
│   └── dto/                        (mapeo hacia el contrato público)
│
├── infrastructure/          <- Detalles técnicos (lo más externo / reemplazable)
│   ├── persistence/                (InMemory.. y JsonFile.. = ADAPTADORES del puerto)
│   └── web/                        (Express: rutas, manejo de errores)
│
├── container.js             <- Composition Root: aquí se decide qué implementación usar
└── server.js                <- Punto de entrada: arranca el servidor HTTP
```

La regla de dependencia es idéntica a la versión Java: las flechas apuntan
hacia adentro. `domain` no importa nada de `infrastructure`. Los casos de
uso solo conocen el **puerto** `AccountRepository`, nunca una implementación
concreta. Express, `fs`, y el propio HTTP son detalles reemplazables.

## 3. Principios SOLID aplicados (versión Node.js)

| Principio | Dónde se ve en el código |
|---|---|
| **S** — Responsabilidad Única | Cada caso de uso (`CreateAccountUseCase`, `DepositUseCase`, ...) hace una sola cosa. `Account` solo conoce reglas de cuenta. |
| **O** — Abierto/Cerrado | Se puede agregar un nuevo caso de uso (ej. `TransferUseCase`) sin tocar los existentes, solo creando un archivo nuevo. |
| **L** — Sustitución de Liskov | `InMemoryAccountRepository` y `JsonFileAccountRepository` son intercambiables: ambas cumplen el mismo contrato y los casos de uso funcionan igual con cualquiera. |
| **I** — Segregación de Interfaces | En vez de un único objeto gigante con todos los métodos posibles, cada caso de uso es su propia clase pequeña con un solo método `execute(...)`. |
| **D** — Inversión de Dependencias | Los casos de uso dependen de la abstracción `AccountRepository` (definida en `domain/ports`), nunca de una implementación concreta. `container.js` es el único lugar que conecta ambos mundos. |

## 4. Estrategia de Testing — la pirámide de pruebas

```
        /\
       /  \      Pocas, lentas, "realistas"
      / E2E\     -> accountApi.integration.test.js (Supertest + Express real)
     /------\
    / Integr.\   -> jsonFileAccountRepository.integration.test.js (fs real)
   /----------\
  /  Unitarias  \ -> CreateAccountUseCase, DepositUseCase, WithdrawUseCase...
 /----------------\   (Jest + mocks manuales)
/  Unitarias puras \ -> Account.test.js (sin mocks, sin frameworks)
---------------------
```

### a) Pruebas unitarias puras del dominio — `Account.test.js`
- No usan mocks (la entidad no tiene colaboradores externos que simular).
- Verifican las reglas de negocio: depósitos, retiros, fondos insuficientes,
  montos inválidos, inmutabilidad del estado ante errores.
- `describe`/`test`/`expect` son las funciones base de Jest — no requieren
  ninguna configuración adicional, Jest las detecta automáticamente.

### b) Pruebas unitarias de casos de uso con mocks de Jest
`CreateAccountUseCase.test.js`, `DepositUseCase.test.js`, `WithdrawUseCase.test.js`
- En vez de Mockito, usamos **mocks manuales**: un objeto literal con
  métodos `jest.fn()` que cumple el mismo contrato que `AccountRepository`.
- `jest.fn().mockResolvedValue(...)` configura qué devuelve el mock (como
  `when(...).thenReturn(...)` en Mockito, pero para funciones que devuelven
  Promesas).
- `expect(mock).toHaveBeenCalledWith(...)` / `.toHaveBeenCalledTimes(...)`
  verifican las interacciones (como `verify(...)` en Mockito).
- `mock.invocationCallOrder` permite verificar el ORDEN de las llamadas
  (equivalente al `InOrder` de Mockito).

### c) Pruebas de integración con I/O real — `jsonFileAccountRepository.integration.test.js`
- Usa la implementación REAL `JsonFileAccountRepository`, que lee y escribe
  un archivo temporal de verdad con `fs/promises`.
- Verifica que la serialización JSON y las operaciones de filesystem
  funcionan de verdad — algo que un mock nunca podría detectar (por
  ejemplo, un error de permisos, una carpeta que no existe, JSON corrupto).
- `beforeEach`/`afterEach` crean y limpian un archivo temporal distinto en
  cada test, para que las pruebas sean independientes entre sí.

### d) Pruebas de integración end-to-end — `accountApi.integration.test.js`
- Construye la app de Express REAL con **Supertest**, sin mockear la
  lógica de negocio: petición HTTP -> rutas reales -> casos de uso reales
  -> repositorio real (en memoria, por velocidad).
- Verifica flujos de negocio completos y códigos de estado HTTP, tal como
  ocurrirían en producción.
- Son las menos numerosas (test suite completo: 33 pruebas, de las cuales
  solo ~10 son de integración) — coherente con la pirámide de testing.

## 5. ¿Por qué separar unitarias de integración, también en Node.js?

- **Unitarias**: feedback inmediato, sin instalar ni levantar nada externo.
  Permiten testear casos borde (fondos insuficientes, montos inválidos) sin
  preparar archivos ni bases de datos.
- **Integración**: dan confianza de que Express, `fs`, la serialización
  JSON y el cableado manual de dependencias en `container.js` realmente
  funcionan juntos. Detectan errores que un mock nunca mostraría (rutas mal
  registradas, middlewares en el orden incorrecto, problemas de I/O real).

## 6. Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Chequeo de salud del servicio |
| POST | `/api/accounts` | Crear cuenta `{ "ownerName": "...", "initialBalance": 100 }` |
| GET | `/api/accounts` | Listar todas las cuentas |
| GET | `/api/accounts/:id` | Obtener una cuenta por id |
| POST | `/api/accounts/:id/deposit` | Depositar `{ "amount": 50 }` |
| POST | `/api/accounts/:id/withdraw` | Retirar `{ "amount": 30 }` |
