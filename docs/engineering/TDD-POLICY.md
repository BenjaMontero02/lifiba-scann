# TDD Policy (Mandatory)

## Objective

Garantizar que cada cambio funcional se implemente con calidad predecible usando TDD real.

## Required flow

1. RED: escribir un test de comportamiento por interfaz publica y comprobar que falla.
2. GREEN: implementar lo minimo para que ese test pase.
3. REFACTOR: mejorar diseno sin cambiar comportamiento, con tests en verde.

No se permite:

- Escribir todos los tests primero y luego toda la implementacion.
- Testear detalles internos (metodos privados o mocks de estructura interna).
- Mergear cambios funcionales sin tests que cubran el comportamiento agregado.

## Required evidence per issue/PR

Cada implementacion debe registrar estos puntos:

1. Lista de ciclos TDD aplicados (uno por comportamiento).
2. Resultado de ejecucion de tests.
3. Riesgos pendientes o cobertura faltante (si existe).

## Minimal checklist

- [ ] El test valida comportamiento observable por interfaz publica.
- [ ] El test estuvo en RED antes de implementar.
- [ ] El cambio quedo en GREEN con el minimo codigo posible.
- [ ] Se hizo REFACTOR con tests en verde.
- [ ] Se adjunto comando de test ejecutado y resultado.
