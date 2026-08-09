# Casos de prueba - SportCheck

## Objetivo

Este documento recoge los casos de prueba funcionales realizados sobre la aplicación SportCheck.
El objetivo es comprobar que las funcionalidades principales de la plataforma funcionan correctamente desde el punto de vista de los usuarios principales: jugador y entrenador.

---

## TC01 - Registro de usuario

| Campo              | Descripción                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Registro de usuario                                                                                                                      |
| Rol                | Usuario / Jugador                                                                                                                        |
| Precondiciones     | El usuario no existe previamente en la base de datos                                                                                     |
| Pasos              | 1. Acceder a la pantalla de registro. 2. Introducir nombre, correo, contraseña y seleccionar el rol de jugador. 3. Enviar el formulario. |
| Resultado esperado | El sistema registra correctamente al usuario y muestra un mensaje de éxito o permite acceder a la aplicación.                            |
| Resultado obtenido | El usuario se registra correctamente como jugador y accede al flujo inicial de wellness.                                                 |
| Estado             | Correcto                                                                                                                                 |

---

## TC02 - Inicio de sesión

| Campo              | Descripción                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Login                                                                                                   |
| Rol                | Usuario / Jugador                                                                                       |
| Precondiciones     | El usuario está registrado                                                                              |
| Pasos              | 1. Acceder a la pantalla de login. 2. Introducir correo y contraseña válidos. 3. Pulsar iniciar sesión. |
| Resultado esperado | El sistema permite acceder y redirige al usuario a su pantalla principal.                               |
| Resultado obtenido | El usuario accede correctamente al panel de jugador después del registro/inicio de sesión.              |
| Estado             | Correcto                                                                                                |

---

## TC03 - Creación de equipo

| Campo              | Descripción                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Gestión de equipos                                                                                            |
| Rol                | Entrenador                                                                                                    |
| Precondiciones     | El entrenador ha iniciado sesión                                                                              |
| Pasos              | 1. Acceder a la sección de equipos. 2. Crear un nuevo equipo. 3. Introducir los datos requeridos. 4. Guardar. |
| Resultado esperado | El equipo se crea correctamente y aparece en la lista de equipos del entrenador.                              |
| Resultado obtenido | El entrenador puede crear un equipo correctamente y visualizarlo en su lista de equipos.                      |
| Estado             | Correcto                                                                                                      |

---

## TC04 - Añadir jugador por correo electrónico

| Campo              | Descripción                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Añadir jugador a equipo                                                                                                                           |
| Rol                | Entrenador                                                                                                                                        |
| Precondiciones     | Existe un equipo creado y el jugador está registrado                                                                                              |
| Pasos              | 1. Entrar en el detalle del equipo. 2. Seleccionar la opción de añadir jugador. 3. Introducir el correo del jugador. 4. Confirmar la acción.      |
| Resultado esperado | El jugador queda asociado al equipo y aparece en la lista de jugadores.                                                                           |
| Resultado obtenido | El entrenador puede añadir un jugador registrado mediante su correo electrónico y el jugador aparece asociado al equipo en la lista de jugadores. |
| Estado             | Correcto                                                                                                                                          |

---

## TC05 - Registro de wellness diario

| Campo              | Descripción                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Wellness                                                                                                                                  |
| Rol                | Jugador                                                                                                                                   |
| Precondiciones     | El jugador ha iniciado sesión                                                                                                             |
| Pasos              | 1. Acceder al formulario de wellness. 2. Introducir valores de sueño, fatiga, dolor muscular y estado de ánimo. 3. Guardar el formulario. |
| Resultado esperado | El sistema guarda correctamente el wellness diario del jugador.                                                                           |
| Resultado obtenido | El sistema guarda correctamente el wellness diario y muestra los valores introducidos en el panel del jugador.                            |
| Estado             | Correcto                                                                                                                                  |

---

## TC06 - Reporte de dolor muscular

| Campo              | Descripción                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Mapa muscular / pain report                                                                                                                           |
| Rol                | Jugador                                                                                                                                               |
| Precondiciones     | El jugador ha iniciado sesión y la base de datos contiene las zonas corporales necesarias                                                             |
| Pasos              | 1. Acceder al mapa muscular. 2. Seleccionar una zona corporal. 3. Guardar el reporte de dolor. 4. Consultar el historial de molestias.                |
| Resultado esperado | El sistema guarda la zona corporal seleccionada y el nivel de dolor asociado.                                                                         |
| Resultado obtenido | El sistema guarda correctamente las molestias seleccionadas en el mapa muscular y las muestra posteriormente en el historial de molestias reportadas. |
| Estado             | Correcto                                                                                                                                              |

---

## TC07 - Cambio de estado del jugador

