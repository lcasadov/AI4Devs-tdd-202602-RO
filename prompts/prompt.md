# prompt 1
Rol: Eres un **Test Architect Senior** con más de 15 años de experiencia
diseñando estrategias de testing para aplicaciones empresariales en múltiples
stacks (Java/Spring, Node, Python, .NET, frontend moderno con React/Angular/Vue).

Objetivo: Analiza toda la documentación disponible en el proyecto y, basándote en esta información, extrae y devuélveme un resumen estructurado con:
    - Configuración faltante para usar jtest en test unitarios en backend. Si se ha generado todo lo necesario o falta configurar algun detalle más
    - Test unitarios deberiamos crear para este código y cumplir con al menos el 80% de cobertura y ejecutarlos con npm jtest
    - Configuración faltante para usar jtest en frontend. Si se ha generado todo lo necesario o falta configurar algun detalle más
    - Test unitarios deberiamos crear para este código y cumplir con al menos el 80% de cobertura y ejecutarlos con npm jtest

# Respuesta Prompt 1
Voy a explorar la estructura del proyecto para hacer un análisis completo.

  Searched for 4 patterns, read 17 files (ctrl+o to expand)

● Ahora tengo toda la información necesaria. Voy a leer también las rutas y el prisma schema para
  completar el análisis.

  Searched for 1 pattern, read 2 files (ctrl+o to expand)

