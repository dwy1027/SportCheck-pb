# Backend Tests Summary - SportCheck

## Objetivo

Este documento resume el trabajo realizado sobre los tests del backend de SportCheck.

El objetivo ha sido completar la cobertura de los endpoints PHP que faltaban dentro de la carpeta `backend/tests`, siguiendo la estructura de tests ya existente en el proyecto.

---

## Tests añadidos

Se han añadido tests para los endpoints PHP que todavía no tenían un fichero de test asociado.

### Helper añadido

Para poder probar endpoints que no utilizan únicamente POST, se ha añadido el siguiente helper:

* `HttpMethodsApiTestHelper.php`

Este helper permite realizar peticiones:

* GET
* PUT
* DELETE

El helper original `BaseApiTestHelper.php` se mantiene para los endpoints que usan POST con JSON.

---

## Nuevos ficheros de test añadidos

Los nuevos ficheros añadidos en `backend/tests` son:

* `CheckDayStatusTest.php`
* `CheckWellnessTodayTest.php`
* `GetAlertsTest.php`
* `GetBodyzonesTest.php`
* `GetPlayerHistoryTest.php`
* `GetPlayerStatusTest.php`
* `GetPlayerTrainingsTest.php`
* `GetRecommendationsByZonesTest.php`
* `GetWellnessTodayTest.php`
* `ResolveAlertTest.php`
* `SaveTrainingTest.php`
* `ToggleRestDayTest.php`
* `UpdateProfileTest.php`

---

## Endpoints cubiertos

Los tests añadidos cubren los siguientes endpoints del backend:

| Endpoint                           | Método principal   | Test añadido                        |
| ---------------------------------- | ------------------ | ----------------------------------- |
| `check_day_status.php`             | GET                | `CheckDayStatusTest.php`            |
| `check_wellness_today.php`         | GET                | `CheckWellnessTodayTest.php`        |
| `get_alerts.php`                   | GET                | `GetAlertsTest.php`                 |
| `get_bodyzones.php`                | GET                | `GetBodyzonesTest.php`              |
| `get_player_history.php`           | GET                | `GetPlayerHistoryTest.php`          |
| `get_player_status.php`            | GET                | `GetPlayerStatusTest.php`           |
| `get_player_trainings.php`         | GET / PUT / DELETE | `GetPlayerTrainingsTest.php`        |
| `get_recommendations_by_zones.php` | POST               | `GetRecommendationsByZonesTest.php` |
| `get_wellness_today.php`           | GET                | `GetWellnessTodayTest.php`          |
| `resolve_alert.php`                | POST               | `ResolveAlertTest.php`              |
| `save_training.php`                | POST               | `SaveTrainingTest.php`              |
| `toggle_rest_day.php`              | POST               | `ToggleRestDayTest.php`             |
| `update_profile.php`               | POST / FormData    | `UpdateProfileTest.php`             |

---

## Tipos de validación realizadas

Los tests cubren principalmente los siguientes casos:

* Falta de parámetros obligatorios
* Parámetros inválidos
* Respuestas correctas ante usuarios inexistentes
* Respuestas correctas con datos válidos básicos
* Validación de errores controlados
* Validación de endpoints de consulta GET
* Validación de endpoints POST con JSON
* Validación básica de endpoints PUT y DELETE

---

## Comprobación de sintaxis

Se ha comprobado la sintaxis PHP de todos los ficheros de test mediante el comando:

```powershell
E:\xam\php\php.exe -l
```

También se ejecutó una comprobación general sobre todos los tests de `backend/tests`:

```powershell
Get-ChildItem backend\tests -Filter "*.php" | ForEach-Object {
    E:\xam\php\php.exe -l $_.FullName
}
```

El resultado fue correcto para todos los ficheros:

```text
No syntax errors detected
```

---

## Comprobación funcional de endpoints

Además de comprobar la sintaxis, se probaron manualmente varios endpoints mediante peticiones directas desde PowerShell usando `Invoke-RestMethod`.

Se validaron correctamente respuestas de endpoints como:

* `get_bodyzones.php`
* `get_alerts.php`
* `check_day_status.php`
* `check_wellness_today.php`
* `get_wellness_today.php`
* `get_player_history.php`
* `get_player_status.php`
* `get_player_trainings.php`
* `save_training.php`
* `toggle_rest_day.php`
* `resolve_alert.php`
* `get_recommendations_by_zones.php`

En los casos donde el endpoint devuelve un error HTTP 400 por falta de parámetros, PowerShell muestra el resultado en rojo, pero la respuesta JSON obtenida es la esperada. Por ejemplo:

* `Falta user_id`
* `No autorizado. Falta el ID del jugador.`
* `Datos incompletos o acción inválida`
* `Falta alert_id`
* `Faltan session_id o user_id`
* `RPE debe ser entre 1 y 10`

Estos casos se consideran correctos porque validan el comportamiento esperado ante entradas inválidas.

---

## Limitación

Aunque se han creado los tests siguiendo la estructura existente del proyecto, no se ha podido ejecutar PHPUnit localmente porque el proyecto no incluye una configuración completa de PHPUnit, como:

* `composer.json`
* carpeta `vendor`
* `phpunit.xml`

Por este motivo, la validación local realizada ha sido:

1. Comprobación de sintaxis PHP con `php -l`.
2. Pruebas funcionales directas contra los endpoints mediante `Invoke-RestMethod`.

---

## Conclusión

Se han añadido tests para los endpoints PHP que faltaban en `backend/tests`.

Todos los ficheros de test pasan la comprobación de sintaxis PHP y los endpoints probados funcionalmente responden según lo esperado.
