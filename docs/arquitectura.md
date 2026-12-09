# Arquitectura de la HMI

## Capas del sistema

| Capa | Tecnología | Responsable |
|---|---|---|
| Aplicación (HMI) | Node-RED + Dashboard 2 | Leonardo Ventura Ozuna |
| Comunicaciones | Broker Mosquitto (MQTT) | Leonardo Ventura Ozuna |
| Datos (WMS) | Base de datos del inventario | Víctor Alfonso Álvarez Castillo |
| Embebido | C++ en ESP32 (motores a pasos del SCARA) | Próspero Emanuel Montejo Martínez |

El patrón **publicación / suscripción** de MQTT desacopla las capas: la HMI no sabe dónde corre el WMS ni el ESP32,
solo publica y escucha topics en el broker. Por eso cada parte se pudo desarrollar y probar por separado.

## Pestañas de Node-RED

### ASRS HMI (todo lo del operador)

```
asrs/inventario ──────────┬─► Guardar inventario          (memoria: inventario)
                          └─► Combinar inventario ─┬─► Mapa casilleros
asrs/inventario/detalle ──────► Combinar inventario └─► Casillero a extraer (opciones del dropdown)

Casillero a extraer ─► Guardar casillero                  (memoria: casillero)

Ingresar pieza ─► Armar ingreso ─┬─► asrs/cmd (+ debug)
                                 ├─► botones (apagar)
                                 └─► Avisos
Extraer pieza  ─► Armar comando ─┬─► asrs/cmd (+ debug)
                                 ├─► botones (apagar)
                                 └─► Avisos

asrs/estado ─► Procesar estado ─┬─► botones (encender solo con IDLE)
                                ├─► Estado del robot
                                └─► Alerta ERROR

asrs/wms/status ─┬─► Estado WMS
                 └─► Guardar estado WMS                   (memoria: wms)
asrs/wms ─► Aviso del WMS ─► Alerta ERROR
```

Todo lo del operador está en una sola pestaña porque la memoria `flow` de Node-RED es **por pestaña**:
los botones necesitan leer el estado del robot, el inventario y el estado del WMS que guardan los otros nodos.

### Simulador ESP32 (se desactiva con el robot real)

```
asrs/cmd ─┬─► Estado MOVIENDO ─────────────► asrs/estado
          └─► delay 3 s ─► Estado IDLE ────► asrs/estado
IDLE al arrancar (inject, una vez) ────────► asrs/estado
```

Responde a cada orden como lo haría el ESP32: `MOVIENDO` y, 3 segundos después, `IDLE`.
Cuando el ESP32 real esté listo, esta pestaña se desactiva (clic derecho → Disable) y la HMI no cambia.

## Nodos y su función

| Nodo | Tipo | Qué hace | Código |
|---|---|---|---|
| Guardar inventario | function | Guarda el último inventario en memoria y muestra cuántos casilleros llegaron | [guardar-inventario.js](../src/funciones/guardar-inventario.js) |
| Combinar inventario | function | Une ocupación y hora de entrada; arma la lista del mapa y las opciones del dropdown | [combinar-inventario.js](../src/funciones/combinar-inventario.js) |
| Guardar casillero | function | Guarda el casillero elegido para extraer | [guardar-casillero.js](../src/funciones/guardar-casillero.js) |
| Armar ingreso | function | Revisa robot en IDLE y WMS conectado, elige el primer libre y publica la orden | [armar-ingreso.js](../src/funciones/armar-ingreso.js) |
| Armar comando | function | Revisa robot en IDLE, que haya casillero elegido y que tenga pieza; publica la orden | [armar-comando.js](../src/funciones/armar-comando.js) |
| Procesar estado | function | Guarda el estado del robot, habilita/deshabilita botones y lanza la alerta de ERROR | [procesar-estado.js](../src/funciones/procesar-estado.js) |
| Guardar estado WMS | function | Guarda si el WMS está online | [guardar-estado-wms.js](../src/funciones/guardar-estado-wms.js) |
| Aviso del WMS | function | Muestra los avisos del WMS cuando `ok` es `false` | [aviso-del-wms.js](../src/funciones/aviso-del-wms.js) |
| Mapa casilleros | ui-template | Dibuja los casilleros con color y hora de entrada | [mapa-casilleros.vue](../src/plantillas/mapa-casilleros.vue) |
| Estado del robot | ui-template | Indicador de color del estado del robot | [estado-del-robot.vue](../src/plantillas/estado-del-robot.vue) |
| Estado WMS | ui-template | Indicador conectado / desconectado del WMS | [estado-wms.vue](../src/plantillas/estado-wms.vue) |
| Alerta ERROR | ui-notification | Alerta roja al centro; no se cierra sola (timeout 0) | — |
| Avisos | ui-notification | Aviso naranja arriba a la derecha; se cierra a los 4 s | — |

## Interlock (bloqueos)

La seguridad no depende de que el botón se vea gris: el bloqueo está en dos niveles.

1. **Visual:** `Procesar estado` manda `msg.enabled = false` a los botones con cualquier estado distinto de `IDLE`.
2. **Lógico:** `Armar ingreso` y `Armar comando` revisan el estado **antes** de publicar y, al publicar, cambian el estado
   a `ENVIADO`. Así una segunda pestaña del navegador o un doble clic no pueden mandar dos órdenes.

Es **falla segura**: si el estado es desconocido (no llegó ningún mensaje o llegó algo inválido), se bloquea.

Además, los botones tienen desactivada la opción *"If msg arrives on input, emulate a button click"*:
si estuviera activa, los mensajes de habilitar/deshabilitar contarían como clics y mandarían órdenes al robot.

> El interlock de software **no sustituye al paro de emergencia** del robot.