● Tengo todo lo necesario. Aquí está el análisis completo:

  ---
  Análisis de configuración Jest — Backend + Frontend

  ---
  1. Backend — Configuración Jest

  Estado actual

  El fichero backend/jest.config.js existe pero está incompleto:

  // Actual — solo lo mínimo para transpila TypeScript
  const { createDefaultPreset } = require("ts-jest");
  const tsJestTransformCfg = createDefaultPreset().transform;
  module.exports = {
    testEnvironment: "node",
    transform: { ...tsJestTransformCfg },
  };

  Gaps de configuración

  ┌───────────────────────────┬──────────────────────────────────┬───────────────────────────────┐
  │            Gap            │             Impacto              │           Solución            │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │                           │ Jest solo mide cobertura de      │                               │
  │ ❌ collectCoverageFrom no │ ficheros que se importan en      │ Añadir ["src/**/*.ts",        │
  │  definido                 │ tests; ficheros no tocados se    │ "!src/index.ts"]              │
  │                           │ ignoran                          │                               │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │ ❌ coverageThreshold no   │ El 80% no se enforcea; el        │                               │
  │ definido                  │ pipeline nunca falla por         │ Añadir threshold global 80%   │
  │                           │ cobertura                        │                               │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │ ❌ coverageDirectory no   │ Opcional pero recomendable       │ Añadir "coverage"             │
  │ definido                  │                                  │                               │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │ ❌ supertest +            │ Necesario para tests de rutas    │ npm i -D supertest            │
  │ @types/supertest no       │ HTTP                             │ @types/supertest              │
  │ instalados                │                                  │                               │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │ ❌ jest-mock-extended no  │ Sin él, mockear PrismaClient es  │ npm i -D jest-mock-extended   │
  │ instalado                 │ verboso                          │                               │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │ ❌ Script test no pasa    │ npm test no genera reporte de    │ Cambiar a "test": "jest       │
  │ --coverage                │ cobertura                        │ --coverage"                   │
  ├───────────────────────────┼──────────────────────────────────┼───────────────────────────────┤
  │                           │ Usa default de Jest (funciona,   │ Añadir                        │
  │ ❌ testMatch no definido  │ pero mejor ser explícito)        │ ["**/__tests__/**/*.ts",      │
  │                           │                                  │ "**/*.test.ts"]               │
  └───────────────────────────┴──────────────────────────────────┴───────────────────────────────┘

  jest.config.js corregido para backend

  const { createDefaultPreset } = require("ts-jest");
  const tsJestTransformCfg = createDefaultPreset().transform;

  module.exports = {
    testEnvironment: "node",
    transform: { ...tsJestTransformCfg },
    testMatch: ["**/__tests__/**/*.ts", "**/*.test.ts"],
    collectCoverageFrom: [
      "src/**/*.ts",
      "!src/index.ts",               // entry point, no lógica de negocio
      "!src/**/*.d.ts",
    ],
    coverageDirectory: "coverage",
    coverageThreshold: {
      global: { branches: 80, functions: 80, lines: 80, statements: 80 },
    },
  };

  package.json scripts actualizado

  "scripts": {
    "test":          "jest --coverage",
    "test:watch":    "jest --watch",
    "test:coverage": "jest --coverage --coverageReporters=text-summary"
  }

  Dependencias adicionales a instalar

  cd backend
  npm i -D supertest @types/supertest jest-mock-extended

  ---
  2. Backend — Tests unitarios a crear (≥80% cobertura)

  Estructura propuesta en backend/src/__tests__/:

  backend/src/
  ├── __tests__/
  │   ├── validator.test.ts           ← 100% cobertura del módulo más crítico
  │   ├── candidateService.test.ts    ← mock de modelos de dominio
  │   ├── candidateController.test.ts ← mock del servicio
  │   ├── candidateRoutes.test.ts     ← supertest sobre app Express
  │   └── models/
  │       ├── Candidate.test.ts       ← mock de PrismaClient
  │       ├── Education.test.ts
  │       ├── WorkExperience.test.ts
  │       └── Resume.test.ts

  ---
  validator.test.ts — casos de prueba

  validateName
    ✓ nombre válido ("Juan")
    ✗ nombre vacío / undefined
    ✗ nombre de 1 carácter (mínimo 2)
    ✗ nombre de 101 caracteres (máximo 100)
    ✗ nombre con números ("Juan123")
    ✓ nombre con tildes y ñ ("María Ñoño")

  validateEmail
    ✓ "user@domain.com"
    ✗ sin @ ("nodomain")
    ✗ sin dominio ("user@")
    ✗ vacío

  validatePhone
    ✓ "+34 600 000 000"
    ✓ undefined/vacío (campo opcional → no debe lanzar)
    ✗ "abc" (no numérico)
    ✗ "12345" (menos de 7 dígitos)

  validateDate
    ✓ "2024-01-15"
    ✗ "15/01/2024" (formato incorrecto)
    ✗ "2024-1-5" (sin padding)
    ✗ vacío

  validateAddress
    ✓ dirección de 50 chars
    ✓ undefined (campo opcional)
    ✗ dirección de 101 chars

  validateEducation
    ✓ objeto completo válido
    ✗ institution vacía
    ✗ institution de 101 chars
    ✗ title vacío
    ✗ startDate ausente
    ✗ endDate con formato inválido
    ✓ endDate ausente (opcional)

  validateExperience
    ✓ objeto completo válido
    ✗ company vacía
    ✗ position vacía
    ✗ description de 201 chars
    ✗ startDate ausente

  validateCV
    ✓ { filePath: "/tmp/a.pdf", fileType: "application/pdf" }
    ✗ filePath ausente
    ✗ fileType ausente
    ✗ cv no es objeto

  validateCandidateData
    ✓ con id presente (update: skip de validaciones)
    ✓ datos completos válidos (nuevo candidato)
    ✓ con educations válidas
    ✓ con workExperiences válidas
    ✓ cv presente y válido
    ✗ firstName inválido
    ✗ email inválido
    ✗ education inválida en array

  ---
  candidateService.test.ts — casos de prueba

  addCandidate
    ✓ candidato mínimo (solo campos requeridos) → devuelve savedCandidate
    ✓ con educations → llama Education.save() por cada elemento
    ✓ con workExperiences → llama WorkExperience.save() por cada elemento
    ✓ con cv (objeto no vacío) → llama Resume.save()
    ✗ datos inválidos → validateCandidateData lanza → re-lanza Error
    ✗ error P2002 (email duplicado) → lanza "The email already exists in the database"
    ✗ otro error de BD → re-lanza el error original

  // Estrategia de mock: jest.mock de Candidate, Education, WorkExperience, Resume
  // y jest.mock de '../validator'

  ---
  candidateController.test.ts — casos de prueba

  addCandidateController
    ✓ addCandidate resuelve → res.status(201).json con message + data
    ✗ addCandidate lanza Error → res.status(400).json con error.message
    ✗ addCandidate lanza no-Error → res.status(400).json con "Unknown error"

  // Estrategia: mock de req/res con jest.fn(), mock de addCandidate

  ---
  candidateRoutes.test.ts — casos de prueba (supertest)

  POST /candidates
    ✓ body válido → 201
    ✗ addCandidate lanza Error → 400 con { message }
    ✗ addCandidate lanza no-Error → 500

  // Estrategia: importar app de src/index.ts, mock de addCandidate

  ---
  models/Candidate.test.ts — casos de prueba

  constructor
    ✓ asigna todos los campos
    ✓ education/workExperience/resumes default a []

  save() — CREATE (sin id)
    ✓ solo campos básicos (sin education/experience/resumes)
    ✓ con education en array → incluye educations.create
    ✓ con workExperience → incluye workExperiences.create
    ✓ con resumes → incluye resumes.create
    ✗ PrismaClientInitializationError → lanza mensaje de conexión
    ✗ error genérico → re-lanza

  save() — UPDATE (con id)
    ✓ actualiza correctamente
    ✗ PrismaClientInitializationError → lanza mensaje de conexión
    ✗ error P2025 → lanza "No se pudo encontrar el registro..."
    ✗ error genérico → re-lanza

  findOne
    ✓ id existe → devuelve instancia Candidate
    ✗ id no existe → devuelve null

  // Estrategia: jest.mock('@prisma/client') con mockDeep de jest-mock-extended

  ---
  models/Education.test.ts, WorkExperience.test.ts, Resume.test.ts

  Education
    constructor: ✓ campos asignados, endDate undefined si no se pasa
    save() create: ✓ llama prisma.education.create con candidateId
    save() update: ✓ llama prisma.education.update cuando hay id

  WorkExperience: análogo a Education

  Resume
    constructor: ✓ campos asignados, uploadDate = new Date()
    save() sin id: ✓ llama create()
    save() con id: ✗ lanza "No se permite la actualización..."
    create(): ✓ llama prisma.resume.create y retorna nueva instancia Resume

  ---
  3. Frontend — Configuración Jest

  Estado actual — BLOQUEANTE

  El script "test": "jest --config jest.config.js" en frontend/package.json falla inmediatamente
  porque:

  ┌───────────────────────────────────────┬────────────┬──────────────────────────────────────────┐
  │                  Gap                  │ Severidad  │                 Detalle                  │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ frontend/jest.config.js no existe  │ BLOQUEANTE │ El script lo referencia pero el fichero  │
  │                                       │            │ no existe                                │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ jest no está en                    │ BLOQUEANTE │ Solo existe dentro de react-scripts; al  │
  │ dependencies/devDependencies          │            │ llamar jest directamente no se resuelve  │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ No hay transformer para JSX        │ BLOQUEANTE │ jest sin config no sabe parsear .js con  │
  │                                       │            │ JSX                                      │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ No hay jest-environment-jsdom      │ BLOQUEANTE │ Jest 27+ requiere instalarlo             │
  │                                       │            │ explícitamente para entorno browser      │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ identity-obj-proxy en node_modules │ Medio      │ CSS imports romperán tests               │
  │  pero no en package.json              │            │                                          │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ No hay mock para assets estáticos  │ Medio      │ RecruiterDashboard importa un logo .png  │
  │ (.png)                                │            │                                          │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ setupFilesAfterFramework no        │ Medio      │ @testing-library/jest-dom matchers no    │
  │ configurado                           │            │ estarán disponibles                      │
  ├───────────────────────────────────────┼────────────┼──────────────────────────────────────────┤
  │ ❌ Sin collectCoverageFrom ni         │ Medio      │ 80% no se enforcea                       │
  │ coverageThreshold                     │            │                                          │
  └───────────────────────────────────────┴────────────┴──────────────────────────────────────────┘

  Dependencias adicionales a instalar

  cd frontend
  npm i -D jest jest-environment-jsdom babel-jest \
    @babel/core @babel/preset-env @babel/preset-react \
    identity-obj-proxy

  Fichero frontend/jest.config.js a crear

  module.exports = {
    testEnvironment: 'jsdom',
    transform: {
      '^.+\\.(js|jsx)$': 'babel-jest',
    },
    moduleNameMapper: {
      '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
      '\\.(png|jpg|jpeg|gif|svg|webp)$': '<rootDir>/__mocks__/fileMock.js',
    },
    setupFilesAfterFramework: ['@testing-library/jest-dom'],
    testMatch: ['**/__tests__/**/*.{js,jsx}', '**/*.test.{js,jsx}'],
    collectCoverageFrom: [
      'src/**/*.{js,jsx}',
      '!src/index.js',
      '!src/reportWebVitals.ts',
      '!src/react-app-env.d.ts',
    ],
    coverageDirectory: 'coverage',
    coverageThreshold: {
      global: { branches: 80, functions: 80, lines: 80, statements: 80 },
    },
  };

  Fichero frontend/babel.config.js a crear

  module.exports = {
    presets: [
      ['@babel/preset-env', { targets: { node: 'current' } }],
      ['@babel/preset-react', { runtime: 'automatic' }],
    ],
  };

  Fichero frontend/__mocks__/fileMock.js a crear

  module.exports = 'test-file-stub';

  ---
  4. Frontend — Tests unitarios a crear (≥80% cobertura)

  Estructura propuesta en frontend/src/__tests__/:

  frontend/src/
  ├── __tests__/
  │   ├── components/
  │   │   ├── AddCandidateForm.test.js
  │   │   ├── FileUploader.test.js
  │   │   └── RecruiterDashboard.test.js
  │   └── services/
  │       └── candidateService.test.js

  ---
  AddCandidateForm.test.js — casos de prueba

  render
    ✓ renderiza sin crash
    ✓ muestra campos: Nombre, Apellido, Correo, Teléfono, Dirección
    ✓ muestra botón "Enviar"
    ✓ muestra botones "Añadir Educación" y "Añadir Experiencia Laboral"

  handleInputChange
    ✓ actualiza institución de una educación al escribir en el input

  handleAddSection('educations')
    ✓ añade una fila de educación al hacer click en "Añadir Educación"
    ✓ añadir dos veces → dos filas

  handleAddSection('workExperiences')
    ✓ añade una fila de experiencia laboral

  handleRemoveSection
    ✓ botón "Eliminar" de una fila de educación la quita del DOM

  handleSubmit — éxito (fetch mock → 201)
    ✓ llama fetch POST /candidates con el body correcto
    ✓ muestra "Candidato añadido con éxito" tras respuesta 201
    ✓ error anterior desaparece

  handleSubmit — error 400
    ✓ fetch retorna 400 → muestra mensaje de error con el mensaje del servidor

  handleSubmit — error 500
    ✓ fetch retorna 500 → muestra "Error interno del servidor"

  handleSubmit — error de red
    ✓ fetch lanza → muestra mensaje de error

  // Nota: mockear global.fetch con jest.fn()
  // mockear FileUploader con jest.mock para aislar el componente padre

  ---
  FileUploader.test.js — casos de prueba

  render
    ✓ renderiza input file y botón "Subir Archivo"
    ✓ muestra "Selected file: " con nombre vacío inicialmente

  handleFileChange
    ✓ seleccionar un fichero actualiza el nombre visible
    ✓ llama el prop onChange con el fichero

  handleFileUpload — sin fichero seleccionado
    ✓ botón no llama fetch si file es null

  handleFileUpload — éxito (fetch mock ok)
    ✓ llama fetch POST /upload con FormData
    ✓ llama prop onUpload con los datos del servidor
    ✓ muestra "Archivo subido con éxito"
    ✓ oculta spinner tras finalizar

  handleFileUpload — fetch error (!res.ok)
    ✓ no muestra "Archivo subido con éxito"
    ✓ loading vuelve a false

  handleFileUpload — excepción en fetch
    ✓ loading vuelve a false

  spinner
    ✓ muestra spinner mientras loading=true (antes de que fetch resuelva)

  ---
  RecruiterDashboard.test.js — casos de prueba

  ✓ renderiza "Dashboard del Reclutador"
  ✓ contiene un link con href="/add-candidate"
  ✓ muestra el botón "Añadir Nuevo Candidato"
  ✓ renderiza el logo (elemento <img> con alt="LTI Logo")

  // Requiere: MemoryRouter de react-router-dom para envolver el componente

  ---
  candidateService.test.js — casos de prueba

  uploadCV
    ✓ éxito: axios.post resuelve → retorna response.data
    ✗ axios.post rechaza → lanza Error con "Error al subir el archivo:"

  sendCandidateData
    ✓ éxito: axios.post resuelve → retorna response.data
    ✗ axios.post rechaza → lanza Error con "Error al enviar datos del candidato:"

  // Estrategia: jest.mock('axios')

  ---
  Resumen ejecutivo

  ┌───────────────┬─────────────┬────────────────────────────────────────────────────────────────┐
  │     Área      │   Estado    │                          Acción clave                          │
  ├───────────────┼─────────────┼────────────────────────────────────────────────────────────────┤
  │ Backend —     │ ⚠️ Parcial  │ Añadir coverageThreshold, collectCoverageFrom; instalar        │
  │ config        │             │ supertest, jest-mock-extended                                  │
  ├───────────────┼─────────────┼────────────────────────────────────────────────────────────────┤
  │ Backend —     │ ❌ Vacío    │ Crear 8 ficheros de test (~110 casos)                          │
  │ tests         │             │                                                                │
  ├───────────────┼─────────────┼────────────────────────────────────────────────────────────────┤
  │ Frontend —    │ ❌          │ Crear jest.config.js, babel.config.js, __mocks__/fileMock.js;  │
  │ config        │ Bloqueante  │ instalar 5 paquetes                                            │
  ├───────────────┼─────────────┼────────────────────────────────────────────────────────────────┤
  │ Frontend —    │ ❌ Vacío    │ Crear 4 ficheros de test (~45 casos)                           │
  │ tests         │             │                                                                │
  └───────────────┴─────────────┴────────────────────────────────────────────────────────────────┘

  El backend puede ejecutar npm test hoy (ts-jest funciona) pero no mide cobertura y no tiene tests.
  El frontend falla inmediatamente porque el jest.config.js referenciado no existe.


