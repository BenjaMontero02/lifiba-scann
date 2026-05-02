# Photo Booth Printing

Este contexto cubre la selección e impresión de fotos de jugadores en un puesto local de Windows operado por una persona.
Su objetivo es identificar al jugador correcto y registrar impresiones de forma trazable.

## Language

**Jugador**:
La persona presente en el puesto en el momento de venta, sin identidad persistida en base de datos.
_Avoid_: Usuario registrado, cliente persistido

**Operador**:
La persona que usa la aplicación y confirma decisiones.
_Avoid_: Usuario, admin

**Acceso Abierto**:
Modalidad en la que la app inicia sin login ni PIN y queda disponible para operación directa.
_Avoid_: Autenticación local, control de acceso por credenciales

**Coincidencia Sugerida**:
Un candidato de identidad propuesto por el sistema de reconocimiento facial.
_Avoid_: Match final, identificación automática

**Confirmación de Identidad**:
La decisión explícita del **Operador** que valida una **Coincidencia Sugerida**.
_Avoid_: Auto-aprobación

**Previsualización de Jugador**:
La vista en segunda pantalla que muestra fotos del **Jugador** para que elija qué imprimir.
_Avoid_: Monitor espejo, galería genérica

**Recuperación de Ventana Secundaria**:
La política aplicada cuando se cierra o reinicia la segunda pantalla durante una sesión activa.
_Avoid_: Rehidratación automática implícita

**Recálculo Limpio**:
La repetición completa de búsqueda facial sin reutilizar candidatos previos en memoria.
_Avoid_: Cache transitoria de candidatos

**Selección de Impresión**:
El conjunto de fotos elegidas para imprimir por el **Jugador**.
_Avoid_: Pedido, carrito

**Cantidad por Foto**:
El número de copias definido para cada foto dentro de una selección.
_Avoid_: Duplicación manual de ítems, copia fija en 1

**Máximo de Copias por Foto**:
El límite configurable de copias permitidas por ítem para evitar cargas accidentales.
_Avoid_: Cantidad ilimitada, error tipográfico sin control

**Máximo de Copias Inicial**:
El valor por defecto de `20` copias por foto al iniciar el sistema.
_Avoid_: Valor implícito no documentado

**Selección Interactiva**:
La capacidad del **Jugador** de marcar y desmarcar fotos candidatas antes de imprimir.
_Avoid_: Selección fija automática

**Reinicio de Sesión**:
La limpieza completa de selección y contexto al cerrar una impresión para comenzar un nuevo jugador.
_Avoid_: Estado residual, reimpresión implícita

**Orden de Impresión**:
El registro creado al confirmar la acción de imprimir, con cantidad, precio unitario y total.
_Avoid_: Job técnico, ticket de pago

**Confirmación de Pago**:
La acción manual del **Operador** que marca una **Orden de Impresión** como pagada.
_Avoid_: Pago automático, cobro implícito

**Pago Completo**:
La única modalidad válida de cobro en V1: la orden pasa íntegramente de no pagada a pagada.
_Avoid_: Pago parcial, saldo pendiente

**Método de Pago**:
La forma de cobro permitida para una orden pagada: `efectivo` o `transferencia`.
_Avoid_: Texto libre, otros métodos no operados

**Precio por Foto Vigente**:
El valor configurable activo al momento de crear una orden.
_Avoid_: Valor hardcodeado, precio retroactivo

**Snapshot de Precio**:
La copia del precio unitario guardada dentro de cada orden al momento de confirmarla.
_Avoid_: Lectura dinámica del precio actual

**Ajuste Manual**:
La corrección explícita hecha por el **Operador** cuando lo impreso difiere de la orden original.
_Avoid_: Recalculo automático, ajuste invisible

**Sobrescritura de Total**:
La edición directa del total final de la orden durante un ajuste manual.
_Avoid_: Total original + delta separado

**Orden Anulada**:
Una orden invalidada por operación antes de su cierre contable, sin requerir motivo.
_Avoid_: Borrado físico, corrección implícita

**Pendiente de Impresión**:
Estado de orden creada que aún no pudo enviarse o completarse en impresora.
_Avoid_: Venta perdida, descarte silencioso

**Bandeja de Pendientes**:
La vista inicial de recuperación que lista órdenes pendientes para reintentar o anular.
_Avoid_: Recuperación implícita invisible

**Resumen de Pendiente**:
El bloque mínimo de datos visibles por orden en bandeja: `ID`, `fecha/hora`, `cantidad total de copias`, `total`, `estado`.
_Avoid_: Fila opaca sin contexto operativo

**Estado Simple de Orden**:
La representación operativa reducida del estado: `pendiente`, `anulada`, `pagada`.
_Avoid_: Estados técnicos expuestos en bandeja principal

