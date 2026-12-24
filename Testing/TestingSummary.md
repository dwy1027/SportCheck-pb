# Testing Summary - SportCheck

## Tipos de pruebas realizadas

Para la validación de SportCheck se han preparado dos tipos de pruebas:

1. Pruebas funcionales manuales
   Se documentan los principales casos de uso de la aplicación desde el punto de vista del jugador y del entrenador. Estas pruebas verifican que las funcionalidades principales puedan utilizarse correctamente desde la interfaz web.

2. Pruebas de API en backend
   Se han añadido pruebas en la carpeta `backend/tests`, siguiendo la misma estructura de los tests existentes del proyecto. Estas pruebas validan endpoints concretos del backend mediante peticiones POST.

---

## Funcionalidades cubiertas

Las pruebas funcionales cubren las siguientes partes de la aplicación:

### Funcionalidades del jugador

* Registro de usuario
* Inicio de sesión
* Registro de wellness diario
* Reporte de dolor muscular mediante el mapa muscular
* Visualización de recomendaciones asociadas a zonas musculares
* Registro de entrenamiento individual
* Consulta del historial del jugador
* Visualización de gráficos de evolución, sesiones y molestias reportadas

### Funcionalidades del entrenador

* Creación de equipo
* Edición de equipo
* Añadir jugador por correo electrónico
* Consulta del detalle del jugador
* Visualización del estado del jugador
* Creación de sesión colectiva
* Consulta del historial de sesiones del equipo
* Edición de sesión colectiva
* Eliminación de sesión colectiva
* Consulta del centro de alertas desde el menú lateral
* Consulta de notificaciones mediante la campanita superior

---

## Nuevos tests de backend añadidos

Se han añadido los siguientes ficheros de prueba:

* `backend/tests/SavePainReportTest.php`
* `backend/tests/UpdatePlayerStatusTest.php`

Estos tests siguen el formato de los tests existentes, como `RegisterTest.php`, `LoginTest.php` y `SaveWellnessTest.php`.

---

## Resultados generales

La mayoría de funcionalidades principales probadas desde la interfaz funcionan correctamente.

En la parte del jugador se comprobó que el sistema permite registrar un usuario, acceder al panel, completar el wellness diario, seleccionar zonas musculares, visualizar recomendaciones, registrar entrenamientos individuales y consultar el historial con gráficos, sesiones y molestias reportadas.

En la parte del entrenador se comprobó que el sistema permite crear y editar equipos, añadir jugadores registrados mediante correo electrónico, consultar la información del jugador, crear sesiones colectivas, visualizar el historial de sesiones, editar sesiones colectivas y eliminar sesiones colectivas.

La sección de alertas se ha comprobado desde el menú lateral del entrenador y también se ha tenido en cuenta la campanita superior como acceso a notificaciones. Durante la prueba no existían alertas activas, por lo que el sistema mostró el mensaje “Todo en orden”.

---

## Incidencias detectadas durante las pruebas

Durante las pruebas del mapa muscular se detectó inicialmente un error de clave foránea al guardar un reporte de dolor. El problema estaba relacionado con la falta de actualización de la base de datos local, ya que la tabla `bodyzone` no contenía los identificadores necesarios.

Tras importar la versión actualizada de `db/sportcheck_db.sql`, la funcionalidad se ejecutó correctamente. A partir de ese momento se pudieron guardar molestias musculares, visualizar recomendaciones asociadas a la zona seleccionada y consultar posteriormente el historial de molestias reportadas.

---

## Funcionalidades no ejecutadas o parcialmente verificadas

* La resolución de alertas no se pudo ejecutar porque durante la prueba el sistema mostraba el mensaje “Todo en orden” y no había alertas activas disponibles.
* El cambio manual del estado del jugador desde la interfaz no se verificó completamente. El sistema muestra el estado del jugador como “Activo”, pero no se comprobó la persistencia de un cambio manual a otro estado.
* La opción de expulsar jugadores del equipo no se ejecutó para no alterar los datos de prueba necesarios para el resto de validaciones.

---

## Nota sobre el código

No se han realizado cambios en el código de la web durante esta fase. Según la revisión del equipo, el código ya estaba validado y revisado previamente. El trabajo realizado corresponde únicamente a la preparación y actualización de la documentación de testing y a la validación funcional de la aplicación.

---

## Nota sobre la ejecución de los tests de backend

El proyecto contiene tests con estructura de PHPUnit en `backend/tests`, pero actualmente no incluye configuración local de PHPUnit, ya que no existe `composer.json`, `vendor` ni `phpunit.xml`.

Por este motivo, los nuevos tests se han preparado siguiendo el formato existente y se ha comprobado la sintaxis PHP de los ficheros añadidos. Además, algunas validaciones se han realizado manualmente desde la interfaz y mediante el comportamiento observado de los endpoints.
