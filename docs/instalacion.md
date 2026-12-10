# Instalación y ejecución (Windows)

## 1. Requisitos

| Programa | Versión usada | Descarga |
|---|---|---|
| Node.js | 24.14 | https://nodejs.org |
| Node-RED | 5.0.9 | `npm install -g --unsafe-perm node-red` |
| Eclipse Mosquitto | 2.1.2 | https://mosquitto.org/download/ |
| MQTT Explorer (opcional, para pruebas) | — | https://mqtt-explorer.com |

## 2. Broker Mosquitto

1. Instalar Mosquitto (queda como servicio de Windows).
2. Crear la carpeta donde Mosquitto guardará los mensajes retenidos:
   ```powershell
   New-Item -ItemType Directory -Force "C:\ProgramData\mosquitto"
   ```
3. Agregar al final de `mosquitto.conf` (en la carpeta de instalación, editándolo como administrador) las líneas de
   [`../mosquitto/mosquitto.conf`](../mosquitto/mosquitto.conf):
   ```
   listener 1883
   allow_anonymous true
   persistence true
   persistence_location C:/ProgramData/mosquitto/
   autosave_interval 60
   ```
   La ruta de persistencia va con `/` y termina en `/`. Se usa `ProgramData` para evitar rutas con espacios.
4. Reiniciar el servicio (PowerShell como administrador):
   ```powershell
   net stop mosquitto
   net start mosquitto
   ```
5. Abrir el puerto en el firewall (PowerShell como administrador):
   ```powershell
   New-NetFirewallRule -DisplayName "Mosquitto MQTT 1883" -Direction Inbound -Protocol TCP -LocalPort 1883 -Action Allow
   ```
6. Comprobar que escucha en todas las interfaces:
   ```powershell
   netstat -an | findstr 1883
   ```
   Debe aparecer `0.0.0.0:1883 ... LISTENING`.

> `allow_anonymous true` es **solo para pruebas en la red local** del laboratorio. Para un uso permanente se
> deben configurar usuarios y contraseñas (`password_file`).

## 3. Node-RED y Dashboard 2

1. Arrancar Node-RED (dejar la ventana abierta):
   ```powershell
   node-red
   ```
2. Abrir el editor en `http://localhost:1880`.
3. ☰ → **Manage palette** → **Install** → buscar `@flowfuse/node-red-dashboard` → **Install**.
4. ☰ → **Import** → **select a file to import** → `node-red/flows.json` → **Import** → **Deploy**.
5. Abrir el dashboard en `http://localhost:1880/dashboard/page1`.

Los nodos MQTT usan `localhost:1883`, así que no dependen de la IP del equipo.

## 4. Datos de prueba

Desde MQTT Explorer (conectado a `localhost:1883`), formato **json**:

| Topic | Mensaje | Retain |
|---|---|---|
| `asrs/inventario` | `{"1":"libre","2":"ocupado","3":"ocupado","4":"ocupado","5":"libre","6":"libre","7":"libre","8":"libre","9":"libre","10":"libre"}` | Sí |
| `asrs/inventario/detalle` | `{"2":{"estado":"ocupado","hora":"2026-12-08T20:47:01"}}` | Sí |
| `asrs/wms/status` | `{"wms":"online"}` | **No** (es del WMS real) |

## 5. Conectar otros equipos (WMS y ESP32)

1. Todos en la **misma red**. Algunos hotspots de celular aíslan a los clientes y no dejan que se vean entre sí.
2. Ver la IP del equipo del broker (adaptador Wi-Fi, no el de WSL):
   ```powershell
   ipconfig
   ```
3. Desde el otro equipo, comprobar el puerto:
   ```powershell
   Test-NetConnection <IP-del-broker> -Port 1883
   ```
   Debe dar `TcpTestSucceeded : True`.

## 6. Regenerar el código de `src/`

Si se modifica un flujo, exportar de nuevo (☰ → Export → all flows) sobre `node-red/flows.json` y correr:

```powershell
node scripts/extraer-codigo.js
```

## 7. Usar los simuladores

- **Simulador ESP32:** responde solo a cada orden (`MOVIENDO` y, 3 s después, `IDLE`) y publica `IDLE` al arrancar.
- **Simulador WMS:** actualiza el inventario cuando el robot termina y publica `{"wms":"online"}` al arrancar.
  Después de cada Deploy que lo modifique, hacer clic en los inject **Cargar inventario de prueba** y
  **Cargar detalle de prueba** (Node-RED borra la memoria del nodo al modificarlo).

## 8. Pasar a los equipos reales

- **WMS real:** clic derecho en la pestaña **Simulador WMS** → **Disable** → **Deploy**.
- **ESP32 real:** clic derecho en la pestaña **Simulador ESP32** → **Disable** → **Deploy**.
  Revisar antes las medidas de seguridad de [pruebas.md](pruebas.md#medidas-de-seguridad-para-las-pruebas-con-el-robot-real).