**Miniaturas Bajo Demanda**:
La visualización opcional de fotos de una orden pendiente al abrir un sidebar desde un botón.
_Avoid_: Carga automática de miniaturas en la grilla principal

**Sidebar de Solo Vista**:
El panel lateral de miniaturas sin acciones de negocio (sin reintentar/anular).
_Avoid_: Acciones operativas incrustadas

**Prioridad Reciente**:
El criterio de orden que muestra primero las órdenes pendientes más nuevas.
_Avoid_: FIFO por antigüedad

**Reintento de Envío**:
La acción de volver a despachar a impresora una orden pendiente.
_Avoid_: Doble creación de orden

**Confirmación de Impresión**:
La validación de que la orden quedó habilitada para cobro.
_Avoid_: Suposición implícita de éxito

**Confirmación Automática de Cola**:
La confirmación principal cuando el servicio de impresión informa aceptación del job por la cola Epson.
_Avoid_: Verificación visual obligatoria

**Confirmación Manual de Impresión**:
La confirmación alternativa hecha por el operador cuando falla o no es confiable la señal automática.
_Avoid_: Bloqueo total por falla técnica

**Backend Local**:
El único componente autorizado para crear y actualizar registros de impresión y pago.
_Avoid_: Escritura directa desde UI, escritura directa desde servicios auxiliares

**Protección de Doble Impresión**:
La regla que bloquea confirmaciones repetidas de imprimir dentro de una ventana corta.
_Avoid_: Reintento ciego, doble cobro accidental

**Carpeta Origen**:
La ruta local donde se depositan fotos nuevas para ser indexadas.
_Avoid_: Bucket, galería maestra

**Cambio de Carpeta Origen**:
La actualización de la ruta raíz de fotos definida por el operador.
_Avoid_: Edición transparente sin impacto

**Confirmación Reforzada**:
El modal de confirmación obligatoria para cambios críticos de configuración.
_Avoid_: Guardado en un clic, cambio accidental

**Reporte Diario**:
El resumen por fecha con cantidad de fotos, montos por método de pago y órdenes anuladas.
_Avoid_: Listado crudo sin agregados

**Día Operativo Local**:
La ventana de cierre diario de 00:00 a 23:59 en zona `America/Argentina/Buenos_Aires`.
_Avoid_: Corte UTC, turno variable

**Timestamp Local Persistido**:
La fecha/hora guardada en base de datos directamente en horario local de Buenos Aires.
_Avoid_: UTC con conversión, zona implícita no documentada

**Reindexación Completa**:
La reconstrucción total del índice facial desde cero para una carpeta origen activa.
_Avoid_: Merge de índices heterogéneos

**Bloqueo por Reindexación**:
La pausa temporal del flujo de búsqueda mientras corre una reindexación manual.
_Avoid_: Lectura concurrente del índice en reconstrucción

**Reindexación Atómica**:
La regla que aplica un índice nuevo solo si la reindexación termina completa y exitosa.
_Avoid_: Índice parcial activo

**Guardia de Cierre en Reindexación**:
La protección que bloquea cierre de app o exige confirmación fuerte para abortar una reindexación activa.
_Avoid_: Cierre accidental sin control

**Post-Aborto de Reindexación**:
La salida obligatoria tras abortar, que confirma índice anterior activo y ofrece reintento visible.
_Avoid_: Cierre silencioso sin estado claro

**Índice Facial**:
La colección de embeddings de rostros construida desde la **Carpeta Origen** para búsqueda por similitud.
_Avoid_: Base de jugadores, padrón de usuarios

**Reindexación Manual**:
La acción explícita del **Operador** que dispara el escaneo e indexación de fotos nuevas.
_Avoid_: Sync automático, daemon

**Acceso de Configuración**:
La sección de la app reservada para cambios operativos sensibles.
_Avoid_: Acciones críticas en pantalla de atención

**Configuración Abierta**:
La política de acceso sin PIN para ingresar a la pantalla de configuración.
_Avoid_: Bloqueo por credenciales

**Sesión de Configuración Persistente**:
La permanencia en pantalla de configuración hasta salida explícita del operador.
_Avoid_: Auto-retorno por inactividad

**Wizard de Fuente e Índice**:
El flujo único que encadena cambio de carpeta origen, confirmación y reindexación.
_Avoid_: Pasos sueltos sin secuencia

**Indexación Forzada**:
La inclusión de una foto en el índice aun con calidad facial baja o detección dudosa.
_Avoid_: Curación previa, descarte de baja calidad

**Resultado Candidato**:
Una foto retornada por búsqueda facial que supera el umbral mínimo de similitud.
_Avoid_: Top sin filtro, sugerencia débil

**Tope de Candidatos**:
El máximo de resultados permitidos por búsqueda tras aplicar umbral.
_Avoid_: Lista infinita, volumen sin control

