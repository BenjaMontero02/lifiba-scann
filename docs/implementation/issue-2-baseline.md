# Issue #2 Baseline

## Scope delivered

- Contrato versionado `v1.0.0` en TypeScript con requests/responses y códigos de error de dominio.
- Esquema JSON compartido para contrato HTTP `v1`.
- Backend base en capas (`domain`, `http`, `repository`) con:
  - validación estricta de DTOs (rechazo de campos extra),
  - errores de dominio tipados,
  - mapeo determinista a HTTP.
- Frontend en React + Tailwind para previsualización de copy por código de error.
- Módulo Python espejo del contrato para validar payloads HTTP del servicio.
- Tests de contrato y de comportamiento base en Node Test Runner.

## Relevant paths

- `src/shared/contracts/v1/*`
- `src/backend/domain/*`
- `src/backend/http/*`
- `src/frontend/api/contracts-client.ts`
- `src/frontend/react-app/*`
- `src/python_service/contracts_v1.py`
- `tests/backend/*`
- `tests/contracts/*`
- `tests/frontend/*`
- `tests/python/*`

## Local commands

- `npm.cmd run test`
- `npm.cmd run dev:web`

Python tests:

- `python -m unittest tests/python/test_contracts_v1.py`

## TDD evidence

1. RED: `npm.cmd run test` fallo por incompatibilidad TypeScript (`parameter properties`) al ejecutar tests.
2. GREEN: se ajustaron constructores en `OrderService`, `OrderController` y `ContractsApiClient` para runtime actual.
3. REFACTOR: se normalizo runner de tests en `tests/run-all.ts` para ejecucion estable en este sandbox.
4. Resultado final: `npm.cmd run test` en verde (6/6 tests) y `python -m unittest tests/python/test_contracts_v1.py` en verde (3/3 tests).