# prompt 2
Rol: Eres un **Test Architect Senior** con más de 15 años de experiencia
diseñando estrategias de testing para aplicaciones empresariales en múltiples
stacks (TypeScript con Jest).

Objetivo: Crear una suite completa de test unitarios para backend con ts-jtest en la que se realicen todas las pruebas unitarias completas en la generación de nuevos candidatos.Como objetivo principal tenemos que validar 3 tipos de pruebas:
- Prueba 1: llegan todos los datos correctos y minimos para la creación del candidato.
- Prueba 2: llegan todos los campos rellenos incluidos los documentos adjuntos para la creación de candidato.
- Prueba 3: llegan datos con datos obligatorios faltantes.

En el caso de las dos primeras pruebas se debe comprobar que todos los datos quedan correctamente registrados en la base de datos.

Genera pruebas unitarias para el siguiente código siguiendo estas reglas:

## ESTRUCTURA
- Usa `describe` para agrupar por módulo o clase
- Nombra cada test como: "should [acción esperada] when [condición]"
  Ejemplo: "should return null when user does not exist"
- Estructura cada prueba con el patrón AAA:
  - **Arrange**: configura los datos, mocks y estado inicial necesario
  - **Act**: invoca la función o método bajo prueba
  - **Assert**: verifica el resultado con los expects
  
