# Plan de pruebas y resultados

Todas las pruebas se hicieron **sin el robot real**, con los simuladores del ESP32 y del WMS y publicando
mensajes a mano con **MQTT Explorer**. Fechas: 08/12/2026 (secciones 1–5) y 09/12/2026 (secciones 6–8).

Leyenda: ✅ pasó · ⏳ pendiente · — no se reportó

## 1. Conexión y red

| # | Prueba | Resultado |
|---|---|---|
| 1.1 | Mosquitto escucha en `0.0.0.0:1883` (`netstat`) | ✅ |
| 1.2 | El WMS de otro equipo se conecta al broker (aparece `asrs/wms/status`) | ✅ |
| 1.3 | Los nodos MQTT de Node-RED muestran "connected" y usan topics en minúsculas | ✅ |
| 1.4 | Los nodos `asrs/cmd` publican con `retain = false` | ✅ |

## 2. Estado del robot e interlock

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 2.1 | Arranca Node-RED | El simulador publica `{"estado":"IDLE"}`; indicador verde | ✅ |
| 2.2 | Clic en "Ingresar pieza" | `{"accion":"ingresar","casillero":1}`; amarillo MOVIENDO; botones deshabilitados; verde a los 3 s | ✅ |
| 2.3 | Publicar `{"estado":"ERROR","casillero":3}` | Indicador rojo, alerta roja persistente, botones deshabilitados | ✅ |
| 2.4 | Publicar `{"estado":"IDLE"}` | Vuelve a verde y se habilitan los botones | ✅ |
| 2.5 | Doble clic rápido en "Ingresar" | Un solo mensaje en `asrs/cmd` | — |
| 2.6 | Intentar mandar orden con ERROR desde otra pestaña | Nada en `asrs/cmd`; aviso "Robot ocupado (ERROR)" | — |

## 3. Validaciones de las órdenes

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 3.1 | Extraer el casillero 3 (ocupado) | `{"accion":"extraer","casillero":3}` | — |
| 3.2 | Extraer el casillero 5 (libre) | Aviso "El casillero 5 está vacío" y nada en `asrs/cmd` | ✅ |
| 3.3 | Inventario con todos ocupados y clic en "Ingresar" | Aviso "Estantería llena" y nada en `asrs/cmd` | ✅ |
| 3.4 | Regresar al inventario original | El mapa se actualiza | ✅ |

## 4. Mapa, hora de entrada y número de casilleros

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 4.1 | Publicar inventario de 10 casilleros (retain) | 10 casillas con LIBRE / OCUPADO | ✅ |
| 4.2 | Publicar `asrs/inventario/detalle` (retain) | "Entró: 08/12, 08:47 p.m." en los ocupados | ✅ |
| 4.3 | Publicar inventario de 9 casilleros | El mapa y el dropdown muestran 9 | ✅ |
| 4.4 | Abrir el dropdown | Opciones "Casillero N (estado)" | ✅ |

## 5. Estado y avisos del WMS

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 5.1 | Estado retenido `{"wms":"offline"}` | Indicador naranja "desconectado" | ✅ |
| 5.2 | Publicar `{"wms":"online"}` **sin retain** | Indicador verde; al reconectar MQTT Explorer el estado guardado no cambió | ✅ |
| 5.3 | WMS desconectado y clic en "Ingresar" | Aviso "WMS desconectado…" y nada en `asrs/cmd` | ✅ |
| 5.4 | WMS conectado y clic en "Ingresar" | La orden se manda normalmente | ✅ |
| 5.5 | WMS desconectado y "Extraer" de un casillero ocupado | Extraer sí funciona | ✅ |
| 5.6 | Publicar en `asrs/wms` `{"ok":false,"error":"..."}` | Alerta roja "WMS: ..." | ✅ (prueba 7.5) |
| 5.7 | Publicar en `asrs/wms` `{"ok":true}` | No se muestra nada | ⏳ |
| 5.8 | Publicar en `asrs/wms/status` | No aparece alerta (topics separados) | ⏳ |

## 6. Tiempo límite de respuesta del robot

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 6.1 | Ingresar con el simulador funcionando | Ciclo normal, sin alerta | ✅ |
| 6.2 | Desactivar el `asrs/cmd` del simulador del ESP32 e ingresar | A los 5 s: "SIN RESPUESTA" en gris y alerta roja | ✅ |
| 6.3 | Intentar otra orden en "SIN RESPUESTA" | Sigue bloqueado | ✅ |
| 6.4 | Publicar `IDLE` (como si el ESP32 se reiniciara) | Vuelve a verde y se desbloquea | ✅ |

## 7. Ciclo completo con el simulador del WMS

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 7.1 | Ingresar pieza | Al terminar el robot, el casillero 1 pasa a ocupado con su hora; los demás no cambian | ✅ |
| 7.2 | Ingresar otra vez | Va al casillero 5 (siguiente libre) | ✅ |
| 7.3 | Extraer el casillero 1 | Al terminar, el 1 vuelve a libre | ✅ |
| 7.4 | ERROR durante MOVIENDO | El inventario no cambia | ✅ |
| 7.5 | Publicar en `asrs/cmd` un ingreso a un casillero ocupado | Alerta "WMS: … ya está ocupado" | ✅ |
| 7.6 | Deploy del simulador sin cargar inventario e Ingresar | Aviso "WMS simulado sin inventario actual…"; el mapa no se rompe | ✅ |

> Hallazgo corregido: en la primera versión, el simulador publicó un inventario de un solo casillero porque, tras un
> Deploy, su memoria estaba vacía. Se agregó la regla de no publicar nunca sin conocer el inventario actual (7.6).

## 8. Broker y dashboard

| # | Acción | Esperado | Resultado |
|---|---|---|---|
| 8.1 | Mosquitto con `persistence true`: publicar con retain y esperar el autoguardado | `mosquitto.db` crece (47 → 500 bytes) | ✅ |
| 8.2 | Reiniciar Mosquitto y recargar el dashboard sin publicar nada | El mapa aparece solo | ⏳ |
| 8.3 | Nombres del dashboard y orden de elementos | "Operador ASRS", "Estantería ASRS", estado arriba y controles abajo | ✅ |

## 9. Pendientes de integración (cronograma, semanas 10–12)

| # | Prueba | Con quién | Resultado |
|---|---|---|---|
| 9.1 | Inventario publicado por el WMS real cambia el mapa sin intervención | Víctor | ⏳ |
| 9.2 | Las órdenes de la HMI llegan al ESP32 real (simulador desactivado) | Emanuel | ⏳ |
| 9.3 | Ciclo completo: orden → robot → inventario actualizado | Todos | ⏳ |

### Medidas de seguridad para las pruebas con el robot real

1. Primera prueba con los **motores sin energía**: solo el ESP32, para revisar que las órdenes se reciben bien.
2. Desactivar la pestaña *Simulador ESP32* antes de conectar el ESP32 real.
3. **Una orden a la vez**, un solo casillero, velocidad baja y nadie dentro del alcance del brazo.
4. Una persona con la mano en el **paro de emergencia** durante toda la prueba.
5. El bloqueo de botones de la HMI es una ayuda, **no es un dispositivo de seguridad**.