| Campo              | Descripción                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Estado del jugador                                                                                                                                                                           |
| Rol                | Jugador / Entrenador / Sistema                                                                                                                                                               |
| Precondiciones     | Existe un jugador registrado                                                                                                                                                                 |
| Pasos              | 1. Acceder al panel del jugador o al detalle del jugador desde el panel del entrenador. 2. Revisar el estado actual. 3. Verificar si el sistema muestra correctamente el estado del jugador. |
| Resultado esperado | El estado del jugador se muestra correctamente en el sistema.                                                                                                                                |
| Resultado obtenido | El entrenador puede visualizar el estado actual del jugador como Activo dentro del detalle del equipo/jugador, pero no se ha verificado el cambio manual de estado desde la interfaz.        |
| Estado             | Parcial                                                                                                                                                                                      |

---

## TC08 - Marcar día de descanso

| Campo              | Descripción                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Día de descanso                                                                                                                 |
| Rol                | Jugador                                                                                                                         |
| Precondiciones     | El jugador ha rellenado previamente el wellness del día                                                                         |
| Pasos              | 1. Acceder al calendario o sección correspondiente. 2. Seleccionar la opción de marcar día de descanso. 3. Confirmar la acción. |
| Resultado esperado | El día queda marcado como descanso si no existe entrenamiento registrado en esa fecha.                                          |
| Resultado obtenido | No ejecutado durante esta ronda de pruebas.                                                                                     |
| Estado             | No ejecutado                                                                                                                    |

---

## TC09 - Visualización de alertas

| Campo              | Descripción                                                                                                                                                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Sistema de alertas                                                                                                                                                                                                                                                          |
| Rol                | Entrenador                                                                                                                                                                                                                                                                  |
| Precondiciones     | El entrenador ha iniciado sesión                                                                                                                                                                                                                                            |
| Pasos              | 1. Acceder al panel del entrenador. 2. Entrar en la sección Alertas desde el menú lateral. 3. Revisar también la campanita superior de notificaciones.                                                                                                                      |
| Resultado esperado | El sistema permite consultar las alertas o muestra un mensaje indicando que no existen alertas activas.                                                                                                                                                                     |
| Resultado obtenido | El entrenador puede acceder al centro de alertas desde el menú lateral. Durante la prueba no había alertas activas y el sistema mostró el mensaje “Todo en orden”. Según la revisión del equipo, las alertas se consultan desde esta sección y desde la campanita superior. |
| Estado             | Correcto                                                                                                                                                                                                                                                                    |

---

## TC10 - Resolución de alertas

| Campo              | Descripción                                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Resolver alerta                                                                                                                                                   |
| Rol                | Entrenador                                                                                                                                                        |
| Precondiciones     | Existe una alerta activa                                                                                                                                          |
| Pasos              | 1. Acceder a la lista de alertas. 2. Seleccionar una alerta. 3. Marcarla como resuelta.                                                                           |
| Resultado esperado | La alerta cambia de estado y deja de aparecer como activa.                                                                                                        |
| Resultado obtenido | No se ha podido ejecutar porque durante la prueba no había alertas activas disponibles. El centro de alertas funcionaba correctamente y mostraba “Todo en orden”. |
| Estado             | No ejecutado                                                                                                                                                      |

---

## TC11 - Visualización de recomendaciones

| Campo              | Descripción                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Recomendaciones                                                                                               |
| Rol                | Jugador                                                                                                       |
| Precondiciones     | Existen datos de wellness, dolor muscular o zonas corporales seleccionadas                                    |
| Pasos              | 1. Acceder al mapa muscular. 2. Seleccionar una zona corporal. 3. Consultar las recomendaciones generadas.    |
| Resultado esperado | El sistema muestra recomendaciones relacionadas con el estado del jugador o las zonas afectadas.              |
| Resultado obtenido | El sistema muestra recomendaciones específicas relacionadas con la zona muscular seleccionada por el jugador. |
| Estado             | Correcto                                                                                                      |

---

## TC12 - Historial del jugador

| Campo              | Descripción                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Historial y gráficos                                                                                                                                |
| Rol                | Jugador                                                                                                                                             |
| Precondiciones     | Existen registros previos de wellness, entrenamientos o molestias musculares                                                                        |
| Pasos              | 1. Acceder al historial del jugador. 2. Consultar la evolución de los datos, sesiones de entrenamiento y molestias reportadas.                      |
| Resultado esperado | El sistema muestra correctamente el historial y los gráficos asociados al jugador.                                                                  |
| Resultado obtenido | El sistema permite acceder al historial del jugador y muestra gráficos de evolución, historial de sesiones de entrenamiento y molestias reportadas. |
| Estado             | Correcto                                                                                                                                            |

---

## TC13 - Registro de entrenamiento individual

| Campo              | Descripción                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Registro de entrenamiento                                                                                                                           |
| Rol                | Jugador                                                                                                                                             |
| Precondiciones     | El jugador ha iniciado sesión                                                                                                                       |
| Pasos              | 1. Acceder al panel de jugador. 2. Introducir fecha, duración e intensidad. 3. Pulsar Guardar Entrenamiento. 4. Consultar el historial del jugador. |
| Resultado esperado | El sistema guarda el entrenamiento individual del jugador y lo muestra en el historial de sesiones.                                                 |
| Resultado obtenido | El entrenamiento individual se guarda correctamente y aparece en el historial con duración, RPE y carga calculada.                                  |
| Estado             | Correcto                                                                                                                                            |

---