**Captura en Ráfaga**:
La toma de 3-5 frames del rostro para elegir el mejor embedding antes de buscar.
_Avoid_: Captura única ciega

**Reintento de Escaneo**:
La repetición inmediata de la captura facial cuando no aparecen candidatos por umbral.
_Avoid_: Salto directo a búsqueda manual

**Fallback Manual**:
El camino secundario para localizar fotos por criterios no faciales tras fallar el flujo principal.
_Avoid_: Flujo primario, reemplazo permanente del reconocimiento

**Modo Degradado Facial**:
El estado operativo en que se desactiva búsqueda por rostro y se continúa solo con **Fallback Manual**.
_Avoid_: Parada total de atención

**Notificación Puntual**:
El aviso no persistente mostrado una vez cuando ocurre un cambio de estado operativo.
_Avoid_: Banner fijo permanente

**Timeout de Servicio Facial**:
El tiempo máximo de espera por respuesta del servicio facial local, fijado en `20s`.
_Avoid_: Espera indefinida, timeout implícito

**Falla de Cámara**:
La pérdida de señal de DroidCam/Camo durante la captura facial.
_Avoid_: Reintento automático obligatorio

**Reintento Manual de Cámara**:
La acción explícita del operador para volver del fallback manual al flujo facial.
_Avoid_: Reconexión automática silenciosa

**Retorno Directo a Escaneo**:
La reanudación inmediata del flujo facial tras reintento manual de cámara.
_Avoid_: Pantalla previa de verificación

**Limpieza de Estado Manual**:
La eliminación de filtros y contexto del fallback manual al volver al flujo facial.
_Avoid_: Estado híbrido entre modos

**Filtro Temporal**:
El criterio de búsqueda manual por rango de fecha y hora de captura/archivo.
_Avoid_: Navegación libre por carpetas

**Confianza de Coincidencia**:
La señal visible (`alta`, `media`, `baja`) que califica la robustez del resultado para decisión humana.
_Avoid_: Probabilidad exacta, decisión automática

**Foto Multirrostro**:
Una foto que contiene dos o más caras detectables.
_Avoid_: Foto inválida, ruido

## Relationships