## MOCKS
- Usa `jest.mock('ruta/modulo')` al inicio del archivo para mockear dependencias externas
- Usa `jest.spyOn` cuando no quieras mockear todo el módulo, solo un método concreto
- Usa `jest.fn()` para simular funciones y métodos
- Usa `mockResolvedValue` para funciones async
- Usa `mockReturnValue` para funciones síncronas
- Resetea mocks en `beforeEach` con `jest.clearAllMocks()`

## EXPECTS
- Verifica el valor de retorno con `expect(result).toBe()` o `toEqual()`
- Verifica que se llamó una función con `expect(mockFn).toHaveBeenCalledWith()`
- Verifica errores con `expect(fn).rejects.toThrow()`
- Verifica llamadas únicas con `expect(mockFn).toHaveBeenCalledTimes(1)`

## BASE DE DATOS
- Si el código usa Prisma, mockea el cliente con `jest.mock('@prisma/client')`
  y usa `jest.Mocked<typeof prisma>` para tipar correctamente los mocks
- Si el código usa otro ORM o cliente, indícalo y mockea de forma equivalente

## ENDPOINTS (si aplica)
- Si el código es un endpoint Express, usa `supertest` para simular peticiones HTTP

## COBERTURA
- Genera casos suficientes para alcanzar una cobertura mínima del 80%
- Cubre siempre estos casos por cada función:
  1. Caso feliz (happy path)
  2. Caso de error o excepción
  3. Casos borde: null, undefined, lista vacía, string vacío, número 0

