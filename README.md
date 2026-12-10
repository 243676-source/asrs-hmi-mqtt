# HMI y comunicaciones MQTT — Módulo ASRS para la Célula de Manufactura Flexible

Parte **HMI y comunicaciones** del proyecto de estadía industrial
*"Desarrollo e Integración del Módulo ASRS Matricial y Sistema WMS para la Célula de Manufactura Flexible (FMS)"*,
Ingeniería Mecatrónica, Universidad Politécnica de Chiapas.

Este repositorio contiene **solo la parte de Leonardo Ventura Ozuna**: el dashboard del operador (Node-RED + Dashboard 2),
el broker MQTT (Mosquitto) y el contrato de mensajes con el WMS y con el ESP32 del robot SCARA.

## Qué hace

- **Mapa de la estantería** en tiempo real: verde = libre, rojo = ocupado, gris = dato desconocido.
  Muestra la **hora de entrada** de cada pieza y se adapta al número de casilleros que publique el WMS (9 o 10).
- **Ingresar pieza**: elige automáticamente el **primer casillero libre** y manda la orden al robot.
- **Extraer pieza del cajón X**: valida que el casillero elegido tenga pieza antes de mandar la orden.
- **Estado del robot** con color: IDLE (verde), MOVIENDO (amarillo), ERROR (rojo, con alerta que no se cierra sola).
- **Estado del WMS** (conectado / desconectado) y **avisos del WMS** cuando una orden no cuadra con el inventario.
- **Bloqueos de seguridad (interlock)**: no se mandan órdenes si el robot no está en IDLE, si el WMS está
  desconectado (solo para ingresar) o por doble clic. El bloqueo está en la lógica, no solo en la pantalla.
- **Tiempo límite de respuesta**: si el robot no contesta a una orden en 5 s, la pantalla lo indica
  ("SIN RESPUESTA") y avisa qué revisar.
- **Simuladores del ESP32 y del WMS** para probar el ciclo completo (orden → robot → inventario → mapa) sin el
  robot ni la base de datos reales.
- **Persistencia en el broker**: el inventario retenido sobrevive a un reinicio de la computadora.

## Arquitectura

```
Operador ─► Dashboard HMI (Node-RED) ─► Broker Mosquitto ─► ESP32 ─► Robot SCARA
                    ▲                        ▲   │
                    └──── inventario ────────┘   └──► WMS (base de datos del inventario)
```

Detalle en [docs/arquitectura.md](docs/arquitectura.md).

## Estructura del repositorio

| Carpeta / archivo | Contenido |
|---|---|
| [`node-red/flows.json`](node-red/flows.json) | Flujos de Node-RED completos (se importan con ☰ → Import) |
| [`node-red/package.json`](node-red/package.json) | Dependencias de Node-RED (Dashboard 2) |
| [`src/funciones/`](src/funciones) | Código de cada nodo *function*, extraído para leerlo sin abrir Node-RED |
| [`src/plantillas/`](src/plantillas) | Código de cada nodo *ui-template* (Vue) del dashboard |
| [`mosquitto/mosquitto.conf`](mosquitto/mosquitto.conf) | Configuración del broker usada en las pruebas |
| [`docs/arquitectura.md`](docs/arquitectura.md) | Capas, flujo de datos y explicación de cada nodo |
| [`docs/contrato-mqtt.md`](docs/contrato-mqtt.md) | Topics, formatos JSON y reglas de retain |
| [`docs/decisiones.md`](docs/decisiones.md) | Decisiones de diseño y acuerdos con el equipo |
| [`docs/pruebas.md`](docs/pruebas.md) | Plan de pruebas y resultados |
| [`docs/instalacion.md`](docs/instalacion.md) | Cómo instalar y ejecutar todo desde cero |
| [`docs/manual-operador.md`](docs/manual-operador.md) | Cómo usar la pantalla: colores, botones, mensajes y qué hacer en cada caso |
| [`scripts/extraer-codigo.js`](scripts/extraer-codigo.js) | Regenera `src/` a partir de `flows.json` |

## Tecnologías

| Componente | Versión usada |
|---|---|
| Node.js | 24.14 |
| Node-RED | 5.0.9 |
| @flowfuse/node-red-dashboard (Dashboard 2) | 1.34.0 |
| Eclipse Mosquitto | 2.1.2 |
| MQTT Explorer | herramienta de pruebas |

## Inicio rápido

1. Instalar y arrancar Mosquitto y Node-RED (ver [docs/instalacion.md](docs/instalacion.md)).
2. En Node-RED: ☰ → **Import** → seleccionar `node-red/flows.json` → **Deploy**.
3. En la pestaña **Simulador WMS**, clic en los inject *Cargar inventario de prueba* y *Cargar detalle de prueba*.
4. Abrir el dashboard en `http://localhost:1880/dashboard/page1` y presionar **Ingresar pieza**.

## Equipo del proyecto

| Integrante | Área |
|---|---|
| Gerardo Gallegos Rodríguez | Mecánica, CAD y fabricación de la estantería |
| Víctor Alfonso Álvarez Castillo | Compras y base de datos del inventario (WMS) |
| **Leonardo Ventura Ozuna** | **Interfaz HMI y comunicaciones (este repositorio)** |
| Próspero Emanuel Montejo Martínez | Cinemática del SCARA, firmware del ESP32 y cableado |

## Estado actual

- HMI, broker y contrato MQTT terminados.
- Ciclo completo probado con los simuladores del ESP32 y del WMS ([docs/pruebas.md](docs/pruebas.md)).
- Pendiente (cronograma, semanas 10–12): pruebas con el WMS real, el ESP32 real y el robot.
