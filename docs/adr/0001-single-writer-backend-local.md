# Single writer en SQLite a través de Backend Local

La aplicación desktop correrá íntegramente en local, pero los registros de negocio (órdenes, pago y ajustes) se persistirán solo a través del Backend Local. Se descarta acceso directo a SQLite desde Electron o servicios Python para evitar contención, inconsistencias transaccionales y duplicación de reglas de negocio.