- Una **Coincidencia Sugerida** puede convertirse en **Confirmación de Identidad** solo por acción del **Operador**
- El puesto opera en **Acceso Abierto** sin autenticación previa
- El **Acceso de Configuración** funciona con **Configuración Abierta** (sin PIN)
- El **Acceso de Configuración** usa **Sesión de Configuración Persistente** (sin auto-salida)
- Una **Confirmación de Identidad** habilita una **Previsualización de Jugador**
- Una **Previsualización de Jugador** permite **Selección Interactiva** para construir la **Selección de Impresión**
- Si falla la segunda pantalla, la **Recuperación de Ventana Secundaria** reinicia selección y exige nuevo escaneo
- Tras reinicio de segunda pantalla, el nuevo escaneo usa **Recálculo Limpio**
- Una **Selección de Impresión** pertenece a exactamente un **Jugador**
- Una **Selección de Impresión** incluye **Cantidad por Foto** por cada ítem elegido
- La **Cantidad por Foto** respeta un **Máximo de Copias por Foto** configurable
- El sistema inicia con **Máximo de Copias Inicial** en `20`
- Una **Selección de Impresión** puede convertirse en una **Orden de Impresión** al confirmar imprimir
- Tras confirmar impresión, el flujo aplica **Reinicio de Sesión**
- Solo el **Backend Local** puede crear o modificar una **Orden de Impresión**
- La creación de **Orden de Impresión** aplica **Protección de Doble Impresión**
- La **Carpeta Origen** alimenta el **Índice Facial** mediante indexación incremental
- Un **Cambio de Carpeta Origen** invalida el índice previo y exige **Reindexación Completa**
- El **Cambio de Carpeta Origen** y el **Precio por Foto Vigente** requieren **Confirmación Reforzada**
- La actualización del **Índice Facial** ocurre solo por **Reindexación Manual**
- La **Reindexación Manual** se inicia solo desde **Acceso de Configuración**
- En **Acceso de Configuración**, cambio de carpeta y reindexación se ejecutan en **Wizard de Fuente e Índice**
- El **Wizard de Fuente e Índice** siempre finaliza con **Reindexación Completa** obligatoria
- Durante **Reindexación Manual** se aplica **Bloqueo por Reindexación** en búsquedas
- La **Reindexación Manual** respeta **Reindexación Atómica**: si falla, queda el índice anterior
- Durante reindexación activa se aplica **Guardia de Cierre en Reindexación**
- Si se aborta reindexación, se ejecuta **Post-Aborto de Reindexación**
- La **Reindexación Manual** aplica **Indexación Forzada** sobre fotos de baja calidad en lugar de descartarlas
- El **Índice Facial** produce **Coincidencias Sugeridas** para el **Jugador** presente
- La búsqueda facial del **Jugador** usa **Captura en Ráfaga** y selecciona el mejor frame
- Un **Resultado Candidato** existe solo si supera el umbral de similitud definido
- Los **Resultados Candidatos** se limitan por **Tope de Candidatos** configurable
- Si no hay candidatos, el flujo exige **Reintento de Escaneo** antes de habilitar **Fallback Manual**
- El **Fallback Manual** usa **Filtro Temporal** con miniaturas como mecanismo de selección
- Si el servicio facial falla, el sistema entra en **Modo Degradado Facial** y opera con **Fallback Manual**
- El ingreso a **Modo Degradado Facial** informa con **Notificación Puntual** (sin banner persistente)
- Si se supera **Timeout de Servicio Facial** (`20s`), se deriva a **Fallback Manual**
- En V1 no hay reintento automático del servicio facial tras timeout
- Si ocurre **Falla de Cámara**, se deriva directo a **Fallback Manual**
- Tras **Falla de Cámara**, el operador puede usar **Reintento Manual de Cámara**
- El **Reintento Manual de Cámara** aplica **Retorno Directo a Escaneo**
- El retorno desde fallback al flujo facial aplica **Limpieza de Estado Manual**
- La **Previsualización de Jugador** se construye con **Resultados Candidatos** y no con top-N sin umbral
- Una **Foto Multirrostro** entra como **Resultado Candidato** si al menos una cara supera el umbral con el **Jugador**
- Cada **Resultado Candidato** expone **Confianza de Coincidencia** para apoyar la decisión del **Operador**
- Una **Orden de Impresión** nace en estado no pagado y cambia solo con **Confirmación de Pago**
- Si la impresora no está disponible, la orden se conserva como **Pendiente de Impresión**
- Una orden **Pendiente de Impresión** permite **Reintento de Envío** sin recrear orden
- La **Confirmación de Impresión** se logra por **Confirmación Automática de Cola** o **Confirmación Manual de Impresión**
- En V1 no se audita qué canal de confirmación de impresión se usó
- Una orden **Pendiente de Impresión** no puede recibir **Confirmación de Pago**
- Una orden **Pendiente de Impresión** no pagada puede pasar a **Orden Anulada**
- La anulación de pendientes exige confirmación modal explícita
- Al reiniciar la app, las pendientes se presentan en **Bandeja de Pendientes**
- La **Bandeja de Pendientes** usa **Prioridad Reciente** (más nuevas primero)
- La **Bandeja de Pendientes** usa **Resumen de Pendiente** como vista base
- La columna estado de bandeja usa **Estado Simple de Orden**
- La **Bandeja de Pendientes** muestra resumen por defecto y usa **Miniaturas Bajo Demanda** en sidebar
- El sidebar de miniaturas opera como **Sidebar de Solo Vista**
- La existencia de pendientes no bloquea nuevas búsquedas ni nuevas órdenes
- Una **Confirmación de Pago** exige registrar **Método de Pago**
- La **Confirmación de Pago** en V1 siempre implica **Pago Completo**
- Una **Orden de Impresión** puede pasar a **Orden Anulada** sin motivo obligatorio
- Una **Orden Anulada** no puede recibir **Confirmación de Pago**
- Una orden pagada no admite **Ajuste Manual**
- El total de la orden se calcula con **Snapshot de Precio**, tomado del **Precio por Foto Vigente**
- Cambios de **Precio por Foto Vigente** aplican solo a órdenes nuevas
- El total de una **Orden de Impresión** se congela al confirmar imprimir
- Cualquier diferencia entre orden e impresión real se resuelve con **Ajuste Manual**
- En V1, **Ajuste Manual** aplica **Sobrescritura de Total**
- En V1 no se muestra alerta de precio antiguo al pagar órdenes históricas
- En V1 no se persiste auditoría de búsquedas faciales que no terminan en orden
- El **Reporte Diario** consolida órdenes por fecha, método de pago y anulaciones
- El **Reporte Diario** usa **Día Operativo Local** en `America/Argentina/Buenos_Aires`
- En V1 el **Reporte Diario** es solo visual en app y no tiene exportación
- Los eventos de negocio se persisten con **Timestamp Local Persistido**

## Example dialogue

