# Decisiones de diseño y acuerdos con el equipo

## Acordadas

| # | Decisión | Por qué | Con quién |
|---|---|---|---|
| 1 | MQTT con Mosquitto como protocolo entre HMI, WMS y ESP32 | Ligero, publicación/suscripción, buen soporte en ESP32 y Node-RED | Equipo |
| 2 | Para **ingresar**, la HMI elige el **primer casillero libre** y lo manda en `asrs/cmd` | El ESP32 no cambia; el WMS sigue siendo el dueño del inventario y avisa si una orden no cuadra | Víctor (WMS) |
| 3 | El inventario lo publica el WMS en `asrs/inventario`, completo, en minúsculas y con retain | El WMS es la fuente de verdad; con retain la HMI recibe el inventario al reiniciar | Víctor |
| 4 | El WMS actualiza el inventario **cuando el robot termina** (IDLE después de MOVIENDO), no cuando sale la orden; con ERROR no cambia nada | Si el robot falla a medio camino, el inventario no queda falso | Víctor |
| 5 | La hora de entrada va en un topic aparte, `asrs/inventario/detalle` | El formato de `asrs/inventario` no cambia y el mapa existente no se rompe | Víctor |
| 6 | Estado del WMS en `asrs/wms/status` (online / offline con Last Will) y avisos en `asrs/wms` como `{"ok":false,"error":"..."}` | Separar el estado de conexión de los avisos | Víctor |
| 7 | El número de casilleros lo define el WMS; la HMI dibuja los que reciba | La lista de compras indica 9 contenedores y la asignación de tareas 10; así la HMI no depende de esa decisión | Víctor / equipo |

## Propias de la HMI

| # | Decisión | Por qué |
|---|---|---|
| A | Órdenes solo con el robot en `IDLE`; estado desconocido = bloqueado | Falla segura: si no se sabe en qué estado está el robot, no se le mandan órdenes |
| B | Bloqueo en la lógica (funciones) además de en la pantalla | Otra pestaña del navegador o un doble clic pueden saltarse un botón gris |
| C | Estado `ENVIADO` al publicar una orden | Evita una segunda orden antes de que el robot responda |
| D | Solo se considera libre lo que dice exactamente `"libre"` | Un valor inesperado no debe provocar que se mande una pieza a un casillero ocupado |
| E | Bloquear "Ingresar" con el WMS desconectado (Extraer sí funciona) | Sin WMS nadie actualiza el inventario y se mandarían dos piezas al mismo casillero |
| F | `asrs/cmd` sin retain; inventario y estado del WMS con retain | Una orden es un evento (se ejecuta una vez); el inventario es un estado (el último debe estar disponible) |
| G | Los avisos del WMS se muestran como alerta roja que el operador debe cerrar | Indican que el inventario y la estantería no coinciden |
| H | Todo lo del operador en una sola pestaña de Node-RED; el simulador en otra | La memoria `flow` es por pestaña, y el simulador se debe poder desactivar sin afectar la HMI |
| I | `translate="no"` en las plantillas | El navegador traducía "IDLE" como "Ocioso" |
| J | Tiempo límite de 5 s para que el robot conteste una orden (valor a confirmar con el firmware) | Sin él, si el ESP32 está apagado la pantalla se queda bloqueada sin explicación |
| K | Tras "SIN RESPUESTA" los botones siguen bloqueados hasta que el robot reporte `IDLE` | No se sabe si el robot recibió la orden tarde; desbloquear permitiría una orden duplicada |
| L | Persistencia activada en Mosquitto | Sin ella, los mensajes retenidos se pierden al reiniciar la computadora y la HMI arranca sin inventario |
| M | Simulador del WMS en una pestaña propia, y que nunca publique sin conocer el inventario actual | Se desactiva solo cuando se conecte el WMS real; publicar con la memoria vacía borraría el inventario |
| N | Usuario y contraseña en el broker: **no** se activan por ahora | La red es local y de laboratorio. Activarlos obliga a cambiar la configuración del WMS y del ESP32 al mismo tiempo; queda como recomendación para una instalación permanente |

## Pendientes

| Tema | Con quién |
|---|---|
| Confirmar el formato de `asrs/estado` y que el ESP32 publique `IDLE` al encender | Emanuel |
| Last Will del ESP32 (`{"estado":"DESCONECTADO"}`) | Emanuel |
| Cómo sale el ESP32 del estado ERROR (¿comando de reset?) | Emanuel |
| ¿Los sensores IR publicarán su estado por MQTT (por ejemplo `asrs/sensores`)? | Emanuel |
| Número definitivo de casilleros (9 o 10) | Gerardo / equipo |