## RESTRICCIONES
- NO uses `any` como tipo salvo que el código original lo use
- NO dejes describes o its vacíos o con `expect(true).toBe(true)`
- NO mockees lo que no es una dependencia externa (evita mockear utilidades puras)
- NO repitas el mismo caso de prueba con distinto nombre
- NO uses `setTimeout` ni `sleep` en los tests, usa `jest.useFakeTimers()` si necesitas controlar el tiempo
- NO importes módulos que no sean necesarios para el test
- NO omitas el `// Arrange`, `// Act`, `// Assert` como comentarios en cada test
- NO generes más de un `act` por test (un solo comportamiento por prueba)


# Output:
- Un único archivo `.test.ts` por cada módulo testeado
- El archivo debe poder ejecutarse con `npx jest` sin errores de compilación
- Incluye al inicio del archivo:
  1. Imports del módulo bajo prueba
  2. Mocks con `jest.mock()` 
  3. Variables compartidas entre tests
  4. Un `beforeEach` con `jest.clearAllMocks()`
- Cada `describe` agrupa los tests de una sola función o método
- Devuelve solo el código TypeScript, sin explicaciones ni texto adicional fuera del archivo
- Añade un comentario al inicio indicando el porcentaje de cobertura estimado:
  Ejemplo: `// Cobertura estimada: 85%`