> **Dev:** "Si aparecen varias caras parecidas, ¿la app elige sola al **Jugador**?"
> **Domain expert:** "No. La app solo da **Coincidencias Sugeridas** y el **Operador** hace la **Confirmación de Identidad**."
> **Dev:** "¿Cuándo se usa la segunda pantalla?"
> **Domain expert:** "Después de confirmar identidad, mostramos la **Previsualización de Jugador** para definir la **Selección de Impresión**."
> **Dev:** "¿El **Jugador** queda registrado para la próxima vez?"
> **Domain expert:** "No. Solo indexamos fotos de la **Carpeta Origen** en el **Índice Facial** y operamos por coincidencia en el momento."
> **Dev:** "¿La indexación corre sola cada cierto tiempo?"
> **Domain expert:** "No. Solo corre cuando el operador ejecuta **Reindexación Manual**."
> **Dev:** "¿Qué hacemos con fotos donde el rostro sale mal o dudoso?"
> **Domain expert:** "Igual se incorporan por **Indexación Forzada**."
> **Dev:** "¿Mostramos las más parecidas aunque sean flojas?"
> **Domain expert:** "No. Solo mostramos **Resultados Candidatos** por encima de umbral."
> **Dev:** "¿Cómo prevenimos errores al mostrar resultados dudosos?"
> **Domain expert:** "Cada resultado debe mostrar **Confianza de Coincidencia** (`alta/media/baja`)."
> **Dev:** "¿Qué pasa con fotos grupales?"
> **Domain expert:** "Se incluyen igual: si una cara matchea por umbral, la foto entra."
> **Dev:** "¿Cuándo registramos el total de venta?"
> **Domain expert:** "Al confirmar imprimir se crea la **Orden de Impresión**; luego el operador marca **Confirmación de Pago**."
> **Dev:** "¿Y si la impresora imprime menos de lo pedido?"
> **Domain expert:** "No recalculamos solo; hacemos **Ajuste Manual** si hace falta."
> **Dev:** "¿Ese ajuste guarda delta separado?"
> **Domain expert:** "No. En V1 usamos **Sobrescritura de Total** directa."
> **Dev:** "¿La UI o los servicios Python pueden escribir en la base?"
> **Domain expert:** "No. El único escritor de registros es el **Backend Local**."
> **Dev:** "¿Y si el operador toca dos veces imprimir?"
> **Domain expert:** "Se bloquea con **Protección de Doble Impresión** y confirmación extra."
> **Dev:** "¿Cómo registramos el cobro?"
> **Domain expert:** "Al confirmar pago se informa **Método de Pago**: `efectivo` o `transferencia`."
> **Dev:** "¿La app pide login o PIN al abrir?"
> **Domain expert:** "No. El puesto funciona en **Acceso Abierto**."
> **Dev:** "¿Configuración lleva PIN aparte?"
> **Domain expert:** "No. Usamos **Configuración Abierta** con confirmaciones reforzadas."
> **Dev:** "¿La configuración vuelve sola al flujo principal por inactividad?"
> **Domain expert:** "No. Queda abierta hasta salida manual."
> **Dev:** "¿Si cambia el precio mañana, cómo cuidamos el historial?"
> **Domain expert:** "Cada orden guarda **Snapshot de Precio** desde el **Precio por Foto Vigente**."
> **Dev:** "¿El cambio de precio toca órdenes no pagadas ya creadas?"
> **Domain expert:** "No. Solo impacta órdenes nuevas."
> **Dev:** "¿Avisamos cuando una orden vieja tiene precio anterior?"
> **Domain expert:** "No. Se cobra snapshot sin alerta extra."
> **Dev:** "¿Manejamos pagos parciales?"
> **Domain expert:** "No. En V1 solo existe **Pago Completo**."
> **Dev:** "¿Se puede ajustar una orden ya pagada?"
> **Domain expert:** "No. Una vez pagada, queda cerrada para ajustes."
> **Dev:** "¿Podemos cancelar una orden creada por error?"
> **Domain expert:** "Sí, puede quedar como **Orden Anulada** y no exige motivo."
> **Dev:** "¿Una orden anulada se puede cobrar igual?"
> **Domain expert:** "No. **Orden Anulada** bloquea pago."
> **Dev:** "Si la Epson falla al imprimir, ¿se pierde la orden?"
> **Domain expert:** "No. Queda **Pendiente de Impresión** y se usa **Reintento de Envío**."
> **Dev:** "¿Podemos cobrar una orden pendiente de impresión?"
> **Domain expert:** "No. Primero debe imprimirse correctamente y luego cobrarse."
> **Dev:** "¿Cómo validamos impresión exitosa?"
> **Domain expert:** "Primero por **Confirmación Automática de Cola**; si falla, habilitamos **Confirmación Manual de Impresión**."
> **Dev:** "¿Registramos si fue automática o manual?"
> **Domain expert:** "No, en V1 no diferenciamos ese canal en auditoría."
> **Dev:** "¿Exportamos el reporte diario?"
> **Domain expert:** "No, en V1 se consulta solo en pantalla."
> **Dev:** "Si la app se cierra, ¿qué pasa con órdenes pendientes?"
> **Domain expert:** "Al volver, se abre una **Bandeja de Pendientes** para reintentar o anular."
> **Dev:** "¿Una pendiente no pagada puede anularse?"
> **Domain expert:** "Sí, se puede anular desde la bandeja de pendientes."
> **Dev:** "¿Esa anulación pide confirmación?"
> **Domain expert:** "Sí, con modal de confirmación explícita."
> **Dev:** "¿Cómo ordenamos esa bandeja?"
> **Domain expert:** "Con **Prioridad Reciente**, mostrando primero lo más nuevo."
> **Dev:** "¿En la bandeja mostramos miniaturas siempre?"
> **Domain expert:** "No. Solo resumen; las miniaturas se abren bajo demanda en sidebar."
> **Dev:** "¿Ese sidebar permite reintentar o anular?"
> **Domain expert:** "No. Es **Sidebar de Solo Vista**."
> **Dev:** "¿Qué columnas mínimas lleva la fila de pendiente?"
> **Domain expert:** "Usamos **Resumen de Pendiente**: ID, fecha/hora, copias totales, total y estado."
> **Dev:** "¿Ese estado incluye detalles técnicos?"
> **Domain expert:** "No. En bandeja usamos **Estado Simple de Orden**."
> **Dev:** "¿Bloqueamos nuevas búsquedas si hay pendientes?"
> **Domain expert:** "No. La operación continúa y los pendientes se gestionan en paralelo."
> **Dev:** "En la segunda pantalla, ¿el jugador puede sacar o agregar fotos?"
> **Domain expert:** "Sí, usamos **Selección Interactiva** antes de imprimir."
> **Dev:** "Si se cierra la ventana secundaria, ¿recuperamos la selección?"
> **Domain expert:** "No. Se reinicia y se vuelve a escanear."
> **Dev:** "¿Reusamos candidatos recientes para acelerar?"
> **Domain expert:** "No. Rehacemos búsqueda con **Recálculo Limpio**."
> **Dev:** "¿Guardamos la selección para reimpresión rápida?"
> **Domain expert:** "No. Cerramos con **Reinicio de Sesión** para evitar mezcla de jugadores."
> **Dev:** "¿Cada foto va solo una vez o puede tener copias?"
> **Domain expert:** "Puede tener **Cantidad por Foto** (copias por ítem)."
> **Dev:** "¿Ponemos un tope de copias por foto?"
> **Domain expert:** "Sí, aplicamos **Máximo de Copias por Foto** configurable."
> **Dev:** "¿Qué valor inicial usamos para ese tope?"
> **Domain expert:** "Usamos **Máximo de Copias Inicial** en `20`."
> **Dev:** "¿Mostramos todas las coincidencias por encima de umbral?"
> **Domain expert:** "No, aplicamos **Tope de Candidatos** configurable."
> **Dev:** "¿Escaneamos una sola foto del jugador o varias?"
> **Domain expert:** "Usamos **Captura en Ráfaga** y nos quedamos con la mejor."
> **Dev:** "Si no aparece ningún resultado, ¿qué hacemos?"
> **Domain expert:** "Primero **Reintento de Escaneo**; luego recién **Fallback Manual**."
> **Dev:** "¿Guardamos log de todas las búsquedas faciales aunque no impriman?"
> **Domain expert:** "No. En V1 solo registramos órdenes y su ciclo de cobro."
> **Dev:** "¿Cómo funciona la búsqueda manual?"
> **Domain expert:** "Con **Filtro Temporal** por fecha/hora y vista de miniaturas."
> **Dev:** "Si se cae el reconocimiento facial, ¿frenamos la atención?"
> **Domain expert:** "No. Seguimos en **Modo Degradado Facial** con **Fallback Manual**."
> **Dev:** "¿Mostramos aviso persistente en ese modo?"
> **Domain expert:** "No. Solo **Notificación Puntual**."
> **Dev:** "¿Qué timeout usamos entre NestJS y Python?"
> **Domain expert:** "Usamos **Timeout de Servicio Facial** de `20s` y luego fallback manual."
> **Dev:** "¿Reintentamos automáticamente cuando vence ese timeout?"
> **Domain expert:** "No. Pasamos directo a fallback manual."
> **Dev:** "¿Si se desconecta DroidCam/Camo durante escaneo?"
> **Domain expert:** "Pasamos directo a fallback manual sin reconexión automática."
> **Dev:** "¿Podemos volver al flujo facial sin reiniciar la app?"
> **Domain expert:** "Sí, con **Reintento Manual de Cámara**."
> **Dev:** "¿Al reintentar cámara volvemos directo o con pantalla de verificación?"
> **Domain expert:** "Volvemos con **Retorno Directo a Escaneo**."
> **Dev:** "¿Al volver del fallback manual conservamos filtros o limpiamos?"
> **Domain expert:** "Aplicamos **Limpieza de Estado Manual**."
> **Dev:** "Si cambiamos la carpeta origen, ¿mezclamos con el índice viejo?"
> **Domain expert:** "No. Se descarta el índice anterior y hacemos **Reindexación Completa**."
> **Dev:** "¿Se puede seguir buscando mientras reindexa?"
> **Domain expert:** "No. Aplicamos **Bloqueo por Reindexación** hasta terminar."
> **Dev:** "¿Si falla la reindexación dejamos índice parcial?"
> **Domain expert:** "No. Aplicamos **Reindexación Atómica** y se conserva el índice previo."
> **Dev:** "¿Dónde se dispara la reindexación manual?"
> **Domain expert:** "Solo desde **Acceso de Configuración**."
> **Dev:** "¿Cambio de carpeta y reindexación van separados?"
> **Domain expert:** "No. Van en **Wizard de Fuente e Índice** para evitar olvidos."
> **Dev:** "¿Podemos guardar ruta y reindexar después?"
> **Domain expert:** "No. El wizard siempre termina reindexando."
> **Dev:** "¿Se puede cerrar la app mientras reindexa?"
> **Domain expert:** "No libremente: hay **Guardia de Cierre en Reindexación**."
> **Dev:** "Si igual abortamos, ¿qué mostramos después?"
> **Domain expert:** "Un **Post-Aborto de Reindexación** con índice anterior activo y botón de reintento."
> **Dev:** "Sin login, ¿cómo evitamos cambios accidentales de configuración?"
> **Domain expert:** "Con **Confirmación Reforzada** (modal) para carpeta origen y precio."
> **Dev:** "¿Qué vemos para cierre de caja?"
> **Domain expert:** "Un **Reporte Diario** con fotos, total, desglose por pago y anuladas."
> **Dev:** "¿Cómo definimos el día del reporte?"
> **Domain expert:** "Por **Día Operativo Local** (00:00-23:59) de Buenos Aires."
> **Dev:** "¿Guardamos UTC y convertimos o persistimos local?"
> **Domain expert:** "Persistimos **Timestamp Local Persistido**."

