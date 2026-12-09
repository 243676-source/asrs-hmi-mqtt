# Contrato de mensajes MQTT

Broker: **Mosquitto**, puerto **1883**, en el equipo de la HMI. Todos los equipos deben estar en la misma red local;
la IP del broker se revisa con `ipconfig` cada día de pruebas porque cambia según la red.

Todos los mensajes son **JSON** y los textos van **en minúsculas**, salvo los estados del robot (`IDLE`, `MOVIENDO`, `ERROR`).

## Resumen

| Topic | Publica | Escucha | Retain | Para qué |
|---|---|---|---|---|
| `asrs/cmd` | HMI | ESP32, WMS | **No** | Órdenes al robot |
| `asrs/estado` | ESP32 (o simulador) | HMI, WMS | No | Estado del robot |
| `asrs/inventario` | WMS | HMI | **Sí** | Libre / ocupado por casillero |
| `asrs/inventario/detalle` | WMS | HMI | **Sí** | Hora de entrada de cada pieza |
| `asrs/wms/status` | WMS (y el broker, por Last Will) | HMI | **Sí** | WMS conectado / desconectado |
| `asrs/wms` | WMS | HMI | No | Avisos cuando una orden no cuadra |

## `asrs/cmd` — órdenes (HMI → ESP32)

```json
{"accion": "ingresar", "casillero": 1}
{"accion": "extraer",  "casillero": 3}
```

- En **ingresar**, la HMI elige el primer casillero libre del inventario (acuerdo con el WMS, ver [decisiones.md](decisiones.md)).
- **Nunca con retain**: si el ESP32 se reinicia, el broker le volvería a entregar la última orden y el robot se movería solo.

## `asrs/estado` — estado del robot (ESP32 → HMI)

```json
{"estado": "IDLE"}
{"estado": "MOVIENDO", "casillero": 3}
{"estado": "ERROR",    "casillero": 3}
```

- La HMI **solo acepta órdenes cuando el último estado es `IDLE`**. Cualquier otro valor, o ningún mensaje, bloquea los botones.
- Propuesto al firmware (pendiente de confirmar): publicar `{"estado":"IDLE"}` al encender y configurar un
  *Last Will* `{"estado":"DESCONECTADO"}` para que la HMI se bloquee sola si el ESP32 se desconecta.

## `asrs/inventario` — ocupación (WMS → HMI)

```json
{"1":"libre","2":"ocupado","3":"ocupado","4":"ocupado","5":"libre","6":"libre","7":"libre","8":"libre","9":"libre","10":"libre"}
```

- Se publica **completo** (todos los casilleros) cada vez que cambia algo y al arrancar el WMS.
- Valores válidos: `"libre"` u `"ocupado"`. La HMI solo considera disponible lo que dice exactamente `"libre"`.
- El número de casilleros lo define el WMS (variable `WMS_NUM_CASILLEROS`); la HMI dibuja los que reciba.
- **Con retain**: es un estado, quien se conecte después debe recibir el último.

## `asrs/inventario/detalle` — hora de entrada (WMS → HMI)

```json
{"2":{"estado":"ocupado","hora":"2026-12-08T20:47:01"},"3":{"estado":"libre"}}
```

- La HMI muestra la hora solo en los casilleros que `asrs/inventario` marca como ocupados.
- Con retain.

## `asrs/wms/status` — conexión del WMS

```json
{"wms": "online"}
{"wms": "offline"}
```

- El WMS publica `online` con retain al conectarse; el broker publica `offline` (Last Will) si el WMS se cae.
- Con el WMS desconectado, la HMI **bloquea "Ingresar pieza"**: sin WMS nadie actualiza el inventario y se mandaría
  una segunda pieza al mismo casillero.

## `asrs/wms` — avisos del WMS

```json
{"ok": false, "error": "El casillero 2 ya está ocupado"}
```

- Sin retain. La HMI muestra una alerta roja (que el operador debe cerrar) solo cuando `ok` es `false`.
- Es un topic distinto de `asrs/wms/status`; la HMI se suscribe a los dos por separado.

## Ciclo de una orden

```
HMI ── asrs/cmd {"accion":"ingresar","casillero":1} ──► ESP32 y WMS
ESP32 ── asrs/estado {"estado":"MOVIENDO","casillero":1} ──► HMI (botones bloqueados)
ESP32 ── asrs/estado {"estado":"IDLE"} ──► HMI (botones activos) y WMS
WMS (al ver IDLE después de MOVIENDO) ── asrs/inventario + asrs/inventario/detalle ──► HMI (el mapa se actualiza)
Si llega ERROR: el WMS no cambia el inventario y la HMI muestra la alerta.
```