## TC14 - Creación de sesión colectiva

| Campo              | Descripción                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Sesiones colectivas                                                                                                                                                                     |
| Rol                | Entrenador                                                                                                                                                                              |
| Precondiciones     | El entrenador ha iniciado sesión y tiene un equipo creado con al menos un jugador                                                                                                       |
| Pasos              | 1. Acceder al detalle del equipo. 2. Pulsar Nueva Sesión Colectiva. 3. Introducir fecha, duración e intensidad. 4. Guardar la sesión. 5. Consultar el historial de sesiones del equipo. |
| Resultado esperado | El sistema crea una sesión colectiva asociada al equipo y la muestra en el historial de sesiones.                                                                                       |
| Resultado obtenido | El sistema crea correctamente una sesión colectiva y la muestra en el historial de sesiones del equipo con fecha, duración, RPE, carga calculada y acciones de edición/eliminación.     |
| Estado             | Correcto                                                                                                                                                                                |

---

## TC15 - Consulta del detalle del jugador

| Campo              | Descripción                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Funcionalidad      | Consulta de información del jugador                                                                                                                    |
| Rol                | Entrenador                                                                                                                                             |
| Precondiciones     | El entrenador tiene un equipo con al menos un jugador asociado                                                                                         |
| Pasos              | 1. Acceder al detalle del equipo. 2. Seleccionar un jugador. 3. Consultar su información, estado, indicadores y gráficos.                              |
| Resultado esperado | El sistema muestra la información del jugador, su estado, indicadores y datos históricos disponibles.                                                  |
| Resultado obtenido | El entrenador puede acceder al detalle del jugador y visualizar su estado, ACWR, IGR, evolución de carga, sesiones recientes e historial de molestias. |
| Estado             | Correcto                                                                                                                                               |

---

## TC16 - Edición de equipo

| Campo              | Descripción                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Edición de equipo                                                                                              |
| Rol                | Entrenador                                                                                                     |
| Precondiciones     | El entrenador tiene un equipo creado                                                                           |
| Pasos              | 1. Acceder al detalle del equipo. 2. Pulsar Editar. 3. Modificar el nombre del equipo. 4. Guardar los cambios. |
| Resultado esperado | El sistema actualiza los datos del equipo correctamente.                                                       |
| Resultado obtenido | El entrenador puede editar el nombre del equipo y visualizar el cambio aplicado en el detalle del equipo.      |
| Estado             | Correcto                                                                                                       |

---

## TC17 - Edición de sesión colectiva

| Campo              | Descripción                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Edición de sesión colectiva                                                                                                                                                  |
| Rol                | Entrenador                                                                                                                                                                   |
| Precondiciones     | El entrenador tiene un equipo con una sesión colectiva creada                                                                                                                |
| Pasos              | 1. Acceder al detalle del equipo. 2. Entrar en Historial de Sesiones. 3. Pulsar Editar en una sesión colectiva. 4. Modificar los datos de la sesión. 5. Guardar los cambios. |
| Resultado esperado | El sistema actualiza correctamente los datos de la sesión colectiva.                                                                                                         |
| Resultado obtenido | El entrenador puede editar una sesión colectiva y los cambios se reflejan correctamente en el historial de sesiones.                                                         |
| Estado             | Correcto                                                                                                                                                                     |

---

## TC18 - Eliminación de sesión colectiva

| Campo              | Descripción                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad      | Eliminación de sesión colectiva                                                                                                           |
| Rol                | Entrenador                                                                                                                                |
| Precondiciones     | El entrenador tiene un equipo con una sesión colectiva creada                                                                             |
| Pasos              | 1. Acceder al detalle del equipo. 2. Entrar en Historial de Sesiones. 3. Pulsar Eliminar en una sesión colectiva. 4. Confirmar la acción. |
| Resultado esperado | El sistema elimina la sesión colectiva y deja de mostrarla en el historial de sesiones.                                                   |
| Resultado obtenido | El entrenador puede eliminar una sesión colectiva correctamente y la lista de sesiones se actualiza.                                      |
| Estado             | Correcto                                                                                                                                  |

---

## Observaciones

Durante las pruebas del mapa muscular se detectó inicialmente un error de clave foránea al guardar un reporte de dolor. El problema estaba relacionado con la falta de actualización de la base de datos local, ya que la tabla `bodyzone` no contenía los identificadores necesarios. Tras importar la versión actualizada de `sportcheck_db.sql`, la funcionalidad se ejecutó correctamente.

También se comprobó que el historial del jugador refleja los datos introducidos durante las pruebas, incluyendo entrenamientos individuales y molestias musculares reportadas.

En el panel del entrenador se validaron correctamente la creación y edición de equipos, la incorporación de jugadores por correo electrónico, la consulta del detalle del jugador y la gestión de sesiones colectivas.

La funcionalidad de alertas se validó desde la sección Alertas del menú lateral y se tuvo en cuenta también la campanita superior de notificaciones. Durante las pruebas no había alertas activas, por lo que el sistema mostró “Todo en orden”. La resolución de alertas no se ejecutó porque no existían alertas activas disponibles.
