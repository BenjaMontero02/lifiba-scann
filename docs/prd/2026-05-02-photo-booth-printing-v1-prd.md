## Problem Statement

Necesitamos una aplicacion desktop Windows (.exe) para operacion local que permita identificar rapidamente fotos de un Jugador, construir una Seleccion de Impresion y cerrar ventas con trazabilidad operativa. Hoy no existe un flujo integrado que combine reconocimiento facial, fallback manual, impresion Epson y registro confiable de Ordenes de Impresion con estado y pago.

## Solution

Construir una solucion local con Electron (2 pantallas), Backend Local en NestJS, SQLite con escritor unico, y servicios Python para reconocimiento facial e impresion. El flujo principal sera: captura facial, Coincidencias Sugeridas por umbral, Seleccion Interactiva en segunda pantalla, creacion de Orden de Impresion, confirmacion de impresion, confirmacion de pago y Reporte Diario. El sistema mantiene continuidad operativa con fallback manual, bandeja de pendientes y reintentos controlados.

## User Stories

1. As an Operador, I want to iniciar la app en Acceso Abierto, so that puedo atender sin login.
2. As an Operador, I want to abrir la segunda pantalla de Previsualizacion de Jugador, so that el Jugador elige sus fotos.
3. As an Operador, I want to escanear al Jugador con Captura en Rafaga, so that reduzco falsos negativos por blur.
4. As an Operador, I want to recibir Coincidencias Sugeridas solo por umbral, so that no se llene de ruido.
5. As an Operador, I want to ver Confianza de Coincidencia por resultado, so that tomo mejores decisiones manuales.
6. As an Operador, I want to incluir Foto Multirrostro cuando una cara matchea, so that no pierdo fotos grupales utiles.
7. As an Operador, I want to confirmar identidad manualmente, so that evito auto-identificaciones incorrectas.
8. As an Operador, I want to tener Tope de Candidatos configurable, so that la seleccion siga siendo usable.
9. As an Operador, I want to reintentar escaneo antes del fallback manual, so that mantengo primero el flujo facial.
10. As an Operador, I want fallback manual por Filtro Temporal y miniaturas, so that sigo operando si falla facial.
11. As an Operador, I want pasar a Modo Degradado Facial si cae el servicio facial, so that no se detenga la atencion.
12. As an Operador, I want una Notificacion Puntual al degradar, so that sepa que cambio el modo.
13. As an Operador, I want timeout de 20s en llamadas al face service, so that no quede esperando indefinidamente.
14. As an Operador, I want no reintento automatico tras timeout, so that no se agregue espera extra.
15. As an Operador, I want pasar directo a fallback manual si falla la camara, so that siga la atencion.
16. As an Operador, I want un boton Reintentar camara, so that vuelva al flujo facial sin reiniciar app.
17. As an Operador, I want Retorno Directo a Escaneo al reintentar camara, so that el retorno sea rapido.
18. As an Operador, I want Limpieza de Estado Manual al volver a facial, so that no se mezclen contextos.
19. As an Operador, I want Seleccion Interactiva con Cantidad por Foto, so that el Jugador decida copias por item.
20. As an Operador, I want un Maximo de Copias por Foto configurable (default 20), so that se eviten errores de carga.
21. As an Operador, I want crear Orden de Impresion al confirmar imprimir, so that quede registrada la intencion.
22. As an Operador, I want Proteccion de Doble Impresion, so that no se creen ordenes duplicadas por doble click.
23. As an Operador, I want que el total use Snapshot de Precio, so that el historial no cambie por precio futuro.
24. As an Operador, I want que cambiar precio aplique solo a ordenes nuevas, so that no muten ordenes existentes.
25. As an Operador, I want estado Pendiente de Impresion si Epson falla, so that no se pierda la venta.
26. As an Operador, I want Reintento de Envio sin recrear orden, so that mantenga trazabilidad.
27. As an Operador, I want no permitir pago de pendientes, so that cobro e impresion no se desalineen.
28. As an Operador, I want Confirmacion de Impresion automatica con respaldo manual, so that haya continuidad si falla señal tecnica.
29. As an Operador, I want no auditar el canal (auto/manual) en V1, so that V1 sea simple.
30. As an Operador, I want pago completo con metodo efectivo o transferencia, so that el cierre de caja sea consistente.
31. As an Operador, I want bloquear Ajuste Manual en orden pagada, so that no se rompa el cierre contable.
32. As an Operador, I want poder anular orden pendiente no pagada con modal, so that corrija errores operativos.
33. As an Operador, I want Reinicio de Sesion despues de imprimir, so that no mezcle jugadores consecutivos.
34. As an Operador, I want Bandeja de Pendientes al iniciar tras cierre inesperado, so that recupere pendientes.
35. As an Operador, I want Prioridad Reciente en pendientes, so that vea primero lo mas nuevo.
36. As an Operador, I want que pendientes no bloqueen nuevas busquedas, so that continue la atencion.
37. As an Operador, I want bandeja resumida con ID, fecha/hora, copias, total y estado, so that tome accion rapida.
38. As an Operador, I want miniaturas bajo demanda en sidebar de solo vista, so that inspeccione rapido sin sobrecargar la grilla.
39. As an Operador, I want Reindexacion Manual solo en configuracion, so that no se dispare por accidente en atencion.
40. As an Operador, I want Wizard de Fuente e Indice obligatorio, so that no quede ruta nueva sin reindexar.
41. As an Operador, I want Reindexacion Completa al cambiar Carpeta Origen, so that no se mezclen fuentes.
42. As an Operador, I want Bloqueo por Reindexacion durante proceso, so that no haya lecturas inconsistentes.
43. As an Operador, I want Reindexacion Atomica, so that un fallo conserve el indice anterior.
44. As an Operador, I want Guardia de Cierre en Reindexacion, so that no aborte accidentalmente.
45. As an Operador, I want Post-Aborto de Reindexacion con reintento visible, so that el estado final quede claro.
46. As an Operador, I want Confirmacion Reforzada para cambios criticos (carpeta/precio), so that minimice errores en configuracion abierta.
47. As an Operador, I want Reporte Diario en pantalla por Dia Operativo Local (Buenos Aires), so that cierre caja diaria.
48. As an Operador, I want timestamps locales persistidos, so that el registro refleje la operacion local.
49. As an Operador, I want backend con errores de dominio tipados, so that los fallos sean claros y testeables.
50. As an Operador, I want contratos tipados estrictos en TypeScript, so that se eviten incompatibilidades entre capas.

