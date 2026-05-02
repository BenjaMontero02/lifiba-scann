# Reglas Técnicas V1

Este documento define reglas técnicas operativas de implementación.
No describe lenguaje de negocio (eso vive en `CONTEXT.md`).

## Fuentes de verdad

- Reglas de negocio: `CONTEXT.md`
- Decisiones técnicas difíciles de revertir: `docs/adr/`
- Reglas técnicas de implementación diaria: este archivo

## Reglas actuales

1. Arquitectura local Windows con app desktop (`.exe`).
2. Electron nunca accede directo a SQLite; solo consume NestJS local.
3. Python services no escriben SQLite; solo exponen capacidades por HTTP local.
4. SQLite tiene escritor único: Backend Local (NestJS).
5. Timestamps persistidos en hora local de Buenos Aires.
6. Timeout HTTP local NestJS -> Python (face service): `20s`; al vencer, degradar a fallback manual.
7. No aplicar reintento automático de face service tras timeout en V1.
8. Durante reindexación manual, bloquear endpoint de búsqueda facial hasta fin de proceso.
9. Reindexación atómica: solo publicar índice nuevo si termina completa; ante fallo, conservar índice anterior.
10. Acción de reindexación manual expuesta solo en pantalla de configuración (no en flujo principal de atención).
11. Cambio de carpeta origen y reindexación manual deben ejecutarse como wizard único en configuración.
12. El wizard de fuente e índice no permite postergación: siempre ejecuta reindexación completa al finalizar.
13. Mientras haya reindexación activa, bloquear cierre de app o exigir confirmación fuerte de aborto.
14. Si el operador aborta reindexación, mostrar estado explícito "índice anterior activo" y acción visible "Reintentar reindexación".
15. Órdenes pendientes de impresión no bloquean nuevas búsquedas ni creación de nuevas órdenes.
16. Si la ventana secundaria se cierra/reinicia durante selección activa, descartar selección en curso y volver a flujo de escaneo.
17. Tras reinicio de ventana secundaria, recalcular candidatos desde cero (sin reutilizar cache temporal).
18. Si DroidCam/Camo se desconecta durante escaneo, no reintentar reconexión automática; pasar directo a fallback manual.
19. En fallback manual por falla de cámara, exponer botón "Reintentar cámara" para volver al flujo facial sin reiniciar app.
20. "Reintentar cámara" retorna directo al escaneo (sin pantalla intermedia de verificación).
21. Al volver del fallback manual al flujo facial, limpiar filtros/estado manual previo.
22. En ajuste manual, persistir total final sobrescrito (sin modelo `total_original + delta`).
23. Bloquear endpoint/acción de ajuste manual para órdenes en estado pagado.
24. Permitir anulación desde bandeja para órdenes pendientes de impresión en estado no pagado.
25. Anulación de pendiente desde bandeja requiere confirmación modal explícita en UI.
26. Acceso a configuración en V1 sin PIN; proteger acciones críticas con confirmación reforzada/modal.
27. Pantalla de configuración sin auto-timeout: permanece abierta hasta salida manual del operador.
28. Cambio de precio por foto solo aplica a nuevas órdenes; no mutar snapshots de órdenes existentes.
29. En pago de órdenes históricas, no mostrar warning de “precio antiguo” en V1.
30. Bandeja de pendientes: lista resumida por defecto; miniaturas solo bajo demanda en sidebar.
31. Sidebar de miniaturas en pendientes es solo vista previa; acciones (reintentar/anular) se ejecutan fuera del sidebar.
32. Columnas mínimas de fila pendiente: `ID`, `fecha/hora`, `cantidad total de copias`, `total`, `estado`.
33. Columna `estado` en bandeja usa solo valores simples: `pendiente`, `anulada`, `pagada`.
34. Backend NestJS con separación por capas: `controller` (HTTP/validación de entrada), `service` (casos de uso/reglas), `repository` (acceso a datos).
35. No mezclar lógica entre capas: controllers no consultan DB directo; repositories no contienen reglas de negocio; services no dependen de detalles de transporte HTTP.
36. TypeScript estricto para contratos internos y externos: usar tipos/interfaces/DTOs explícitos en requests, responses, entidades y comunicación entre módulos.
37. Cada caso de uso implementado en `service` debe tener test unitario obligatorio en V1.
38. Errores de negocio deben modelarse como errores de dominio tipados en `service`; el mapeo a códigos/respuestas HTTP ocurre solo en `controller`.
39. Backend con logging estructurado JSON en V1 con campos mínimos: `timestamp`, `level`, `context`, `message`, y claves de correlación disponibles (`orderId`, etc.).
40. Controllers con validación estricta de DTOs en V1 (`whitelist` + rechazo de campos no permitidos).
41. Desarrollo obligatorio con TDD: cada cambio funcional debe seguir ciclo `RED -> GREEN -> REFACTOR`.
42. TDD en slices verticales: prohibido escribir una tanda completa de tests y luego toda la implementacion.
43. Un test por comportamiento: cada ciclo agrega un comportamiento observable a traves de interfaz publica.
44. No se mergea codigo con test roto o faltante para el comportamiento agregado.
45. Toda PR/issue implementada debe incluir evidencia de ciclo TDD y ejecucion de tests en la descripcion.
46. Politica detallada y checklist obligatorio en `docs/engineering/TDD-POLICY.md`.