## Flagged ambiguities

- "identificar" se usaba como automático y manual; resolución: la app sugiere y el cierre siempre es **Confirmación de Identidad** por **Operador**.
- "persona" y "jugador" se usaban como sinónimos; resolución: usar **Jugador** para la persona presente en el flujo operativo.
- "identidad" se interpretaba como registro persistente; resolución: no hay entidad de identidad persistida, solo búsqueda contra **Índice Facial**.
- "resultados" podía significar top-N crudo o filtrado; resolución: solo **Resultados Candidatos** por umbral.
- "match por foto" era ambiguo en grupales; resolución: una sola cara por encima de umbral alcanza para incluir la foto.
- "impreso" y "pagado" podían confundirse; resolución: son estados distintos y el pago es confirmación manual.
- "total de venta" podía mutar por estado técnico de impresora; resolución: se congela en la orden y se corrige solo con **Ajuste Manual**.
- "indexación" podía interpretarse como automática; resolución: solo **Reindexación Manual**.
- "foto mala" podía entenderse como descarte; resolución: se incorpora por **Indexación Forzada**.
- "score facial" podía leerse como valor técnico bruto; resolución: exponerlo al operador como **Confianza de Coincidencia** en tres niveles.
- "quién escribe en base" era ambiguo; resolución: solo el **Backend Local** escribe registros de negocio.
- "reintentar imprimir" podía generar duplicados; resolución: aplicar **Protección de Doble Impresión**.
- "pago" podía quedar incompleto; resolución: toda **Confirmación de Pago** requiere **Método de Pago** (`efectivo` o `transferencia`).
- "seguridad de acceso" era ambigua; resolución: operación en **Acceso Abierto** (sin login).
- "protección de configuración" podía asumir PIN separado; resolución: **Configuración Abierta** sin PIN.
- "pantalla de configuración" podía auto-cerrar por inactividad; resolución: **Sesión de Configuración Persistente**.
- "precio por foto" podía interpretarse como valor global mutable; resolución: cada orden persiste su **Snapshot de Precio**.
- "cambio de precio" podía impactar órdenes abiertas; resolución: aplica solo a órdenes nuevas.
- "pago de orden histórica" podía incluir alerta por precio previo; resolución: en V1 no se muestra alerta.
- "estado de pago" podía incluir saldos; resolución: en V1 solo existe **Pago Completo**.
- "cancelar orden" podía implicar borrado; resolución: se conserva como **Orden Anulada**.
- "anulada pero pagada" era una combinación posible en teoría; resolución: estado inválido en el dominio.
- "ajuste manual" podía llevar desglose de delta; resolución: en V1 usa **Sobrescritura de Total**.
- "ajuste sobre orden pagada" podía quedar permitido; resolución: una orden pagada no se ajusta.
- "falla de impresora" podía implicar perder venta; resolución: usar estado **Pendiente de Impresión** con **Reintento de Envío**.
- "cobro anticipado" podía desalinearse con impresión; resolución: una orden pendiente no se puede pagar.
- "pendiente de impresión" podía forzar solo reintento; resolución: también puede anularse si no está pagada.
- "anulación de pendiente" podía ser de un clic; resolución: requiere confirmación modal.
- "impresión exitosa" podía depender de una sola señal; resolución: canal automático principal con respaldo manual.
- "origen de confirmación de impresión" podía requerir trazabilidad fina; resolución: en V1 no se registra diferencia.
- "reinicio tras cierre inesperado" podía perder estado; resolución: recuperar mediante **Bandeja de Pendientes**.
- "orden de atención de pendientes" podía ser FIFO; resolución: usar **Prioridad Reciente**.
- "bandeja de pendientes" podía cargar miniaturas siempre; resolución: usar **Miniaturas Bajo Demanda** en sidebar.
- "sidebar de miniaturas" podía incluir acciones; resolución: usar **Sidebar de Solo Vista**.
- "fila de pendiente" podía quedar sin datos suficientes; resolución: aplicar **Resumen de Pendiente** mínimo.
- "estado en bandeja" podía exponer niveles técnicos; resolución: usar **Estado Simple de Orden**.
- "pendientes" podían bloquear atención; resolución: no bloquean nuevas búsquedas/órdenes.
- "previsualización" podía asumirse pasiva; resolución: incluye **Selección Interactiva** foto por foto.
- "cierre de ventana secundaria" podía sugerir recuperación automática; resolución: reiniciar selección y reescanear.
- "reescaneo tras reinicio" podía reusar resultados viejos; resolución: usar **Recálculo Limpio**.
- "post-impresión" podía dejar estado activo; resolución: aplicar **Reinicio de Sesión**.
- "selección" podía asumir 1 copia fija; resolución: soportar **Cantidad por Foto**.
- "copias por foto" podía ser ilimitado; resolución: imponer **Máximo de Copias por Foto** configurable.
- "tope configurable" podía carecer de default; resolución: **Máximo de Copias Inicial** = `20`.
- "resultados por umbral" podía crecer sin límite; resolución: aplicar **Tope de Candidatos**.
- "escaneo facial" podía ser toma única; resolución: usar **Captura en Ráfaga** (3-5 frames).
- "sin resultados" podía saltar directamente a manual; resolución: primero **Reintento de Escaneo**.
- "trazabilidad" podía incluir toda búsqueda facial; resolución: en V1 se guarda solo ciclo de impresión/pago.
- "fallback manual" podía implicar navegar carpetas; resolución: usar **Filtro Temporal** + miniaturas.
- "falla de reconocimiento" podía implicar detener operación; resolución: usar **Modo Degradado Facial**.
- "aviso de modo degradado" podía asumirse persistente; resolución: usar **Notificación Puntual**.
- "timeout de integración local" podía quedar indefinido; resolución: **Timeout de Servicio Facial** = `20s`.
- "timeout" podía sugerir reintentos silenciosos; resolución: en V1 no hay reintento automático.
- "desconexión de cámara" podía sugerir reconexión automática; resolución: pasar directo a fallback manual.
- "retorno desde fallback por cámara" podía exigir reinicio de app; resolución: habilitar **Reintento Manual de Cámara**.
- "reintento manual de cámara" podía incluir pre-chequeo; resolución: usar **Retorno Directo a Escaneo**.
- "vuelta desde fallback manual" podía conservar filtros viejos; resolución: aplicar **Limpieza de Estado Manual**.
- "cambio de carpeta" podía sugerir merge de fuentes; resolución: reset de índice y **Reindexación Completa**.
- "reindexación en paralelo" podía mezclar estados; resolución: usar **Bloqueo por Reindexación**.
- "falla de reindexación" podía dejar estado mixto; resolución: aplicar **Reindexación Atómica**.
- "disparo de reindexación" podía quedar en pantalla operativa; resolución: solo en **Acceso de Configuración**.
- "cambio de fuente" y "reindexación" podían quedar desacoplados; resolución: usar **Wizard de Fuente e Índice**.
- "wizard de fuente" podía permitir postergar reindexación; resolución: reindexación obligatoria al finalizar.
- "cierre durante reindexación" podía abortar por accidente; resolución: aplicar **Guardia de Cierre en Reindexación**.
- "aborto de reindexación" podía finalizar sin feedback; resolución: aplicar **Post-Aborto de Reindexación**.
- "configuración crítica" podía cambiarse por error; resolución: exigir **Confirmación Reforzada**.
- "historial de órdenes" podía no alcanzar para caja; resolución: generar **Reporte Diario** agregado.
- "día de reporte" podía ser UTC o turno; resolución: **Día Operativo Local** en Buenos Aires.
- "reporte diario" podía implicar exportación; resolución: en V1 solo vista en app.
- "timestamp en DB" podía asumirse UTC; resolución: usar **Timestamp Local Persistido**.