## Implementation Decisions

- Arquitectura local Windows: app desktop Electron como shell de operacion con dos ventanas.
- Frontera de persistencia: SQLite con escritor unico en Backend Local (NestJS).
- Electron y Python sin acceso directo a DB de negocio.
- NestJS con separacion estricta por capas: controller, service, repository.
- Reglas de negocio en services; controllers traducen HTTP; repositories solo acceso a datos.
- Validacion estricta de DTOs en controllers (whitelist + rechazo de campos extra).
- Contratos internos/externos tipados en TypeScript para requests/responses/DTOs/entidades.
- Logging estructurado JSON con campos base y claves de correlacion.
- Face service Python consumido via HTTP local con timeout 20s y sin retry automatico.
- En falla de camara o timeout: fallback manual inmediato, con opcion de reintento manual de camara.
- Flujo de matching por umbral con tope configurable de candidatos y confianza alta/media/baja.
- Fotos multirrostro: una sola cara sobre umbral habilita la foto como candidata.
- No hay identidad persistida de Jugador; el matching opera contra Indice Facial de Carpeta Origen.
- Reindexacion solo manual desde configuracion, con bloqueo de busquedas durante proceso.
- Cambio de Carpeta Origen obliga reindexacion completa en wizard unico.
- Reindexacion atomica: si falla, se conserva indice anterior.
- Cierre durante reindexacion protegido con confirmacion fuerte y post-aborto explicito.
- Orden de Impresion nace al confirmar imprimir, con proteccion anti-duplicado.
- Total de orden calculado por cantidad x Snapshot de Precio; cambios de precio no mutan ordenes existentes.
- Ajuste Manual en V1 sobrescribe total final y queda bloqueado si la orden ya esta pagada.
- Pendiente de Impresion admite reintento o anulacion (si no pagada) con confirmacion modal.
- Pago solo posible tras confirmacion de impresion; metodo de pago limitado a efectivo/transferencia.
- Reporte Diario solo visual en app, por dia local Buenos Aires.
- Bandeja de pendientes prioriza recientes, no bloquea nuevas atenciones, usa vista resumida y miniaturas bajo demanda.

### Deep Modules Propuestos

- Face Search Orchestrator: encapsula captura, llamada a servicio facial, umbral, ranking y degradacion/fallback.
- Index Lifecycle Manager: encapsula wizard de fuente, reindexacion atomica, bloqueo, aborto y publicacion segura de indice.
- Order Lifecycle Engine: encapsula estados de orden (creada, pendiente, anulada, pagada), validaciones y transiciones.
- Print Dispatch Coordinator: encapsula envio a impresora, confirmacion de impresion y reintentos.
- Pending Tray Query Service: expone resumen operativo de pendientes y detalle de miniaturas bajo demanda.
- Daily Report Aggregator: calcula cierre diario por fecha local y metodos de pago.

## Testing Decisions

- Buen test: valida comportamiento observable (entradas/salidas, estados, transiciones y contratos), no detalles internos de implementacion.
- Cobertura unitaria obligatoria para cada caso de uso en capa service.
- Tests de transicion de estados para Order Lifecycle Engine (incluyendo bloqueos de pago/ajuste/anulacion).
- Tests de degradacion/fallback para Face Search Orchestrator (timeout, falla camara, reintento manual).
- Tests de consistencia para Index Lifecycle Manager (bloqueo, atomicidad, post-aborto).
- Tests de contratos HTTP NestJS<->Python (request/response, errores mapeados, timeouts).
- Tests de repositorio para persistencia de snapshots de precio, metodos de pago y ordenes pendientes.
- Tests de agregacion para Reporte Diario por Dia Operativo Local.
- Tests de validacion DTO estricta en controllers y mapeo de errores de dominio a HTTP.
- Prior art: no hay suite existente en el repo actual; se define baseline de pruebas desde cero siguiendo estos criterios.

## Out of Scope

- Autenticacion de operadores (login/PIN) en V1.
- Identidad persistida de Jugadores o perfiles personales.
- Exportacion de Reporte Diario a CSV/PDF en V1.
- Auditoria completa de todas las busquedas faciales no convertidas en orden.
- Diferenciacion persistida del canal de confirmacion de impresion (auto/manual).
- Sincronizacion cloud, multi-sucursal, multi-maquina o modo remoto.
- Pasarelas de pago, pagos parciales u otros metodos fuera de efectivo/transferencia.
- Recuperacion automatica de seleccion tras caida de segunda pantalla.

## Further Notes

- Lenguaje de dominio y reglas de operacion estan consolidados en CONTEXT.md.
- Decision arquitectonica clave registrada en ADR: single writer en SQLite via Backend Local.
- Reglas tecnicas obligatorias de implementacion y calidad estan en TECH-RULES.md.
- Este PRD describe V1 local-first con foco en robustez operativa y trazabilidad basica de caja.