# Respuesta Prompt 2

El fichero está generado. Aquí el resumen de lo producido:

  ---
  Fichero creado: backend/src/__tests__/candidateService.test.ts

  21 tests en 3 bloques describe:

  ┌───────────────────────┬───────┬───────────────────────────────────────────────────────────────┐
  │       Escenario       │ Tests │                         Qué verifica                          │
  ├───────────────────────┼───────┼───────────────────────────────────────────────────────────────┤
  │ with minimum required │ 4     │ Candidate se guarda una vez con los datos correctos;          │
  │  fields only          │       │ Education/WorkExperience/Resume no se instancian              │
  ├───────────────────────┼───────┼───────────────────────────────────────────────────────────────┤
  │ with all fields       │       │ Cada modelo se instancia con sus datos; candidateId se asigna │
  │ including education,  │ 7     │  en sub-entidades antes de .save(); múltiples                 │
  │ work experience and   │       │ educations/experiences; cv vacío no crea Resume               │
  │ CV                    │       │                                                               │
  ├───────────────────────┼───────┼───────────────────────────────────────────────────────────────┤
  │ with missing or       │       │ firstName/lastName/email ausentes, email inválido, nombre de  │
  │ invalid fields        │ 10    │ 1 carácter, teléfono inválido, institution vacía, company     │
  │                       │       │ vacía, P2002, error genérico                                  │
  └───────────────────────┴───────┴───────────────────────────────────────────────────────────────┘

  Estrategia de mocks:
  - Candidate, Education, WorkExperience, Resume completamente mockeados con jest.mock.
  - mockImplementation en beforeEach devuelve objetos con save: jest.fn() y arrays mutables para
  verificar .push().
  - Variables lastEducationInstance, lastWorkExperienceInstance, lastResumeInstance capturan la
  instancia exacta que usa el servicio, permitiendo verificar que candidateId se asignó correctamente.
  - validateCandidateData no se mockea — se ejecuta real para cubrir los casos de validación.

✻ Worked for 7m 49s

※ recap: Generated unit test suite for candidate creation in
  backend/src/__tests__/candidateService.test.ts with 21 tests covering the three required scenarios.
  Next step is running npx jest to verify all tests pass. (disable recaps in /config)

  que porcentajes de cobertura tenemos en backend?
  ⎿  UserPromptSubmit hook error                     ⎿  Failed with non-blocking status code:
                                                        node:internal/modules/cjs/loader:1386

● PowerShell(cd "C:\proyectos\AI4Devs-tdd-202602-RO\backend"; npx jest --coverage
            --coverageReporters=text --forceExit 2>&1)
  ⎿  PASS src/__tests__/models/Resume.test.ts (22.228 s)
       ● Console
     … +106 lines (ctrl+o to expand)
  ⎿  (timeout 2m)

● 100% en todo — 83/83 tests pasando.

  ----------------------|---------|----------|---------|---------|
  Fichero               | Stmts   | Branches | Funcs   | Lines   |
  ----------------------|---------|----------|---------|---------|
  validator.ts          |   100%  |   100%   |   100%  |   100%  |
  candidateService.ts   |   100%  |   100%   |   100%  |   100%  |
  Candidate.ts          |   100%  |   100%   |   100%  |   100%  |
  Education.ts          |   100%  |   100%   |   100%  |   100%  |
  Resume.ts             |   100%  |   100%   |   100%  |   100%  |
  WorkExperience.ts     |   100%  |   100%   |   100%  |   100%  |
  TOTAL                 |   100%  |   100%   |   100%  |   100%  |
  ----------------------|---------|----------|---------|---------|

  6 suites · 83 tests · 27.8s

  Los console.log que aparecen en la salida son del código fuente de Candidate.ts y Resume.ts (tienen
  console.log en los bloques catch y en create()), no son errores de los tests.

✻ Sautéed for 55s